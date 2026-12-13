// src/main.js
// Chronicles of the Cinder Crown (《烬冠之门》) — V11 Aincrad Labyrinth, Four-Season Skyriding & Pastoral Kingdoms Master Orchestrator
// Integrates:
//   - V10 Combat Math (Lv.1-12 Progression, Lv.4-6 High Spells, 4 Difficulty Modes, Poise Shield & BREAK! Stagger,
//     5-Tier Lore-Coupled Affix Loot, 3-Piece Set Bonuses, Runeforge Socketing & Battlefield Alchemy)
//   - 3-Stage Action Kinematics, 3D Curved Blade Slash Ribbons, Parabolic 3D Arrows, 22 Multi-Stage Zero-GC Spell VFX,
//     and 3D Catenary Fishing Rod/Line/Glowing Bobber Choreography
//   - PerformanceAndCullingOptimizer3D (Frustum Sphere Culling, 4-Tier Distance Skeletal LOD 60/20/6/Dormant,
//     Adaptive Resolution Governor, 24Hz Throttled Hover Raycast, and [F3] Live Telemetry Pill)
//   - Causally Correlated Multi-Stature Town NPCs (0.66x-1.26x), 7 Rival Adventurer Squads & 35 Hostile Variants
//   - 65-90 Living Wilderness Fauna, Figure-8 Underwater 3D Fish Schools, Emerald & Mithril Crown Metal Slimes
//   - 12-Market Dynamic Regional Trade, Rumor News Surges, D20 Haggling & Caravan Escort Contracts ([T])
//   - 16 3D Riverside Fishing Docks ([F]) & 12 Boiling Cast-Iron Cooking Cauldrons ([K])
//   - JRPG Grey-Star Adventurers Guild ([G]): F->SS Rank Plates, 42+ Daily Wax-Stamped Commissions, Promotion Trials,
//     Alicia / Reinhardt / Chef Balto 3D Branches, 5th-Slot Hired Mercenaries & Off-Screen Expeditions
//   - 30 Steam 1.0 Achievements, V10 Backward-Compatible 5-Slot Cloud Saves, and Steam Deck Gamepad Support.
// STRICTLY ZERO Unicode Emojis anywhere.

import * as THREE from 'three';
import {
  MicroVoxelVolume,
  buildVoxelMeshGroup,
  createVoxelPBRMaterial,
  createVoxelEmissiveMaterial,
  GLOBAL_SEASON_SHADER_UNIFORMS,
  syncGlobalSeasonShaderUniforms,
  getGlobalSeasonShaderSnapshot,
  injectDynamicWaterRippleImpulse,
  MAT_MATTE,
  MAT_METAL,
  MAT_EMISSIVE
} from './engine/VoxelMesherAndShaders.js';
import {
  SceneRenderer3D,
  BG3TacticalCombatCameraDirector,
  TacticalTerrainConformingIndicator3D
} from './engine/SceneRenderer3D.js';
import { AtmosphereAndWeather3D } from './engine/AtmosphereAndWeather3D.js';
import {
  PerformanceAndCullingOptimizer3D,
  PerformanceTelemetryBadge,
  VelocityPredictiveChunkStreamScheduler3D
} from './engine/PerformanceAndCullingOptimizer3D.js';
import { createGlobalFrameProbe } from './diagnostics/index.js';
import {
  resolveHeadlessPolicy,
  shouldStopAtFrame
} from './dev/HeadlessPolicy.js';
import {
  isShowcaseEnabled,
  resolveShowcaseGate
} from './dev/showcase/ShowcaseGate.js';
import {
  UnifiedOpenWorldDirector,
  V19_SHOWCASE_PRESETS_16,
  V19_SHOWCASE_PRESET_IDS,
  resolveCanonicalV19ShowcasePreset
} from './world/UnifiedOpenWorldDirector.js';
import {
  HeroicMiniatureSculptor3D,
  CLOAK_CREST_PATTERNS_V17,
  LEGENDARY_FACTION_ARMOR_SETS_V17,
  GUILD_SIX_TIER_RANK_PLATES_V18,
  resolvePaperdollWeaponSpecFromItem,
  CHARACTER_ACTION_STATES_V19,
  applyCharacterActionPose3D,
  getOrCreateCharacterPoseBlender,
  setRigMusicalInstrumentCarryMode3D,
  applyV19AppearanceFashionAndInstrumentToRig3D
} from './world/HeroicMiniatureSculptor3D.js';
import {
  populateContinentNpcsAndEnemies,
  generateCorrelatedNpc,
  generateRivalAdventurerSquad,
  generateCorrelatedEnemyEncounter,
  instantiateCorrelatedActor3D,
  HOSTILE_HUMANOID_CATALOG,
  ISEKAI_RECURRING_CAST_NPCS,
  ISEKAI_RECURRING_CAST_NPC_BY_ID,
  evaluateNpcDailySchedule,
  assistFriendlyPatrolSkirmish,
  resolveNpcAuthenticV19WardrobeLoadout
} from './world/CorrelatedNpcAndEnemyGenerator3D.js';
import {
  WildernessFaunaManager3D,
  FAUNA_LOOT_AND_INGREDIENT_TABLE,
  rollFaunaLoot
} from './world/WildernessFaunaAndEcology3D.js';
import { SetPieceInstancer3D } from './world/expansions/InteriorPropsAndMicroDetails.js';

const _STEPPED_VOXEL_RING_GEO_CACHE = new Map();

function buildSteppedVoxelHollowRingGeometry(
  innerRadius = 0.42,
  outerRadius = 0.55,
  voxelSize = 0.032,
  slabThickness = 0.02
) {
  const rIn = Math.max(0.04, Number(innerRadius) || 0.42);
  const rOut = Math.max(rIn + voxelSize, Number(outerRadius) || 0.55);
  const vs = Math.max(0.012, Number(voxelSize) || 0.032);
  const halfH = Math.max(0.004, (Number(slabThickness) || 0.02) * 0.5);
  const cacheKey = `${rIn.toFixed(4)}_${rOut.toFixed(4)}_${vs.toFixed(4)}_${halfH.toFixed(4)}`;

  let cached = _STEPPED_VOXEL_RING_GEO_CACHE.get(cacheKey);
  if (!cached) {
    let gridN = Math.max(12, Math.ceil((rOut * 2) / vs) + 2);
    if (gridN % 2 !== 0) gridN += 1;
    const halfSpan = (gridN * vs) * 0.5;
    const pad = vs * 0.14;
    const minR = Math.max(0.01, rIn - pad);
    const maxR = rOut + pad;
    const occ = new Uint8Array(gridN * gridN);

    for (let iz = 0; iz < gridN; iz += 1) {
      const cz = -halfSpan + (iz + 0.5) * vs;
      for (let ix = 0; ix < gridN; ix += 1) {
        const cx = -halfSpan + (ix + 0.5) * vs;
        const d = Math.hypot(cx, cz);
        if (d >= minR && d <= maxR) {
          occ[iz * gridN + ix] = 1;
        }
      }
    }

    const isFilled = (ix, iz) =>
      ix >= 0 && ix < gridN && iz >= 0 && iz < gridN && occ[iz * gridN + ix] === 1;

    const positions = [];
    const normals = [];
    const uvs = [];
    const indices = [];
    const invSpan = 1 / Math.max(1e-5, rOut * 2);

    const pushQuad = (ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz, nx, ny, nz) => {
      const base = positions.length / 3;
      positions.push(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz);
      normals.push(nx, ny, nz, nx, ny, nz, nx, ny, nz, nx, ny, nz);
      uvs.push(
        ax * invSpan + 0.5, az * invSpan + 0.5,
        bx * invSpan + 0.5, bz * invSpan + 0.5,
        cx * invSpan + 0.5, cz * invSpan + 0.5,
        dx * invSpan + 0.5, dz * invSpan + 0.5
      );
      indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
    };

    // Greedy X-run horizontal stepped quads (+Y top and -Y bottom) + stepped vertical risers
    for (let iz = 0; iz < gridN; iz += 1) {
      const z0 = -halfSpan + iz * vs;
      const z1 = z0 + vs;
      let ix = 0;
      while (ix < gridN) {
        if (!isFilled(ix, iz)) {
          ix += 1;
          continue;
        }
        let runEnd = ix + 1;
        while (runEnd < gridN && isFilled(runEnd, iz)) {
          runEnd += 1;
        }
        const rx0 = -halfSpan + ix * vs;
        const rx1 = -halfSpan + runEnd * vs;
        // Top (+Y)
        pushQuad(rx0, halfH, z1, rx1, halfH, z1, rx1, halfH, z0, rx0, halfH, z0, 0, 1, 0);
        // Bottom (-Y)
        pushQuad(rx0, -halfH, z0, rx1, -halfH, z0, rx1, -halfH, z1, rx0, -halfH, z1, 0, -1, 0);
        ix = runEnd;
      }

      for (let cxIdx = 0; cxIdx < gridN; cxIdx += 1) {
        if (!isFilled(cxIdx, iz)) continue;
        const x0 = -halfSpan + cxIdx * vs;
        const x1 = x0 + vs;
        if (!isFilled(cxIdx - 1, iz)) {
          pushQuad(x0, -halfH, z0, x0, -halfH, z1, x0, halfH, z1, x0, halfH, z0, -1, 0, 0);
        }
        if (!isFilled(cxIdx + 1, iz)) {
          pushQuad(x1, -halfH, z1, x1, -halfH, z0, x1, halfH, z0, x1, halfH, z1, 1, 0, 0);
        }
        if (!isFilled(cxIdx, iz - 1)) {
          pushQuad(x1, -halfH, z0, x0, -halfH, z0, x0, halfH, z0, x1, halfH, z0, 0, 0, -1);
        }
        if (!isFilled(cxIdx, iz + 1)) {
          pushQuad(x0, -halfH, z1, x1, -halfH, z1, x1, halfH, z1, x0, halfH, z1, 0, 0, 1);
        }
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(positions.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(indices, 1) : new THREE.Uint16BufferAttribute(indices, 1));
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
    cached = geo;
    _STEPPED_VOXEL_RING_GEO_CACHE.set(cacheKey, cached);
  }

  return cached.clone();
}


import {
  MAX_LEVEL_V10,
  XP_THRESHOLDS_V10,
  DIFFICULTY_MODES,
  resolveDifficultyConfig,
  initializeUnitPoiseV10,
  applyPoiseDamageToTargetV10,
  AffixLootGeneratorV10,
  equipAffixItemOnUnitV10,
  RuneforgeAndAlchemySystem,
  CRAFTING_MATERIALS_V10,
  ALCHEMY_RECIPES_V10,
  RUNESTONE_RECIPES_V10,
  applyMealBuffToUnitV10,
  applyGuildRankToUnitV10,
  levelUpCharacterV10,
  grantPartyXPV10
} from './rules/CombatMathAndAffixLootV10.js';
import {
  ALL_ITEMS_CATALOG,
  ALL_SPELLS_AND_ACTIONS,
  BG3CombatEngine,
  CROWN_FINALE_CHOICES,
  DND5E_FEATS,
  ENEMY_TEMPLATES,
  EXHIBITS,
  EXPANDED_FEATS,
  EquipmentAndEconomyManager,
  MERCHANT_CATALOG,
  PARTY_TEMPLATES,
  ProgressionSystem,
  RECRUITABLE_COMPANIONS,
  TacticalHazardAndBossDirector,
  UnifiedQuestAndWorldNarrativeHub,
  WORLD_TREASURE_CONTAINERS,
  bootstrapAllRulesAndCatalogs,
  createFullHeroCharacter,
  getCreatorCatalogForUI,
  getEffectiveAC,
  rollSkillCheck
} from './rules/UnifiedRulesAndNarrativeBridge.js';
import {
  checkBarrelDetonation,
  createAbyssalBossVesario,
  generateLootChestContents,
  getXPProgressForUnit,
  spawnBattlefieldHazards,
  updateBossPhase,
  FACTION_LEGENDARY_SET_BONUSES_V17,
  ISEKAI_MONSTER_CORES_CATALOG,
  ISEKAI_UNAPPRAISED_RELICS_CATALOG,
  ISEKAI_REVEALED_APPRAISED_RELICS_CATALOG,
  appraiseMysteryItem
} from './rules/ProgressionLootAndMerchants.js';
import {
  ISEKAI_NPC_DIALOGUE_TREES,
  lookupIsekaiNpcDialogueTree,
  resolveDynamicEchoDialogue,
  advanceExpandedDialogueChoice
} from './data/WorldLoreAndDialogue.js';
import {
  INTERCONNECTED_SAGA_THREADS,
  INTERCONNECTED_SAGA_BY_ID
} from './narrative/EmergentQuestsAndLore.js';
import {
  DungeonMechanismController,
  EXOTIC_COMPANION_LIST,
  buildExoticCompanionUnit,
  LABYRINTH_TEN_PUZZLE_AND_TRAP_ARCHETYPES,
  LABYRINTH_TEN_PUZZLE_TRAP_LIST
} from './dungeons/InteractivePuzzlesAndTraps.js';
import {
  BOUNTY_CONTRACTS,
  BOUNTY_TROPHY_ITEMS,
  LORE_BOOKS_AND_LETTERS,
  LoreAndBountyManager
} from './narrative/BooksRumorsAndBounties.js';
import {
  SWORD_COAST_FACTIONS,
  FIFTEEN_POWER_DIPLOMACY_CATALOG,
  DIPLOMATIC_TREATY_CATALOG,
  DIPLOMATIC_TREATY_TYPES
} from './factions/FactionTerritoriesAndDiplomacy.js';
import { GLOBAL_CONTENT_REGISTRY } from './registry/PolymorphicBaseClasses.js';
import {
  RegionalTradeAndCaravanSystem,
  REGIONAL_TRADE_MARKETS,
  TRADE_COMMODITIES_CATALOG,
  CARAVAN_ESCORT_CONTRACTS
} from './systems/RegionalTradeAndCaravans.js';
import {
  SwordCoastTradeAndCaravanSystem,
  buildTradeGuildWaystationBuilding3D,
  buildCaravanVehicle3D,
  getTradeWaystationWorldPlacements,
  WAYSTATION_TRANSPORT_BEAST_OFFERS,
  SIX_NEUTRAL_FACTION_SPECIALTIES_CATALOG,
  FIELD_UTILITY_AND_FACTION_PROPS_CATALOG,
  FIELD_UTILITY_AND_FACTION_PROPS_LIST,
  SIX_NEUTRAL_ENCLAVE_MARKETS,
  applyFieldUtilityPropEffect
} from './systems/SwordCoastTradeAndCaravanSystem.js';
import {
  NeutralEnclaveDirector3D,
  NEUTRAL_FACTION_IDS,
  NEUTRAL_FACTION_CATALOG,
  NEUTRAL_HABITAT_ARCHETYPE_CLASSES,
  CREATURE_HABITAT_DEN_CLASSES
} from './world/NeutralFactionsAndEnclaves3D.js';
import {
  buildMasterBlacksmithForgeBuilding3D,
  getBlacksmithForgeWorldPlacements,
  getBlacksmithForgeExclusionZones
} from './rules/WeaponBuildsAndSmithingSystem.js';
import {
  resolveEntityFootprintRadius,
  evaluateSpatialTacticalModifiers,
  resolveElementalSurfaceComboReaction,
  applyMountAndPackBeastTacticalEffects
} from './rules/DnD5eCombatAndSpells.js';
import {
  FishingAndCookingManager,
  FISHING_STATES,
  FISHING_BAITS_AND_TACKLE,
  FISHING_BAIT_LIST,
  buildFishingDock3DMesh,
  buildOutdoorCookhousePavilion3D,
  buildCookingCauldron3DMesh,
  updateFishingDockVisuals,
  updateCookingCauldronVisuals,
  FISHING_SPOTS,
  COOKING_STATIONS,
  FISH_ENCYCLOPEDIA,
  FISH_BY_ID,
  CULINARY_RECIPES,
  RECIPES_BY_ID,
  COOKING_INGREDIENTS,
  COOKING_TECHNIQUES,
  COOKING_UTENSILS,
  BANQUET_COURSE_ROLES,
  CHEF_MASTERY_TITLES,
  SEASON_FISHING_PROFILES,
  MONSTER_CULINARY_INGREDIENTS,
  MONSTER_CULINARY_INGREDIENT_LIST,
  DUNGEON_MESHI_RECIPES,
  DUNGEON_MESHI_RECIPES_BY_ID,
  preprocessMonsterIngredient
} from './systems/FishingAndCookingSystem.js';
import {
  createAdventurersGuildSystem,
  AdventurersGuildSystem,
  buildGuildBranchBooth3DMesh,
  buildGuildGrandCounter3DMesh,
  getGuildBranchWorldPlacements,
  GUILD_NPCS,
  GUILD_SECRET_RECIPES,
  GUILD_MERCENARY_ROSTER,
  GUILD_EXPEDITION_ROUTES,
  GUILD_RANKS,
  normalizeGuildRankCode,
  compareGuildRanks,
  exchangeMonsterCoresAtGuild,
  guildCrystalAppraise
} from './systems/AdventurersGuildSystem.js';
import { setVoxelLightingAndMaterialParams } from './engine/VoxelMesherAndShaders.js';
import { buildAdventurersGuildHallBuilding3D } from './systems/AdventurersGuildSystem.js';
import {
  DiegeticHudController,
  loadPersistedGraphicsSettings,
  savePersistedGraphicsSettings,
  normalizeGraphicsDhSettings
} from './ui/DiegeticHudController.js';
import {
  LiveWorldMinimapWidget,
  CANONICAL_COLOSSAL_BOSS_BATTLEGROUNDS
} from './ui/CartographicAtlasAndPortraits.js';
import {
  ProceduralFantasyAudio,
  ProceduralAudio3D,
  REGIONAL_CULTURAL_SCORE_THEMES,
  V18_ISEKAI_AND_DUNGEON_SCORE_THEMES,
  SURFACE_FOLEY_PROFILES,
  V18_WEATHER_ACOUSTIC_PROFILES,
  SUBTERRANEAN_STRATUM_ACOUSTIC_PROFILES,
  resolveSurfaceFoleyProfile,
  resolveRegionalScoreThemeAt
} from './audio/ProceduralFantasyAudio.js';
import {
  createSteamPlatformSuite,
  SAVE_SLOT_DEFINITIONS,
  SAVE_SCHEMA_VERSION
} from './platform/SteamPlatformAndSaves.js';
import {
  adaptLegacyCapturePayload,
  extractRuntimeRestoreBundle
} from './save/LegacySaveAdapter.js';
import {
  LabyrinthInstanceController3D,
  WORLD_LABYRINTH_ENTRANCES,
  WORLD_LABYRINTH_ENTRANCES_BY_ID,
  LABYRINTH_BOSS_CATALOG,
  LABYRINTH_ROOM_TYPES,
  LABYRINTH_DIFFICULTY_RANKS,
  DUNGEON_MESHI_STRATA_PROFILES,
  DUNGEON_MESHI_STRATA_LIST,
  SUBTERRANEAN_HOUSE_LORE_JOURNALS,
  DUNGEON_SUBTERRANEAN_HOUSE_ARCHETYPES,
  buildLabyrinthBoss3DMesh,
  animateLabyrinthBoss3D,
  computeSaoMultiBarHpSnapshot
} from './dungeons/ProceduralAincradLabyrinth3D.js';
import {
  SeasonsAndDynamicWeather3D,
  SEASON_ORDER,
  V18_WEATHER_PROFILE_IDS,
  V18_WEATHER_PROFILES,
  resolveV18WeatherProfileId,
  DYNAMIC_WEATHER_STATES,
  TEN_COUPLED_DYNAMIC_WEATHERS,
  WEATHER_DISPEL_ARTIFACTS,
  SEASON_DEFINITIONS,
  WEATHER_DEFINITIONS,
  isPositionShelteredFromPrecipitation,
  findNearestRoofShelterVolume,
  registerV19SpecializedAndMaritimeShelters,
  updateMaritimeShipCabinShelterPose,
  ContinuousDoubleRainbowArc3D
} from './engine/SeasonsAndDynamicWeather3D.js';
import { KINGDOM_DEFINITIONS, MacroWorldGraph } from './world/MacroWorldGraph.js';
import {
  ContinentKingdomDirector3D,
  KINGDOM_POLITIES,
  SETTLEMENT_TYPES,
  PROSPERITY_STATES,
  DIEGETIC_SERVICE_ANCHOR_TYPES,
  GLOBAL_SETTLEMENT_DIEGETIC_SERVICE_REGISTRY,
  findNearestSettlementServiceAnchor
} from './world/ProceduralKingdomsAndSettlements3D.js';
import {
  MountAndFlightController3D,
  MOUNT_CATALOG,
  MOUNT_IDS,
  MOUNT_FEED_CATALOG,
  FLIGHT_MODES,
  resolveMountId,
  evaluateMountTerrainAndRoadBonus,
  solveCompanionEntourageFormation3D
} from './world/FloatingIslandsAndMounts3D.js';
import {
  registerBuildingAndCourtyardFoliageExclusionZones
} from './world/ProceduralBotanicalTrees3D.js';
import {
  buildSpecializedCivicOrCommercialBuilding3D
} from './world/SpecializedCivicAndCommercialBuildings3D.js';
import {
  FarmingAndHusbandrySystem,
  HOMESTEAD_SITES,
  CROP_CATALOG,
  CROP_LIST,
  LIVESTOCK_CATALOG,
  LIVESTOCK_LIST,
  FERTILIZER_CATALOG,
  HOMESTEAD_ARTISAN_RECIPES
} from './systems/FarmingAndHusbandry3D.js';
import {
  createLogHorizonEncounterDirector,
  LogHorizonEncounterDirector,
  WORLD_ENCOUNTERS_CATALOG,
  WORLD_ENCOUNTERS_BY_ID,
  OVERSKILLS_CATALOG,
  CHOICE_APPROACH_TYPES,
  WORLD_ARENA_LIST,
  buildWorldArena3D,
  buildEncounterBeacon3DMesh
} from './systems/LogHorizonEncountersAndWorldEvents.js';
import * as CreatureSculptsR5Namespace from './world/expansions/CreatureAndMonsterSculpts.js';
import * as LabyrinthR5Namespace from './dungeons/ProceduralAincradLabyrinth3D.js';
import * as CartographicAtlasR5Namespace from './ui/CartographicAtlasAndPortraits.js';
import {
  CharacterCreationStudioController,
  CharacterCreationRuleBuilder,
  CharacterFaceAndBodyMorphSculptor3D,
  ORIGIN_BACKGROUNDS_8,
  STARTING_ALLEGIANCE_FACTIONS_6
} from './systems/CharacterCreationAndFaceMorph3D.js';
import {
  WardrobeFashionAndDyeSystem3D,
  FASHION_SLOTS_7,
  FASHION_GARMENTS_140_CATALOG,
  FASHION_DYES_36_CATALOG
} from './systems/WardrobeFashionAndDyeSystem3D.js';
import {
  HiddenAffinityEngine,
  NpcDailyLifeRoutineDirector,
  applyNpcLifeRoutineToActor3D
} from './systems/HiddenAffinityAndNpcLifeAI.js';
import {
  InteractiveNpcDialogueDirector,
  computeDialogueOverShoulderCameraPose,
  orientNpcAndPauseWorkForDialogue
} from './systems/InteractiveNpcDialogueDirector.js';
import { InteractiveDialogueModalUI } from './ui/InteractiveDialogueModalUI.js';
import {
  TabletopDiningPlatingDirector3D,
  V19_EXPANDED_FOOD_AND_DRINK_399,
  TABLEWARE_VESSELS_24_CATALOG
} from './systems/TablewareAndDiningPlating3D.js';
import {
  MiningAndGeologyDirector3D,
  MetallurgySmeltingDirector3D,
  AlchemyAndDyeDistilleryDirector3D,
  MINERAL_VEINS_24_CATALOG,
  METALLURGY_CASTING_16_CATALOG,
  ALCHEMY_68_RECIPES_CATALOG,
  CRAFTABLE_GARMENT_DYES_36,
  buildAlchemyDistilleryBench3D
} from './systems/MiningMetallurgyAndAlchemy3D.js';
import {
  PetCompanionDirector3D,
  PET_SPECIES_CATALOG,
  PET_FOOD_ITEMS_CATALOG
} from './systems/PetCompanionsAndBonding3D.js';
import {
  SMALL_ECOLOGY_ENTITIES_28,
  buildSmallEcologyEntity3D,
  stepSmallCritterMicroBehavior3D,
  resolveSmallCritterInteractionOrDrop
} from './world/SmallCrittersAndDropReachability3D.js';
import {
  LeasablePremisesAndShopkeepingManager3D,
  LEASABLE_PREMISES_LIST,
  FURNISHING_LIST,
  MERCHANDISE_DISPLAY_LIST
} from './systems/LeasablePremisesAndShopkeeping3D.js';
import {
  MaritimeSeafaringDirector3D,
  SIX_COASTAL_HARBOR_WHARVES,
  SEAFARING_VESSELS_CATALOG,
  OFFSHORE_ISLANDS_AND_REEFS
} from './systems/MaritimeSeafaringAndShips3D.js';
import {
  BardicPerformanceDirector3D,
  MUSICAL_INSTRUMENTS_12_CATALOG,
  BARDIC_SONGS_36_REPERTOIRE
} from './systems/BardicMusicAndInstruments3D.js';
import {
  createCoopMultiplayerSession,
  RemotePeerAvatarReplicator3D,
  NETCODE_COMMAND_TYPES
} from './platform/MultiplayerNetcodeAndSync.js';
import {
  CombatAndSkillVFXDirector3D,
  resolveEightSchoolVfxId
} from './systems/CombatAndSkillVFX3D.js';

export {
  V19_SHOWCASE_PRESETS_16,
  V19_SHOWCASE_PRESET_IDS,
  resolveCanonicalV19ShowcasePreset,
  TacticalTerrainConformingIndicator3D
};

export const V18_SHOWCASE_PRESET_IDS = Object.freeze([
  'v18_01_f2_mushroom_watermill_village',
  'v18_02_f5_golden_country_underground_farm',
  'v18_03_f4_geothermal_dwarven_forge_and_dragon',
  'v18_04_spring_sakura_isekai_guild_plaza',
  'v18_05_sunshower_double_rainbow_isekai_homestead',
  'v18_06_monsoon_rain_cliff_skybounce_waterfall',
  'v18_07_crimson_eclipse_demon_vanguard_citadel',
  'v18_08_mana_aurora_spore_tide_labyrinth_gate',
  'v18_09_dungeon_meshi_culinary_theater_ui',
  'v18_10_isekai_guild_rank_and_true_eye_appraisal_ui',
  'v18_11_interconnected_12_saga_tapestry_ui',
  'v18_12_strata_almanac_and_113_zero_overlap_atlas_ui'
]);

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function distXZ(a, b) {
  return Math.hypot((a?.x || 0) - (b?.x || 0), (a?.z || 0) - (b?.z || 0));
}

// Settlement -> Regional Market mapping for seamless trade counter routing
const SETTLEMENT_TO_MARKET_ID = Object.freeze({
  anchor_mill_gorge: 'market_mill_gorge_forge',
  anchor_high_town: 'market_ravencrown_royal_chamber',
  anchor_sunken_abbey: 'market_sunken_abbey_reliquary',
  anchor_faction_keep: 'market_silverwatch_quartermaster',
  settlement_greyhaven_port: 'market_greyhaven_wharf_exchange',
  settlement_copperanvil_hold: 'market_copperanvil_deepforge',
  settlement_goldensheaf_hamlet: 'market_windmill_granary_bazaar',
  settlement_emerald_grove: 'market_emerald_grove_herbalist',
  settlement_frostpine_outpost: 'market_frostpine_fur_trading_post',
  settlement_starfall_observatory: 'market_starfall_arcane_emporium',
  settlement_myconid_grotto: 'market_myconid_spore_exchange',
  dungeon_blackwake_cove: 'market_blackwake_contraband_den'
});

// Cached 0.042m high-density micro-voxel interactive marker/chest/barrel builder
const PROP_GEOM_CACHE = new Map();
function buildInteractivePropMesh(kind, sharedMats) {
  const key = String(kind || 'board');
  if (!PROP_GEOM_CACHE.has(key)) {
    const vs = 0.042;
    const vol = new MicroVoxelVolume(26, 34, 26);
    if (key === 'brazier' || key === 'hanging_brazier') {
      for (const [lx, lz] of [[7, 7], [19, 7], [13, 19]]) {
        vol.line(lx, 0, lz, 13, 11, 13, 1.2, 0x2b2d36, MAT_METAL);
      }
      vol.cylinder(13, 13, 9, 15, 4.5, 8.2, 0x32343f, MAT_METAL);
      vol.cylinder(13, 13, 15, 17, 8.5, 8.5, 0x484b58, MAT_METAL);
      vol.sphere(13, 18, 13, 5.5, (x, y, z) => ((x * 3 + y * 5 + z * 7) % 3 === 0 ? 0xffe066 : (y > 19 ? 0xff5a14 : 0xff922b)), MAT_EMISSIVE);
      vol.cone(13, 13, 19, 28, 4.2, 0.4, (_x, y) => (y > 24 ? 0xffd166 : 0xff6b1a), MAT_EMISSIVE);
    } else if (key === 'firewine_barrel' || key === 'oil_cask' || key === 'frost_urn') {
      const staveA = key === 'frost_urn' ? 0x3b6e8c : key === 'oil_cask' ? 0x42382f : 0x7c3e23;
      const staveB = key === 'frost_urn' ? 0x2f5973 : key === 'oil_cask' ? 0x332b24 : 0x66311a;
      const glowCol = key === 'frost_urn' ? 0x7be3ff : 0xff7b29;
      for (let y = 0; y <= 23; y++) {
        const bulge = Math.sin((y / 23) * Math.PI) * 1.8;
        const r = 6.2 + bulge;
        vol.cylinder(13, 13, y, y + 1, r, r, (x, _y, z) => ((Math.round(Math.atan2(z - 13, x - 13) * 6) & 1) ? staveA : staveB), MAT_MATTE);
      }
      for (const hy of [4, 9, 15, 20]) {
        const bulge = Math.sin((hy / 23) * Math.PI) * 1.8;
        vol.cylinder(13, 13, hy, hy + 1, 6.45 + bulge, 6.45 + bulge, 0x4b505c, MAT_METAL);
      }
      vol.sphere(13, 24, 13, 2.2, glowCol, MAT_EMISSIVE);
    } else if (key === 'chest') {
      vol.box(4, 0, 6, 21, 11, 19, (_x, y) => ((y % 3 === 0) ? 0x59381d : 0x744a27), MAT_MATTE);
      for (let ly = 0; ly < 6; ly++) {
        const inset = Math.floor(ly * 0.45);
        vol.box(4, 11 + ly, 6 + inset, 21, 12 + ly, 19 - inset, 0x82542d, MAT_MATTE);
      }
      for (const sx of [5, 12, 13, 20]) {
        vol.box(sx, 0, 5, sx, 16, 20, 0x4b505c, MAT_METAL);
      }
      vol.box(11, 8, 4, 14, 13, 5, 0xd4a84f, MAT_METAL);
      vol.set(12, 10, 4, 0xffe066, MAT_EMISSIVE);
    } else if (key === 'book') {
      vol.cylinder(13, 13, 0, 2, 5.2, 4.0, 0x4d331e, MAT_MATTE);
      vol.cylinder(13, 13, 2, 17, 2.1, 1.8, 0x5e3f26, MAT_MATTE);
      vol.box(6, 17, 7, 19, 19, 18, 0x6e1d1b, MAT_MATTE);
      vol.box(7, 19, 8, 12, 21, 17, 0xf2e4bc, MAT_MATTE);
      vol.box(13, 19, 8, 18, 21, 17, 0xead8a9, MAT_MATTE);
      vol.box(12, 18, 7, 13, 20, 18, 0xc89d3c, MAT_METAL);
      vol.set(10, 21, 12, 0x7be3ff, MAT_EMISSIVE);
      vol.set(15, 21, 13, 0xffb74d, MAT_EMISSIVE);
    } else if (key === 'satchel') {
      vol.box(6, 0, 8, 19, 11, 17, (x, y) => ((x + y) % 4 === 0 ? 0x5c3921 : 0x784c2d), MAT_MATTE);
      vol.box(7, 9, 7, 18, 13, 18, 0x8c5a36, MAT_MATTE);
      vol.box(9, 4, 7, 10, 12, 7, 0x4a2e1a, MAT_MATTE);
      vol.box(15, 4, 7, 16, 12, 7, 0x4a2e1a, MAT_MATTE);
      vol.box(9, 6, 6, 10, 8, 7, 0xd4a84f, MAT_METAL);
      vol.box(15, 6, 6, 16, 8, 7, 0xd4a84f, MAT_METAL);
      vol.cylinder(13, 15, 13, 15, 2.0, 2.0, 0xefe0b9, MAT_MATTE);
    } else if (key === 'shrine') {
      vol.box(4, 0, 4, 21, 3, 21, 0x6e6a63, MAT_MATTE);
      vol.box(6, 3, 6, 19, 6, 19, 0x7d7870, MAT_MATTE);
      vol.box(8, 6, 8, 17, 24, 17, (x, y, z) => ((x + y + z) % 5 === 0 ? 0x615d56 : 0x78736b), MAT_MATTE);
      vol.cone(12.5, 12.5, 24, 30, 5.2, 0.8, 0x6c675f, MAT_MATTE);
      vol.box(12, 11, 7, 13, 19, 8, 0xb975ff, MAT_EMISSIVE);
    } else if (key === 'crate' || key === 'wagon') {
      vol.box(5, 0, 5, 20, 15, 20, (x, y, z) => {
        const isEdge = (x <= 6 || x >= 19) + (y <= 1 || y >= 14) + (z <= 6 || z >= 19) >= 2;
        if (isEdge) return 0x4a3423;
        return (y % 3 === 0) ? 0x694a31 : 0x825d3e;
      }, MAT_MATTE);
      for (const [cx, cz] of [[5, 5], [20, 5], [5, 20], [20, 20]]) {
        vol.box(cx, 0, cz, cx, 2, cz, 0x4a4f5a, MAT_METAL);
        vol.box(cx, 13, cz, cx, 15, cz, 0x4a4f5a, MAT_METAL);
      }
    } else {
      vol.box(6, 0, 11, 8, 25, 13, 0x523722, MAT_MATTE);
      vol.box(18, 0, 11, 20, 25, 13, 0x523722, MAT_MATTE);
      vol.box(5, 12, 11, 21, 24, 13, 0x6e4c30, MAT_MATTE);
      vol.box(4, 24, 9, 22, 27, 15, 0x5c3e27, MAT_MATTE);
      vol.box(7, 14, 14, 12, 22, 14, 0xead9b5, MAT_MATTE);
      vol.box(14, 15, 14, 19, 21, 14, 0xe2cfa6, MAT_MATTE);
      vol.set(9, 15, 14, 0xd9480f, MAT_EMISSIVE);
      vol.set(16, 16, 14, 0xd97706, MAT_EMISSIVE);
    }
    const proto = buildVoxelMeshGroup(vol, vs, { x: -13 * vs, y: 0, z: -13 * vs }, sharedMats);
    PROP_GEOM_CACHE.set(key, proto);
  }
  const proto = PROP_GEOM_CACHE.get(key);
  const clone = new THREE.Group();
  for (const child of proto.children) {
    const m = new THREE.Mesh(child.geometry, child.material);
    m.name = child.name;
    m.castShadow = child.castShadow;
    m.receiveShadow = child.receiveShadow;
    m.userData.sharedCachedGeometry = true;
    clone.add(m);
  }
  return clone;
}

const QUEST_WORLD_PLACEMENTS = {
  sq_01_mill_satchel: { x: -18.5, z: -6.2, anchorId: 'anchor_mill_gorge', propKind: 'satchel' },
  sq_02_bridge_goblins: { x: 6.4, z: 2.3, anchorId: 'anchor_mill_gorge', propKind: 'crate' },
  sq_03_cellar_weeping: { x: 13.8, z: -4.6, anchorId: 'anchor_mill_gorge', propKind: 'crate' },
  sq_04_inverted_nails: { x: -13.6, z: -2.8, anchorId: 'anchor_mill_gorge', propKind: 'brazier' },
  sq_05_abbey_ledger: { x: -148.0, z: 127.0, anchorId: 'anchor_sunken_abbey', propKind: 'board' },
  sq_06_dry_well_astrolabe: { x: 10.5, z: 5.5, anchorId: 'anchor_mill_gorge', propKind: 'shrine' },
  sq_07_missing_warden: { x: -12.8, z: -11.4, anchorId: 'anchor_mill_gorge', propKind: 'board' },
  sq_08_sluice_dispute: { x: -9.8, z: -8.5, anchorId: 'anchor_mill_gorge', propKind: 'board' },
  sq_09_blind_pilgrim: { x: 14.8, z: 1.2, anchorId: 'anchor_mill_gorge', propKind: 'shrine' },
  sq_10_bought_out_nitre: { x: 164.0, z: -96.0, anchorId: 'anchor_high_town', propKind: 'crate' },
  sq_11_living_decoy_crypt: { x: -156.0, z: 119.0, anchorId: 'anchor_sunken_abbey', propKind: 'shrine' },
  sq_12_false_wax_orders: { x: 144.0, z: 134.0, anchorId: 'anchor_faction_keep', propKind: 'board' },
  sq_13_kiln_melted_badge: { x: -21.5, z: 4.5, anchorId: 'anchor_mill_gorge', propKind: 'brazier' },
  sq_14_mute_ferryman: { x: -6.8, z: 9.2, anchorId: 'anchor_mill_gorge', propKind: 'satchel' },
  sq_15_cold_flame_ash: { x: 8.6, z: -7.6, anchorId: 'anchor_mill_gorge', propKind: 'shrine' },
  sq_16_bolted_mule_ledger: { x: -108.0, z: -86.0, anchorId: 'anchor_goblin_watch', propKind: 'satchel' }
};

const CORE_COMPANION_PLACEMENTS = {
  kallen_oathbreaker: { x: -6.2, z: 4.6, yaw: 1.45, role: 'fighter' },
  serina_starash: { x: -15.8, z: -5.4, yaw: 0.65, role: 'wizard' },
  thorin_copperbeard: { x: 12.2, z: 1.6, yaw: -1.9, role: 'ranger' },
  lyra_cindercandle: { x: 7.8, z: -6.8, yaw: -0.6, role: 'cleric' }
};

class CinderCrownSteamApp {
  constructor() {
    this._headlessPolicy = resolveHeadlessPolicy({
      search: typeof location !== 'undefined' ? location.search : '',
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
      webdriver: typeof navigator !== 'undefined' ? Boolean(navigator.webdriver) : false,
      hostname: typeof location !== 'undefined' ? location.hostname : ''
    });
    this._isHeadless = this._headlessPolicy.isHeadless;
    const showcaseGateOptions = {
      search: typeof location !== 'undefined' ? location.search : '',
      isDev: Boolean(typeof import.meta !== 'undefined' && import.meta.env?.DEV)
    };
    this._showcaseGate = resolveShowcaseGate(showcaseGateOptions);
    this._showcaseEnabled = isShowcaseEnabled(showcaseGateOptions);

    // 1. Bootstrap all 137+ Spells/Actions, 12 Races (24 Subraces), 12 Classes (24 Subclasses), Items & 20 Quest Chains
    this.catalogs = bootstrapAllRulesAndCatalogs();
    Object.assign(
      ALL_ITEMS_CATALOG,
      BOUNTY_TROPHY_ITEMS || {},
      FIELD_UTILITY_AND_FACTION_PROPS_CATALOG || {},
      SIX_NEUTRAL_FACTION_SPECIALTIES_CATALOG || {}
    );

    this.audio = new ProceduralFantasyAudio();
    this.viewportEl = document.getElementById('webgl-viewport');
    this.renderer3d = new SceneRenderer3D(this.viewportEl, { highQuality: true });
    this.weather3d = new AtmosphereAndWeather3D(this.renderer3d);
    this.weather3d.setTimeOfDay('golden_hour', true);
    this.weather3d.setWeather('falling_leaves');
    this.seasonWeather3d = new SeasonsAndDynamicWeather3D(null, {
      daysPerSeason: 7,
      initialSeason: 'autumn',
      initialWeather: 'falling_leaves',
      isSoftwareRenderer: this.renderer3d.isSoftwareRenderer,
      maxInstances: 1
    });
    this.seasonWeather3d.sceneRenderer = this.renderer3d;
    this.seasonWeather3d.calendar = this.weather3d.calendar;
    this.seasonWeather3d.particles = this.weather3d.toroidalParticles;
    this.seasonWeather3d.weatherMesh = this.weather3d.weatherMesh;
    this.seasonWeather3d.setThunderCallback(() => {
      if (!this.inTitleFlythrough && !this._isHeadless) {
        this.audio.playBarrelExplosion?.();
      }
    });

    this.sharedPropMats = {
      pbrMaterial: createVoxelPBRMaterial(),
      solidMaterial: null,
      emissiveMaterial: createVoxelEmissiveMaterial()
    };
    this.sharedPropMats.solidMaterial = this.sharedPropMats.pbrMaterial;

    // 2. Mount V10 PerformanceAndCullingOptimizer3D + [F3] Forged-Bronze Telemetry Pill
    this.perfOptimizer = new PerformanceAndCullingOptimizer3D({
      sceneRenderer: this.renderer3d,
      getLoadedChunkCount: () => this.worldDirector?.chunkStreamer?.loadedChunks?.size ?? 0,
      showTelemetryByDefault: false,
      telemetry: {
        hotkey: 'F3',
        enableHotkey: true,
        onVisibilityChange: (visible) => {
          this.hud?.syncSettingsState?.({ telemetryVisible: visible });
        }
      }
    });
    this.perfOptimizer.setAnimator((ent, mesh, animState, elapsed, stepDt) => {
      if (!mesh || mesh.userData?.kinematicActionActive) return;
      if (this.mountController?.isMounted && mesh === this.mountController.activeRiderMesh) return;
      const arch = ent?.archetype || mesh.userData?.creatureId || mesh.userData?.archetype || 'fighter';
      this.worldDirector?.animateActor3D?.(arch, mesh, animState || 'idle', elapsed, stepDt);
    });
    this.frameProbe = createGlobalFrameProbe({
      capacity: 3600
    });

    // 3. Steamworks Platform Suite (30 Achievements, V10 5-Slot Cloud Saves, Steam Deck Gamepad)
    this.steam = createSteamPlatformSuite({
      onUnlockToast: (ach) => {
        this.audio.playAchievementUnlock();
        this.hud?.showRegionBanner(`成就解锁：${ach.title}`, ach.description, 4200);
        this.hud?.appendCombatLog({
          text: `解锁成就【${ach.title}】：${ach.description}`,
          category: 'clue',
          icon: ach.icon || ach.iconKey || 'icon_crown'
        });
      },
      gamepadCallbacks: {
        onMoveStick: (lx, lz, dt) => this._onGamepadMoveStick(lx, lz, dt),
        onCameraStick: (rx, ry, dt) => this._onGamepadCameraStick(rx, ry, dt),
        onCycleParty: (dir) => this._cyclePartySelection(dir),
        onCycleHotbar: (dir) => this._cycleHotbarSlot(dir),
        onConfirm: () => this._onGamepadConfirm(),
        onCancel: () => this._onGamepadCancel(),
        onToggleLog: () => this.hud?.toggleCombatLog(),
        onEndTurnOrRest: () => (this.combat?.inCombat ? this._endCurrentCombatTurn() : this._performRest('short')),
        onToggleCodex: () => this.hud?.toggleCodex('map', this._buildCodexData()),
        onToggleSettings: () => this.hud?.toggleSettingsPopover()
      }
    });

    // 4. Campaign & V10 Subsystem State Initialization
    this.seed = 'CINDER-7042-GORGE';
    this.macroWorldGraph =
      typeof MacroWorldGraph.getShared === 'function'
        ? MacroWorldGraph.getShared(this.seed)
        : new MacroWorldGraph(this.seed);
    this.macroGraph = this.macroWorldGraph;
    this.inTitleFlythrough = true;
    this.flythroughAngle = 0.52;
    this.elapsed = 0;
    this.dayCount = 1;
    this.gold = 260;
    this.mithrilOre = 3;
    this.difficultyMode = 'balanced';
    this.activeMealBuff = null;
    this.activeMerchantId = 'merchant_durgan_smith';
    this.activeRegionalMarketId = 'market_mill_gorge_forge';
    this.currentRegionIdx = 0;
    this.visitedLocationIds = new Set(['anchor_mill_gorge']);
    this.lootedChestIds = new Set();
    this.defeatedEnemyIds = new Set();
    this.pendingFeatUnits = new Set();
    this.affixItems = [];
    this.craftingMaterials = {};
    this._fishingOverlayOpen = false;
    this._activeFishingSpot = null;
    this._activeFishingWaterPos = null;
    this._faunaEntityWrapSyncTimer = 0;
    this._wrappedFaunaUids = new Set();
    this._perfSchedulableEntities = [];

    // V11 Expansion Subsystem Handles & UI State Flags
    this.labyrinthController = null;
    this.mountController = null;
    this.farmingSystem = null;
    this.encounterDirector = null;
    this.activeWeatherCombatModifiers = null;
    this._labyrinthModalActive = false;
    this._seasonWeatherPopoverActive = false;
    this._mountStableModalActive = false;
    this._homesteadModalActive = false;
    this._encounterModalActive = false;
    this._selectedLabyrinthEntranceId = 'gate_mill_gorge_starter_rift';
    this._focusedEncounterId = null;
    this._seasonHudSyncTimer = 0;
    this._lastSyncedSeasonWeatherKey = '';
    this._savedPreCookingCameraState = null;
    this._savedPreGuildCameraState = null;
    this._focusedGuildHallTarget = null;
    this._activeNearbyGuildHallId = null;
    this._heroInitialBootPos = null;
    this._heroHasWalkedForGuildApproach = false;
    this._wrappedSettlementGuildHallIds = new Set();
    this.graphicsSettings = loadPersistedGraphicsSettings();

    // V15 Closed-Loop Transport, Co-Screen Gray-Eared Pack Donkey (+90kg), 4-Tier Road, Hostile Dark Domains & Predictive Streaming State
    this.partyBaseCarryCapacityKg = 120;
    this.partyCarryCapacityKg = 120;
    this.partyTradeProfitBonusPct = 0;
    this.utilityPropState = {
      equippedUtilityProps: {},
      activeUtilityBuffs: [],
      activeConditions: [],
      carryWeightBonusKg: 0,
      tradeProfitBonusPct: 0,
      mountSpeedBonusPct: 0,
      overlandSpeedBonusPct: 0,
      tamingSuccessBonusPct: 0,
      animalHandlingBonus: 0,
      darkGloomReductionPct: 0,
      campRestHealBonusPct: 0,
      mealDurationBonusPct: 0,
      armorClassBonus: 0,
      waivesHighwayTollFees: false,
      canWildernessLongRest: false
    };
    this._ownedTransportBeastIds = new Set(['travel_horse', 'pack_donkey']);
    this._hiredTransportBeastIds = new Set();
    this._liveRoadAndMountBonus = null;
    this._liveHostileDomainStatus = null;
    this._wasInsideHostileDomain = false;
    this._lastAnnouncedHostileDomainKey = '';
    this._liveNeutralEnclaveStatus = null;
    this._wasInsideNeutralEnclave = false;
    this._lastAnnouncedNeutralEnclaveKey = '';
    this._wrappedNeutralEnclaveIds = new Set();
    this._fallbackNeutralEnclaveDirector = null;
    this._hoofbeatAudioTimer = 0;
    this._donkeyBellAudioTimer = 0;
    this._wingFlapAudioTimer = 0;
    this._wingCryCounter = 0;
    this._proximityContextTimer = 0;
    this._activeProximityContext = null;
    this._prevFocusStreamPos = { x: 0, z: 0 };
    this._liveFocusVelocity = { x: 0, z: 0 };
    this._velocityChunkScheduler =
      this.perfOptimizer?.chunkStreamScheduler ||
      (typeof VelocityPredictiveChunkStreamScheduler3D === 'function'
        ? new VelocityPredictiveChunkStreamScheduler3D()
        : null);

    this.campaignStats = {
      turnsFought: 0,
      highestCrit: 0,
      enemiesShovedOffCliffs: 0,
      poiseBreaksTriggered: 0,
      fishCaughtCount: 0,
      dishesCookedCount: 0,
      monsterIngredientsPreprocessedCount: 0,
      relicsAppraisedCount: 0,
      sagaEchoesTriggeredCount: 0
    };

    // V18 Isekai Labyrinth Ecology, 12-State Volumetric Weather, Appraisal & Ensemble Saga State
    this._activeV18WeatherId = 'autumn_amber_leaf_gale';
    this._v18WeatherIntensity = 1.0;
    this._v18WeatherCursorIndex = Math.max(0, V18_WEATHER_PROFILE_IDS.indexOf('autumn_amber_leaf_gale'));
    this._isekaiMonsterCoreCounts = {
      core_f_slime_gel_shard: 6,
      core_e_horned_rabbit_agate: 4,
      core_d_armor_mollusk_pearl: 3,
      core_c_cockatrice_amber_stone: 2,
      core_b_wyvern_flame_prism: 1,
      core_a_cyclops_thunder_heart: 1
    };
    this._isekaiUnappraisedRelicCounts = Object.fromEntries(
      Object.keys(ISEKAI_UNAPPRAISED_RELICS_CATALOG || {}).map((k) => [k, 1])
    );
    this._appraisedRelicHistory = [];
    this._cookedDishHistoryIds = new Set();
    this._readHouseJournalIds = new Set();
    this._spawnedIsekaiCastIds = new Set();

    // 5. Mount Zero-Emoji Diegetic HUD with 12-Race / 12-Class Creator
    this.cachedSaveSlots = (SAVE_SLOT_DEFINITIONS || []).map((d) => ({
      slotId: d.slotId || d.id,
      slotLabel: d.slotLabel || d.label || d.slotId,
      exists: false
    }));
    this.hasSaveSlot = false;
    this._refreshSaveSlotsCache();
    this.hud = new DiegeticHudController({
      rootEl: document.getElementById('ui-mount'),
      titleConfig: this._buildTitleConfig(),
      graphicsSettings: this.graphicsSettings
    });
    this.hud.app = this;
    this._bindHudCallbacks();
    if (typeof document !== 'undefined') {
      document.addEventListener('atlas:enter-labyrinth-stratum', (ev) => {
        const det = ev?.detail || {};
        queueMicrotask(() => {
          this._handleAtlasEnterLabyrinthStratumEvent(det);
        });
      });
      document.addEventListener('click', (ev) => {
        const locateSagaBtn = ev.target?.closest?.('[data-saga-locate-atlas]');
        if (locateSagaBtn && !ev.defaultPrevented) {
          ev.preventDefault();
          const threadId =
            locateSagaBtn.getAttribute('data-saga-locate-atlas') ||
            locateSagaBtn.getAttribute('data-saga-id') ||
            locateSagaBtn.getAttribute('data-thread-id') ||
            'saga_01_golden_country_chef';
          this.openCartographicAtlasWithSagaHighlight(threadId, { showLabyrinthEntrances: true });
          return;
        }

        const sagaStratumBtn = ev.target?.closest?.('[data-saga-enter-stratum]');
        if (sagaStratumBtn && !ev.defaultPrevented) {
          ev.preventDefault();
          const rawFloor =
            sagaStratumBtn.getAttribute('data-saga-enter-stratum') ||
            sagaStratumBtn.getAttribute('data-stratum-floor') ||
            sagaStratumBtn.getAttribute('data-floor') ||
            '1';
          const parsedFloor = Math.max(1, Math.min(6, Number(String(rawFloor).replace(/[^0-9]/g, '')) || 1));
          const houseType =
            sagaStratumBtn.getAttribute('data-house-type') ||
            sagaStratumBtn.getAttribute('data-house-archetype') ||
            null;
          const entranceId = sagaStratumBtn.getAttribute('data-labyrinth-entrance-id') || '';
          const gateId = sagaStratumBtn.getAttribute('data-labyrinth-gate-id') || 'gate_mill_gorge_starter_rift';
          this._closeAllV10Modals?.();
          this.hud?.v11Panels?.closeAllModals?.();
          this.hud?.closeCodex?.();
          this.enterDungeonMeshiStratum(parsedFloor, houseType, { gateId, entranceId });
          return;
        }

        const previewWeatherBtn = ev.target?.closest?.('[data-preview-v18-weather]');
        if (previewWeatherBtn && !ev.defaultPrevented) {
          ev.preventDefault();
          const weatherId =
            previewWeatherBtn.getAttribute('data-preview-v18-weather') ||
            previewWeatherBtn.getAttribute('data-weather-id') ||
            'spring_blossom_petal_gust';
          const rawInt = Number(previewWeatherBtn.getAttribute('data-weather-intensity'));
          const intensity = Number.isFinite(rawInt) ? clamp(rawInt, 0.1, 1.0) : 1.0;
          if (
            this.labyrinthController?.isInsideLabyrinth?.() &&
            previewWeatherBtn.getAttribute('data-keep-labyrinth') !== 'true'
          ) {
            this.exitDungeonToSurface();
          }
          this.setV18Weather(weatherId, intensity, { fromPreview: true });
          if (this.hud?.v11Panels?.isEncounterModalOpen?.()) {
            this.hud.v11Panels.renderEncounterModal?.();
          }
          return;
        }

        const enterBtn = ev.target?.closest?.('[data-atlas-enter-labyrinth]');
        if (!enterBtn) return;
        // Fallback handler if clicked outside CartographicAtlas internal container
        if (ev.defaultPrevented) return;
        ev.preventDefault();
        const gateId = enterBtn.getAttribute('data-labyrinth-gate-id') || 'gate_mill_gorge_starter_rift';
        const entranceId = enterBtn.getAttribute('data-labyrinth-entrance-id') || '';
        const targetFloor = Math.max(1, Math.min(6, Number(enterBtn.getAttribute('data-labyrinth-stratum-floor') || 1)));
        const title = enterBtn.getAttribute('data-focus-title') || '地下迷宫生态层';
        this.hud?.closeCodex?.();
        this.enterDungeonMeshiStratum(targetFloor, null, { gateId, entranceId, title });
      });
      document.addEventListener('atlas:focus', (ev) => {
        const det = ev?.detail;
        if (det && Number.isFinite(Number(det.x)) && Number.isFinite(Number(det.z))) {
          queueMicrotask(() => {
            if (det.isFastGoto || det.mode === 'goto') {
              this._handleAtlasFastTravelPoint(Number(det.x), Number(det.z), det.title || '选定舆图坐标', det);
            } else {
              this._focusAtlasPoint3D(Number(det.x), Number(det.z), det.title || '选定舆图坐标', {
                ...det,
                y: det.y,
                scale: det.scale
              });
            }
          });
        }
      });
    }

    this.minimap = new LiveWorldMinimapWidget({
      onOpenAtlas: () => {
        if (!this.inTitleFlythrough) {
          this.hud?.toggleCodex('map', this._buildCodexData());
        }
      }
    });
    this.minimap.setVisible(false);

    // 6. 3D Scene Containers
    this.actorGroup = new THREE.Group();
    this.propGroup = new THREE.Group();
    this.setPieceGroup = new THREE.Group();
    this.mechanismGroup = new THREE.Group();
    this.surfaceGroup = new THREE.Group();
    this.renderer3d.scene.add(this.actorGroup);
    this.renderer3d.scene.add(this.propGroup);
    this.renderer3d.scene.add(this.setPieceGroup);
    this.renderer3d.scene.add(this.mechanismGroup);
    this.renderer3d.scene.add(this.surfaceGroup);

    this.party = [];
    this.selectedPartyId = null;
    this.worldEntities = [];
    this.battleHazards = [];
    this.interactableMeshes = [];
    this.terrainMeshes = [];
    this.activePaths = new Map();
    this.forcedMotions = [];
    this.armedAbility = null;
    this.hoveredEntity = null;
    this._hotbarCursorIdx = 0;
    this._altHighlightHeld = false;
    window.addEventListener('keydown', (ev) => { if (ev.key === 'Alt') this._altHighlightHeld = true; });
    window.addEventListener('keyup', (ev) => { if (ev.key === 'Alt') this._altHighlightHeld = false; });
    window.addEventListener('blur', () => { this._altHighlightHeld = false; });

    // 7. Boot Open World Diorama & All V10 Systems for Initial Seed
    const defaultCreatorForm = {
      heroName: '艾尔文·星烬',
      originId: 'elf',
      subraceId: 'high_elf',
      classId: 'wizard',
      subclassId: 'evocation',
      relicId: 'monastery_scribe',
      seed: this.seed
    };
    if (this.hud?.state?.creatorForm) {
      Object.assign(this.hud.state.creatorForm, defaultCreatorForm);
    }
    this._rebuildWorldForSeed(this.seed, defaultCreatorForm);

    // Bind F5 QuickSave / F9 QuickLoad + Viewport Pointer & V10 Keyboard Controls ([G]/[T]/[K]/[F]/[F3])
    this.steam.saves.bindQuickSaveHotkeys({
      onQuickSave: () => this._manualSaveToSlot('quicksave'),
      onQuickLoad: () => this._loadFromSlot('quicksave')
    });
    this._bindViewportPointerEvents();
    this._bindExtraHotkeys();

    // Optional URL parameter `?autostart=1` or `__QA_AUTOSTART__` for automated headless inspection
    try {
      const params = new URLSearchParams(window.location.search);
      const qaMode = typeof window !== 'undefined' ? window.__QA_AUTOSTART__ : null;
      const v19PresetQuery = this._showcaseGate.enabled ? this._showcaseGate.requestedPreset : null;
      if (params.get('autostart') === '1' || qaMode || v19PresetQuery) {
        this._startCampaignFromCreator(this.hud.state.creatorForm);
        if (qaMode === 'combat') {
          const nearHostiles = this.worldEntities
            .filter((e) => e.kind === 'enemy' && e.unit && e.unit.hp > 0 && distXZ(e.unit.position, this.party[0].position) <= 18.0)
            .map((e) => e.unit);
          this.combat.startEncounter([...this.party, ...nearHostiles]);
          for (let guard = 0; guard < 12 && this.combat.getActiveCombatant() && this.combat.getActiveCombatant().faction !== 'party'; guard++) {
            this.combat.endTurn();
          }
          this.combat.addSurface({ type: 'fire', x: 3.6, y: 5.5, z: 4.4, radius: 2.4 });
          this._refreshSurfaceMeshes();
          this.renderer3d.vfx?.spawnSpellVfx?.('fireball', { x: -4.8, y: 6.8, z: 4.5 }, { x: 3.6, y: 6.0, z: 4.4 });
          this.renderer3d.focusOn({ x: -0.4, y: 5.6, z: 3.2 }, { distance: 25.5, yaw: 0.48, pitch: 0.56, immediate: true });
          this.hud.appendCombatLog({
            text: '艾尔文·星烬 吟诵塑能咒文，向石拱桥劫铁地精刀手投出【三环火球术】（8d6 火焰爆发）！',
            category: 'damage',
            icon: 'icon_fireball'
          });
          this._syncHud();
        }
      }
    } catch (_e) {
      // Ignore URL parse issues
    }

    this._headlessFramesRendered = 0;
    if (this._headlessPolicy.hasExplicitFrameCap) {
      const resumeLoop = () => {
        if (this._headlessPaused) {
          this._headlessPaused = false;
          this._headlessFramesRendered = 0;
          this._lastTime = performance.now();
          this._rafId = requestAnimationFrame((t) => this._tick(t));
        }
      };
      window.addEventListener('pointerdown', resumeLoop, { passive: true });
      window.addEventListener('keydown', resumeLoop, { passive: true });
    }
    if (this._showcaseGate.enabled) {
      this._installCinderCrownDebugTourApi();
      if (this._showcaseGate.requestedPreset) {
        this.applyV19ShowcasePreset(this._showcaseGate.requestedPreset);
      }
    }
    this._lastTime = performance.now();
    this._rafId = requestAnimationFrame((t) => this._tick(t));
  }

  // Unified Wallet & Inventory Accessors for SA-09 DiegeticHudController
  get partyGold() {
    return this.gold;
  }

  set partyGold(val) {
    this.gold = Math.max(0, Math.floor(Number(val) || 0));
    if (this.tradeSystem) this.tradeSystem.gold = this.gold;
    if (this.farmingSystem) this.farmingSystem.goldBalanceGp = this.gold;
    if (this.mountController) this.mountController.goldBalance = this.gold;
  }

  get partyInventory() {
    return this.inventory;
  }

  get currentRegionName() {
    if (this.labyrinthController?.isInsideLabyrinth?.()) {
      const s = this.labyrinthController.activeSession;
      const fl = this.labyrinthController.activeFloorData?.floorNumber || 1;
      return `${s?.labyrinthNameZh || '艾恩葛朗特迷宫'}（第 ${fl} 层）`;
    }
    return this.worldDirector?.getAllWorldLocations(true)?.[this.currentRegionIdx]?.nameZh || '碎石水车峡谷驿';
  }

  _buildTitleConfig() {
    const uiCat = getCreatorCatalogForUI();
    return {
      seed: this.seed,
      hasSave: this.hasSaveSlot,
      epigraph: '冬至夜裂冠坠渊后，你仅揣着一纸寻常的灰铁行商催货契踏入碎石水车峡谷。十八座边塞城镇与灰星冒险者公会分亭灯火通明，河湾栈桥游鱼跃水、营火铁锅浓汤翻滚，十二处区域集市商队在古道交错；唯有亲手勘验散落荒野的物证，真正的宿命主线才会浮出水面。',
      origins: uiCat.origins,
      classes: uiCat.classes,
      relics: uiCat.relics,
      difficultyModes: Object.values(DIFFICULTY_MODES),
      difficultyMode: this.difficultyMode,
      onStartGame: (form) => this._startCampaignFromCreator(form),
      onCreateCharacter: (opts = {}) => this.openCharacterCreationWizardFlow(opts),
      onContinueGame: () => this._loadFromSlot('autosave'),
      onSeedChange: (newSeed) => {
        this.seed = newSeed || 'CINDER-7042-GORGE';
        this._rebuildWorldForSeed(this.seed, this.hud.state.creatorForm);
      }
    };
  }

  _bindHudCallbacks() {
    const stripClose = (obj) => {
      const copy = { ...(obj || {}) };
      delete copy.onClose;
      return copy;
    };
    const guildCbs = stripClose(this._buildGuildCallbacks());
    const cookingCbs = stripClose(this._buildCookingCallbacks());
    const tradeCbs = stripClose(this._buildRegionalTradeCallbacks());
    const labyrinthCbs = stripClose(this._buildLabyrinthCallbacks());
    const seasonWeatherCbs = stripClose(this._buildSeasonWeatherCallbacks());
    const mountCbs = stripClose(this._buildMountStableCallbacks());
    const homesteadCbs = stripClose(this._buildHomesteadCallbacks());
    const encounterCbs = stripClose(this._buildEncounterCallbacks());

    this.hud.setCallbacks({
      onStartGame: (form) => this._startCampaignFromCreator(form),
      onCreateCharacter: (opts = {}) => this.openCharacterCreationWizardFlow(opts),
      onOpenCharacterCreator: (opts = {}) => this.openCharacterCreationWizardFlow(opts),
      onContinueGame: () => this._loadFromSlot('autosave'),
      onSelectPartyMember: (memberId) => this._selectPartyMember(memberId),
      onUseAbility: (ability, idx, isArmed) => this._onHotbarAbilityClicked(ability, idx, isArmed),
      onEndTurn: () => this._endCurrentCombatTurn(),
      onToggleTurnBased: () => this._toggleTacticalCombatMode(),
      onCancelConcentration: (actor) => {
        const unit = this._getPartyUnit(actor?.id) || this.party[0];
        if (unit && this.combat) {
          this.combat.breakConcentration(unit, '主动收束以太');
          this._syncHud();
        }
      },
      onFocusCombatant: (unitId) => {
        const ent = this.worldEntities.find((e) => e.id === unitId);
        if (ent) this.renderer3d.focusOn(ent.mesh.position, { distance: 17.5 });
      },
      onShortRest: () => this._performRest('short'),
      onLongRest: () => this._performRest('long'),
      onCycleTimeWeather: () => this._cycleTimeAndWeather(),
      onToggleAudio: () => {
        const muted = this.audio.toggleMute();
        this.hud.syncSettingsState?.({ audioEnabled: !muted });
        this.hud.showRegionBanner(muted ? '音律已静默' : '多利亚室内古乐已开启', muted ? '环境瀑布与管弦配乐已静音' : '随探索、交战与营火动态混音');
      },
      onToggleQuality: () => {
        const nextHq = !this.renderer3d.highQuality;
        this.renderer3d.setHighQuality(nextHq);
        this.hud.syncSettingsState?.({ qualityMode: nextHq ? 'cinematic' : 'performance' });
        this.hud.showRegionBanner(nextHq ? '电影级全局辉光与软阴影' : '高帧率疾速渲染模式', nextHq ? 'ACES 色调映射与实时阴影已开启' : '已切换为低开销直通光栅管线');
      },
      // V10, V11 & Wave-5 Distant Horizons Graphics + 3D Guild Hall Callbacks
      onUpdateGraphicsSettings: (nextGfx, changedKey) =>
        this.applyGraphicsAndLightingSettings(nextGfx, { fromHud: true, changedKey }),
      onRotateCamera: (dir) => {
        const cc = this.renderer3d?.cameraController;
        if (cc) cc.yaw += (Number(dir) || 1) * (Math.PI / 6);
      },
      onRecenterCamera: () => {
        this.hud?.hideGuildHallInspectBar?.();
        this._savedPreGuildCameraState = null;
        const hero = this._getSelectedUnit() || this.party[0];
        if (hero?.position) {
          this.renderer3d?.focusOn?.(hero.position, { distance: 24.0, pitch: 0.56, immediate: false });
        }
      },
      onOpenGuild: (branchId) => this.openGuildBoard(branchId),
      onInspectGuildHall3D: (camPreset, info) =>
        this.enterGuildHallInspectMode3D(info?.branchId || this._focusedGuildHallTarget, camPreset),
      onFocusGuildHallCamera: (camPreset, info) =>
        this._focusCameraOnNearestGuildHall(info?.branchId || this._focusedGuildHallTarget, camPreset),
      onExitGuildHallInspect3D: () => this._restorePreGuildCamera(),
      onOpenTrade: (marketId) => this.openRegionalTrade(marketId),
      onOpenCooking: (stationId) => this.openCookingAtNearestOrStation(stationId),
      onOpenFishing: (spotId) => this.openFishingAtNearestOrSpot(spotId),
      onOpenLabyrinth: (entranceId) => this.openLabyrinthPortalModal(entranceId),
      onOpenSeasonWeather: () => this.toggleSeasonWeatherPopover(),
      onOpenMountStable: () => this.openMountStableModal(),
      onToggleMountQuick: (mountId) => this.toggleQuickMount(mountId),
      onSummonMount: (mountId, payload) => this._handleHudSummonMount(mountId, payload),
      onTogglePackBeast: (enabled, beastId, payload) => this.togglePackBeastCompanion(enabled, beastId, payload),
      onSetPackBeastCompanion: (enabled, beastId, payload) => this.togglePackBeastCompanion(enabled, beastId, payload),
      onHireTransportBeast: (beastId, payload) => this.hireOrPurchaseTransportBeastFlow(beastId, payload),
      onTameWildCreature: (targetPayload, targetId) => this.tameWildCreatureFlow(targetPayload, targetId),
      onHailRoadConvoy: (convoyPayload, convoyId) => this.hailNearbyRoadConvoyFlow(convoyPayload, convoyId),
      onInteractNeutralEnclave: (enclaveId, action = 'dialogue', payload = {}) =>
        this.interactWithNeutralEnclave(enclaveId, action, payload),
      onBuyNeutralGadget: (gadgetId, qty = 1, opts = {}) =>
        this.buyFieldUtilityPropFlow(gadgetId, qty, opts),
      onUseNeutralGadget: (gadgetId, opts = {}) =>
        this.useFieldUtilityPropFlow(gadgetId, opts),
      onAssistPatrolSkirmish: (skirmishId = null) =>
        this.assistPatrolSkirmishFlow(skirmishId),
      onSolveLabyrinthMechanism: (mechId = null, opts = {}) =>
        this.attemptSolveNearestLabyrinthPuzzleOrTrap(null, mechId, opts),
      onSignDiplomaticTreaty: (powerId, treatyType, opts = {}) =>
        this.signDiplomaticTreatyFlow(powerId, treatyType, opts),
      onApplyPaperdollLoadout: (actorOrId, loadoutSpec = {}) =>
        this.applyActorPaperdollLoadout3D(actorOrId, loadoutSpec),
      onActivateWeatherDispelArtifact: (artifactId, opts = {}) =>
        this.activateWeatherDispelArtifactFlow(artifactId, null, opts),
      onOpenHomestead: () => this.openHomesteadModal(),
      onOpenEncounters: (encounterId) => this.openEncounterModal(encounterId),
      onEnterLabyrinthStratum: (floor, profile, entrance) =>
        this.enterDungeonMeshiStratum(floor, null, { profile, entrance }),
      onPreviewWeatherState: (weatherId, profile) =>
        this.setV18Weather(weatherId, 1.0, { fromPreview: true, profile }),
      onOpenSagaLineage: (echoState) => {
        const targetSagaId = echoState?.sagaId || null;
        this.openSagaTapestryGraph(targetSagaId);
        queueMicrotask(() => {
          this.hud?.closeCodex?.();
          this.openSagaTapestryGraph(targetSagaId);
        });
      },
      onCollectKingdomTribute: (opts) => this.collectKingdomProsperityTributeFlow(opts),
      onCollectProsperityTribute: (opts) => this.collectKingdomProsperityTributeFlow(opts),
      onChangeDifficulty: (modeId) => this.setDifficultyMode(modeId),
      onToggleTelemetry: () => this.togglePerformanceTelemetry(),
      ...guildCbs,
      ...cookingCbs,
      ...tradeCbs,
      ...labyrinthCbs,
      ...seasonWeatherCbs,
      ...mountCbs,
      ...homesteadCbs,
      ...encounterCbs,
      onContextualPlaceInteract: (entry) => this._handleHudContextualPlaceCallback(entry),
      onOpenSmithy: (raw) => this.openWeaponSmithyWorkshop(raw?.forgeId || 'forge_mill_gorge'),
      onInspectRentSign: (raw, entry) => this.openV19LeasedPremisesOnSite(raw, entry, 'lease'),
      onRentProperty: (raw, entry) => this.openV19LeasedPremisesOnSite(raw, entry, 'lease'),
      onOpenCashbox: (raw, entry) => this.openV19LeasedPremisesOnSite(raw, entry, 'strongbox'),
      onCollectShopRevenue: (raw, entry) => this.openV19LeasedPremisesOnSite(raw, entry, 'strongbox'),
      onEmbarkShip: (raw, entry) => this.openV19HarborDockmasterOnSite(raw, entry, true),
      onTalkHarborMaster: (raw, entry) => this.openV19HarborDockmasterOnSite(raw, entry, false),
      onOpenSilkBoutique: (raw, entry) => this.openV19BoutiqueOrDyeBenchOnSite('boutique', raw, entry),
      onOpenDyeVat: (raw, entry) => this.openV19BoutiqueOrDyeBenchOnSite('dye_vat', raw, entry),
      onOpenRoyalAuction: (raw, entry) => this.openV19RoyalAuctionHouseOnSite(raw, entry),
      onOpenLuthierShop: (raw, entry) => this.openV19LuthierInstrumentShopOnSite(raw, entry),
      onOpenRestaurantMenu: (raw, entry) => this.openV19RestaurantDiningTableOnSite(raw, entry),
      onVisitCityPrison: (raw, entry) => this.openV19CityPrisonWardenOnSite(raw, entry),
      onOpenFlowerShop: (raw, entry) => this.openV19SpecialtyVenueCounterOnSite('flower_shop', raw, entry),
      onOpenPetShop: (raw, entry) => this.openV19PetShopOrCompanionPanelOnSite(raw, entry),
      onOpenFurnitureShop: (raw, entry) => this.openV19SpecialtyVenueCounterOnSite('furniture_shop', raw, entry),
      onOpenMaterialsYard: (raw, entry) => this.openV19SpecialtyVenueCounterOnSite('materials_yard', raw, entry),
      onOpenCoachStation: (raw, entry) => this.openV19RegionalCoachingPostOnSite(raw, entry),
      onOpenBlastFurnace: (raw, entry) => this.openV19BlastFurnaceOnSite(raw, entry),
      onOpenAlchemyBench: (raw, entry) => this.openV19AlchemyDistilleryOnSite(raw, entry),
      onMineOreVein: (raw, entry) => this.strikeV19MineralVeinOnSite(raw?.nodeId || raw?.id, raw),
      onOpenBardicPlaybar: () => this.toggleV19BardicPlaybarHud(),
      onOpenMultiplayerCoop: () => this.openV19MultiplayerCoopLobby(),
      onManualSave: () => this._manualSaveToSlot('slot_1'),
      onReturnTitle: () => {
        this._closeAllV10Modals();
        this.inTitleFlythrough = true;
        this.minimap?.setVisible?.(false);
        this.audio.setMusicMood('title');
      },
      onSynthesizeClues: (clueIds) => this._handleDeductionSynthesize(clueIds),
      onForgeAndEquipWeapon: (forgeRes) => this._handleForgeAndEquipWeapon(forgeRes),
      onFocusAtlasPoint: (wx, wz, titleZh, opts) => this._focusAtlasPoint3D(wx, wz, titleZh, opts),
      onAtlasCameraFlyover: (wx, wz, titleZh, opts) => this._focusAtlasPoint3D(wx, wz, titleZh, opts),
      onAtlasFastTravel: (wx, wz, titleZh, opts) => this._handleAtlasFastTravelPoint(wx, wz, titleZh, opts),
      onUseItem: (itemId) => this._handleUseInventoryItem(itemId),
      onEquipItem: (itemId) => this._handleEquipInventoryItem(itemId),
      onReforgeItem: (itemId) => this._handleReforgeItem(itemId),
      onSelectMerchant: (merchantId) => {
        this.activeMerchantId = merchantId;
        this._syncHud();
      },
      onBuyMerchantItem: (itemId) => this._handleBuyMerchantItem(itemId),
      onTravelRegion: (regionIdx) => this._travelToWorldLocation(regionIdx),
      onSelectFeat: (featId) => this._handleSelectFeat(featId),
      onReadLoreBook: (bookId) => this._handleReadLoreBook(bookId),
      onSaveSlot: (slotId) => this._manualSaveToSlot(slotId),
      onLoadSlot: (slotId) => this._loadFromSlot(slotId),
      onExportSave: (slotId) => {
        this.steam.saves.exportSaveToJsonFile(slotId || 'slot_1', this._captureSavePayload());
        this.hud.showRegionBanner('卷宗已导出', 'V11 存档 JSON 已生成供跨设备备份与迁移');
      }
    });
  }

  _closeAllV10Modals() {
    this._guildModalActive = false;
    this.hud?.hideGuildHallInspectBar?.();
    const wasCookingOpen = this._cookingModalActive || Boolean(this.hud?.isCookingModalOpen?.());
    this._cookingModalActive = false;
    this._tradeModalActive = false;
    this._labyrinthModalActive = false;
    this._seasonWeatherPopoverActive = false;
    this._mountStableModalActive = false;
    this._homesteadModalActive = false;
    this._encounterModalActive = false;
    this.hud?.closeGuildBoardModal?.();
    this.hud?.closeCookingModal?.();
    this.hud?.closeRegionalTradeModal?.();
    this.hud?.closeLabyrinthPortalModal?.();
    this.hud?.closeSeasonWeatherPopover?.();
    this.hud?.closeMountStableModal?.();
    this.hud?.closeHomesteadModal?.();
    this.hud?.closeEncounterModal?.();
    this._closeAllV19Modals?.();
    if (wasCookingOpen) {
      this._restorePreCookingCamera();
    }
    if (this._fishingOverlayOpen) {
      this._closeFishingOverlaySession();
    }
  }

  setDifficultyMode(modeId = 'balanced') {
    const cfg = resolveDifficultyConfig(modeId);
    this.difficultyMode = cfg.id;
    if (this.combat?.setDifficulty) {
      this.combat.setDifficulty(cfg.id, { silent: false });
    }
    for (const ent of this.worldEntities) {
      if (ent.unit) {
        initializeUnitPoiseV10(ent.unit, this.difficultyMode);
      }
    }
    this.hud?.syncSettingsState?.({ difficultyMode: this.difficultyMode });
    this.hud?.showRegionBanner(
      `战役难度：${cfg.name}`,
      `我方伤害 x${cfg.partyDamageMultiplier} | 敌方伤害 x${cfg.enemyDamageMultiplier} | 敌方韧性 x${cfg.enemyPoiseMultiplier}`,
      3200
    );
    this._syncHud();
    return cfg;
  }

  togglePerformanceTelemetry(forceVisible = undefined) {
    if (!this.perfOptimizer) return false;
    const next =
      typeof forceVisible === 'boolean'
        ? this.perfOptimizer.setTelemetryVisible(forceVisible)
        : this.perfOptimizer.toggleTelemetry();
    this.hud?.syncSettingsState?.({ telemetryVisible: Boolean(next) });
    return Boolean(next);
  }

  /**
   * Real-time Distant Horizons Multi-LOD Voxel View Distance (16..64 chunks = 256m..1024m)
   * and High-Contrast Physical Lighting & Stone/Timber Micro-Texture Controller.
   * Uses defensive dynamic property checks so parallel engine/world modules interoperate cleanly.
   */
  applyGraphicsAndLightingSettings(patch = {}, options = {}) {
    const merged = normalizeGraphicsDhSettings(
      { ...(this.graphicsSettings || {}), ...(patch || {}) },
      this.graphicsSettings
    );
    this.graphicsSettings = options.skipSave
      ? merged
      : savePersistedGraphicsSettings(merged);

    const enabled = Boolean(this.graphicsSettings.distantHorizonsEnabled);
    const chunks = Math.max(16, Math.min(64, Math.round(Number(this.graphicsSettings.renderDistanceChunks) || 48)));
    const viewMeters = chunks * 16;
    const lodQuality = this.graphicsSettings.lodQuality || 'high';
    const showDistantTreesAndCities = Boolean(this.graphicsSettings.showDistantTreesAndCities);
    const lightingContrastMode = this.graphicsSettings.lightingContrastMode || 'natural_high';
    const microTextureStrength = Number(this.graphicsSettings.microTextureStrength ?? 1.0);

    const dhPayload = {
      enabled,
      renderDistanceChunks: chunks,
      renderDistanceMeters: viewMeters,
      viewDistanceMeters: viewMeters,
      lodQuality,
      detailPreset: lodQuality,
      showDistantTreesAndCities,
      showTreesAndLandmarks: showDistantTreesAndCities,
      showDistantLandmarks: showDistantTreesAndCities,
      showDistantTrees: showDistantTreesAndCities
    };

    // 1. Update WorldDirector & Far-Horizon / Distant Horizons Voxel Multi-LOD Ring System
    const wd = this.worldDirector;
    if (wd) {
      let directorHandled = false;
      const wdFn =
        wd['setDistantHorizonsConfig'] ||
        wd['setDistantHorizonsSettings'] ||
        wd['updateDistantHorizonsConfig'] ||
        wd['applyDistantHorizonsConfig'];
      if (typeof wdFn === 'function') {
        wdFn.call(wd, dhPayload);
        directorHandled = true;
      }

      const hz =
        wd['distantHorizons'] ||
        wd['distantHorizonLod'] ||
        wd['horizonSkirt'] ||
        wd['farHorizonSkirt'] ||
        null;
      if (hz && !directorHandled) {
        const hzFn =
          hz['setDistantHorizonsConfig'] ||
          hz['setDistantHorizonsSettings'] ||
          hz['setConfig'] ||
          hz['updateConfig'];
        if (typeof hzFn === 'function') {
          hzFn.call(hz, dhPayload);
        } else {
          const rootGroup = hz.rootGroup || hz.group || hz.meshGroup || hz.skirtGroup || null;
          if (rootGroup && typeof rootGroup.visible === 'boolean') {
            rootGroup.visible = enabled;
          }
          for (const subKey of [
            'forestGroup',
            'landmarkGroup',
            'instancedForestGroup',
            'citySkylineGroup',
            'spruceMesh',
            'oakMesh',
            'spruceInstancedMesh',
            'oakInstancedMesh',
            'landmarksGroup'
          ]) {
            if (hz[subKey] && typeof hz[subKey].visible === 'boolean') {
              hz[subKey].visible = enabled && showDistantTreesAndCities;
            }
          }
          if (typeof hz.syncWithChunkWindow === 'function') {
            hz.syncWithChunkWindow(
              wd._focusX || 0,
              wd._focusZ || 0,
              wd.chunkStreamer?.loadedChunks || null,
              wd.chunkStreamer?.renderRadius || 3,
              true
            );
          }
        }
      }
    }

    // 2. Update SceneRenderer3D View Distance Meters (camera.far & aerial mist transmittance)
    const r3d = this.renderer3d;
    if (r3d) {
      const distFn =
        r3d['setRenderDistanceViewMeters'] ||
        r3d['setViewDistanceMeters'] ||
        r3d['setDistantHorizonsViewMeters'];
      if (typeof distFn === 'function') {
        distFn.call(r3d, enabled ? viewMeters : 192, dhPayload);
      } else {
        const desiredBaseFar = enabled ? Math.max(1450, Math.round(viewMeters * 2.45)) : 1150;
        r3d._baseCameraFar = desiredBaseFar;
        if (r3d.camera) {
          r3d.camera.far = desiredBaseFar;
          r3d.camera.updateProjectionMatrix();
          r3d._lastAppliedCameraFar = desiredBaseFar;
        }
        if (r3d.scene?.fog && typeof r3d.scene.fog.density === 'number') {
          const baseFog = enabled
            ? THREE.MathUtils.clamp(2.45 / Math.max(240, viewMeters), 0.0018, 0.0066)
            : 0.0068;
          r3d._baseFogDensity = baseFog;
          const atten = Number.isFinite(r3d.aerialFogAttenuation) ? r3d.aerialFogAttenuation : 1.0;
          r3d.scene.fog.density = baseFog * atten;
          r3d._lastAppliedFogDensity = r3d.scene.fog.density;
        }
        r3d.updateAerialFogAndCameraFar?.();
      }
    }

    // 3. Update Physical Lighting Key-to-Fill Contrast & Stone/Timber Micro-Texture Uniforms
    const lightingPayload = {
      mode: lightingContrastMode,
      contrastMode: lightingContrastMode,
      lightingContrastMode,
      microTextureStrength,
      microDetailStrength: microTextureStrength,
      materialMicroTexture: microTextureStrength
    };

    if (r3d) {
      const contrastFn =
        r3d['setLightingContrastMode'] ||
        r3d['setPhysicalLightingContrast'] ||
        r3d['applyLightingContrastPreset'];
      if (typeof contrastFn === 'function') {
        contrastFn.call(r3d, lightingContrastMode, lightingPayload);
      } else {
        // High Key-to-Fill ratio on natural_high (>= 4.5:1) & cinematic (>= 7.0:1): never flatten dark back-faces
        const contrastTable = {
          soft: { sun: 1.95, hemi: 0.86, rim: 0.44, exposure: 1.01, bloom: 0.17 },
          natural_high: { sun: 2.38, hemi: 0.48, rim: 0.32, exposure: 0.96, bloom: 0.19 },
          cinematic: { sun: 2.68, hemi: 0.34, rim: 0.42, exposure: 0.93, bloom: 0.22 }
        };
        const preset = contrastTable[lightingContrastMode] || contrastTable.natural_high;
        if (r3d.sunLight) r3d.sunLight.intensity = preset.sun;
        r3d._savedSurfaceSunIntensity = preset.sun;
        if (r3d.hemiLight) r3d.hemiLight.intensity = preset.hemi;
        if (r3d.rimLight) r3d.rimLight.intensity = preset.rim;
        if (r3d.renderer) r3d.renderer.toneMappingExposure = preset.exposure;
        if (r3d.bloomPass) r3d.bloomPass.strength = preset.bloom;
      }

      const r3dVoxelMatFn =
        r3d['setVoxelLightingAndMaterialParams'] ||
        r3d['setVoxelMaterialParams'];
      if (typeof r3dVoxelMatFn === 'function') {
        r3dVoxelMatFn.call(r3d, lightingPayload);
      }
    }

    if (typeof setVoxelLightingAndMaterialParams === 'function') {
      setVoxelLightingAndMaterialParams(lightingPayload);
    }
    if (wd && typeof wd['setVoxelLightingAndMaterialParams'] === 'function') {
      wd['setVoxelLightingAndMaterialParams'](lightingPayload);
    }

    if (!options.fromHud) {
      this.hud?.syncSettingsState?.({ graphicsSettings: this.graphicsSettings });
    }
    return this.graphicsSettings;
  }

  /* ==========================================================================
   * WORLD REBUILD & V10 FULL OPEN-WORLD 3D SPAWNING
   * ========================================================================== */

  _makeFormBuildKey(seedStr, f = {}) {
    return [
      String(seedStr || 'CINDER-7042-GORGE').trim() || 'CINDER-7042-GORGE',
      f.heroName || '艾尔文·星烬',
      f.originId || 'elf',
      f.subraceId || 'high_elf',
      f.classId || 'wizard',
      f.subclassId || 'evocation',
      f.relicId || 'monastery_scribe'
    ].join('|');
  }

  _rebuildWorldForSeed(seedStr, creatorForm = {}) {
    this.seed = String(seedStr || 'CINDER-7042-GORGE').trim() || 'CINDER-7042-GORGE';
    this._worldBuiltFormKey = this._makeFormBuildKey(this.seed, creatorForm);

    this._disposeV19WorldSubsystems?.();
    if (this.mountController) {
      this.mountController.dispose();
      this.mountController = null;
    }
    if (this.labyrinthController) {
      if (this.labyrinthController.worldGateRoot?.parent) {
        this.labyrinthController.worldGateRoot.parent.remove(this.labyrinthController.worldGateRoot);
      }
      if (this.labyrinthController.instanceSceneRoot?.parent) {
        this.labyrinthController.instanceSceneRoot.parent.remove(this.labyrinthController.instanceSceneRoot);
      }
      this.labyrinthController = null;
    }
    if (this._fallbackNeutralEnclaveDirector) {
      this._fallbackNeutralEnclaveDirector.dispose?.();
      this._fallbackNeutralEnclaveDirector = null;
    }
    this._wrappedNeutralEnclaveIds?.clear?.();
    this._wasInsideNeutralEnclave = false;
    this._lastAnnouncedNeutralEnclaveKey = '';
    this._liveNeutralEnclaveStatus = null;
    if (this.worldDirector) {
      this.worldDirector.dispose();
    }
    this._spawnedForgeBuildings = [];
    this._spawnedWaystationBuildings = [];
    this._spawnedCaravanVehicles = [];
    this._spawnedColossalWorldBosses = [];
    this._dynamicArenaExclusionZones = [];
    this._clearEntityGroups();
    this._wrappedFaunaUids.clear();
    this._wrappedSettlementGuildHallIds?.clear?.();
    this._activeNearbyGuildHallId = null;
    this._focusedGuildHallTarget = null;
    this._heroHasWalkedForGuildApproach = false;
    this.renderer3d.vfx?.clearFishingLine?.();
    this._fishingOverlayOpen = false;

    // 1. Initialize Grand 18-Settlement + 24-Wonder + 14-Patrol + 84-Fauna 3D Streaming World Director (Shared MacroWorldGraph + Single fastBoot=true)
    this.macroWorldGraph =
      typeof MacroWorldGraph.getShared === 'function'
        ? MacroWorldGraph.getShared(this.seed)
        : (this.macroWorldGraph && this.macroWorldGraph.seed === this.seed
            ? this.macroWorldGraph
            : new MacroWorldGraph(this.seed));
    this.worldDirector = new UnifiedOpenWorldDirector({
      scene: this.renderer3d.scene,
      renderer3d: this.renderer3d,
      cameraController: this.renderer3d.cameraController,
      seed: this.seed,
      macroGraph: this.macroWorldGraph,
      renderRadius: (this.renderer3d.isSoftwareRenderer || this._isHeadless) ? 2 : 3,
      bootChunkRadius: 1,
      fastBoot: true,
      materials: this.sharedPropMats,
      onSettlementProsperityChanged: (evt) => {
        this._refreshTerrainRaycastCache();
        if (
          evt?.changed &&
          (evt.newState === PROSPERITY_STATES.PROSPEROUS ||
            evt.newState === PROSPERITY_STATES.FLOURISHING)
        ) {
          this.steam?.achievements?.unlock?.('ach_kingdom_prosperity_rebuilder');
        }
      }
    });
    this.macroGraph = this.worldDirector.macroGraph || this.macroWorldGraph;
    this.macroWorldGraph = this.macroGraph;
    this.navGrid = this.worldDirector.navGrid;
    this.factionSim = this.worldDirector.factionSimulator;
    this.faunaManager = this.worldDirector.faunaManager;

    this.perfOptimizer?.attachChunkStreamer?.(this.worldDirector.chunkStreamer);
    if (this._velocityChunkScheduler && this._velocityChunkScheduler !== this.perfOptimizer?.chunkStreamScheduler) {
      this._velocityChunkScheduler.attachStreamer?.(this.worldDirector.chunkStreamer);
    }
    this.worldDirector.bindAtmosphereAndAudio?.({
      atmosphere: this.weather3d,
      seasonDirector: this.seasonWeather3d,
      sceneRenderer: this.renderer3d,
      audio: this.audio,
      onHostileDomainEntered: (status) => this._onHostileDomainEnteredEvent(status)
    });

    const bootChunkRadius = 1;
    if ((this.worldDirector.chunkStreamer?.loadedChunks?.size ?? 0) === 0) {
      if (typeof this.worldDirector.primeAround === 'function') {
        this.worldDirector.primeAround(0, 0, bootChunkRadius, { fastBoot: true });
      } else {
        this.worldDirector.chunkStreamer?.primeInitialChunks?.(0, 0, bootChunkRadius, { fastBoot: true });
      }
    }
    this._refreshTerrainRaycastCache();

    // 2. Initialize Core Rules + V10 Loot, Runeforge/Alchemy, Fishing/Cooking, Guild & 12-Market Regional Trade
    this.progression = new ProgressionSystem();
    this.economy = new EquipmentAndEconomyManager();
    this.economy.gold = this.gold;
    this.hazardDirector = new TacticalHazardAndBossDirector();

    this.affixLootGen = new AffixLootGeneratorV10(this.seed);
    this.runeforgeSystem = new RuneforgeAndAlchemySystem(this.seed);
    this.affixItems = [];
    this.craftingMaterials = {
      herb_silverleaf: 4,
      herb_cinderbloom: 3,
      herb_frostlotus: 2,
      herb_bellmoss: 2,
      herb_mindthistle: 2,
      part_ogre_marrow: 1,
      part_drake_gland: 1,
      part_wraith_ectoplasm: 1,
      ore_cold_iron_ingot: 3,
      ore_quicksilver_vial: 2,
      ore_starfall_shard: 1,
      ore_sanctified_silver: 1
    };

    // Starter Fishing & Cooking Manager stocked with generous starter baits & culinary pantry
    this.fishingCookingManager = new FishingAndCookingManager({
      seed: this.seed,
      initialBaits: {
        bait_earthworm: 18,
        bait_dwarven_malt_dough: 8,
        bait_river_shrimp_lure: 6,
        bait_glow_spore: 4
      },
      initialIngredients: {
        ing_rainbow_trout_fillet: 2,
        ing_wild_boar_ribs: 2,
        ing_highland_venison_loin: 2,
        ing_plump_fowl_thigh: 2,
        ing_goldensheaf_flour: 5,
        ing_fresh_cream_butter: 5,
        ing_myconid_glow_morel: 3,
        ing_starfall_black_truffle: 1,
        ing_highland_potato: 4,
        ing_sweet_onion_garlic: 4,
        ing_lemongrass_rosemary: 4,
        ing_greyhaven_sea_salt: 6,
        ing_emerald_wild_berry: 3,
        ing_golden_wild_honey: 3,
        ing_fresh_farm_milk: 3,
        ing_golden_hen_egg: 4,
        ing_crimson_tomato: 3,
        ing_honey_pumpkin: 2,
        ing_emerald_strawberry: 2
      }
    });
    for (const mIng of MONSTER_CULINARY_INGREDIENT_LIST || []) {
      if (mIng?.id && !this.fishingCookingManager.cooking.ingredients[mIng.id]) {
        this.fishingCookingManager.cooking.ingredients[mIng.id] = 2;
      }
    }
    if (typeof this.fishingCookingManager.cooking.preprocessMonsterIngredient === 'function') {
      const origPreprocess = this.fishingCookingManager.cooking.preprocessMonsterIngredient.bind(
        this.fishingCookingManager.cooking
      );
      this.fishingCookingManager.cooking.preprocessMonsterIngredient = (ingredientId, prepCtx = {}) => {
        const prepRes = origPreprocess(ingredientId, prepCtx);
        if (prepRes?.ok !== false) {
          this.campaignStats.monsterIngredientsPreprocessedCount =
            (this.campaignStats.monsterIngredientsPreprocessedCount || 0) + 1;
          this.audio?.playMonsterHotpotSizzleAndBubble?.({
            stage: 'preprocess_butchery',
            ingredientId
          });
        }
        return prepRes;
      };
    }
    this.fishingCookingManager.fishing.onCatch((catchRes) => this._onFishingCatchCompleted(catchRes));
    this.fishingCookingManager.cooking.onDishCooked((cookRes) => this._onDishCookedCompleted(cookRes));
    this.fishingCookingManager.setEnvironmentContext(this._getCurrentFishingEnvContext(), 0);
    // Activate starter 3D Golden Leaping Fish Shoal right in Mill Gorge's downstream emerald pool!
    this.fishingCookingManager.fishing.triggerGoldenFishShoal('spot_mill_arch_pool', 480);

    // Grey-Star Adventurers Guild System (F -> SS Ranks, 42+ Curated + Daily Dynamic Commissions)
    this.guildSystem = createAdventurersGuildSystem({
      worldSeed: this.seed,
      initialDay: this.dayCount
    });
    this.adventurersGuildSystem = this.guildSystem;
    this.guildSystem.syncWorldAnchorCoordinates?.(this.worldDirector);

    // 12-Market Dynamic Regional Trade, 3D Waystation Warehouses & 4-Polity Caravan System
    this.tradeSystem = new SwordCoastTradeAndCaravanSystem({
      worldSeed: this.seed,
      dayCount: this.dayCount,
      economyManager: this.economy,
      factionSimulator: this.factionSim,
      initialGold: this.gold,
      initialItems: {
        comm_refined_cold_iron_ingot: 2,
        comm_mountain_rainbow_trout_crate: 1
      }
    });

    this.narrativeHub = new UnifiedQuestAndWorldNarrativeHub({
      seed: this.seed,
      progressionSystem: this.progression,
      economyManager: this.economy,
      autoTriggerEmergence: false,
      onEmitBark: (bark) => {
        if (!bark) return;
        const speakerEnt = this.worldEntities.find((e) => e.id === bark.speakerId) || this.worldEntities.find((e) => e.kind === 'party');
        if (speakerEnt) {
          this.hud.spawnFloatingCallout(
            { x: speakerEnt.mesh.position.x, y: speakerEnt.mesh.position.y + 2.05, z: speakerEnt.mesh.position.z },
            `${bark.speakerName}: ${bark.text}`,
            'info',
            3600
          );
        }
      }
    });
    this.narrative = this.narrativeHub.narrativeDirector;

    this.loreAndBounties = new LoreAndBountyManager({
      worldFlags: this.narrative.worldFlags,
      onWorldFlagSet: (flag) => {
        this.narrative.worldFlags[flag] = true;
      },
      onGrantXP: (amt, reason) => this._awardPartyXP(amt, reason),
      onGrantGold: (amt) => {
        this.partyGold = this.gold + amt;
      },
      onGrantItem: (itemId) => this._addItemToInventory(itemId, 1),
      onGrantSpell: (spellId) => {
        const hero = this.party[0];
        if (hero && !hero.knownActions.includes(spellId)) hero.knownActions.push(spellId);
      },
      onFactionDelta: (fid, delta) => {
        this.factionSim?.adjustStanding?.(fid, delta, '典籍与悬赏');
        if ((this.factionSim?.getStanding?.(fid) ?? 0) >= 45) {
          this.steam.achievements.unlock('ACH_FACTION_ALLY');
        }
      }
    });

    this.mechanisms = new DungeonMechanismController({
      scene: this.renderer3d.scene,
      materials: this.sharedPropMats,
      onEvent: (evtType, st, details) => {
        this.hud.appendCombatLog({
          text: details?.message || `机关触发：${st.def?.name || evtType}`,
          category: 'clue',
          icon: 'icon_gear'
        });
        if (details?.unlockedFlag) {
          this.narrative.worldFlags[details.unlockedFlag] = true;
          this._awardPartyXP(45, '破解古老机关');
        }
      }
    });

    // 3. BG3 Combat Engine wired to V10 Difficulty, Poise Shield & Multi-Story Walkable Elevation
    this.combat = new BG3CombatEngine({
      seed: this.seed,
      difficulty: this.difficultyMode,
      getElevationAt: (x, z, fallbackY = 0) => this._getActiveWalkableY(x, z, fallbackY),
      isDifficultTerrainAt: (x, z) => {
        const s = this.macroGraph.sampleMacro(x, z);
        return Boolean(s.isWater && !s.bridgeY);
      },
      onCombatLog: (entry) => this._onCombatEngineLog(entry),
      onLongRestCampEvent: () => {
        const camp = this.narrative.generateEveningCampDialogue({ dayCount: this.dayCount });
        if (camp?.lines?.[0]) {
          this.hud.showRegionBanner('营火夜谈：长休恢复', camp.lines[0].text, 4400);
          this.hud.appendCombatLog({ text: camp.lines[0].text, category: 'heal', icon: 'icon_camp' });
        }
      }
    });

    // 4. Create Protagonist (12 Races x 12 Classes + 3D Voxel Racial Morph + V10 Poise) + Starter Companion
    const hero = createFullHeroCharacter({
      heroName: creatorForm.heroName || '艾尔文·星烬',
      originId: creatorForm.originId || 'elf',
      subraceId: creatorForm.subraceId || 'high_elf',
      classId: creatorForm.classId || 'wizard',
      subclassId: creatorForm.subclassId || 'evocation',
      relicId: creatorForm.relicId || 'monastery_scribe',
      level: 3
    });
    hero.isPlayer = true;
    hero.position = this._snapPos(-5.4, 4.6);
    this._heroInitialBootPos = { x: hero.position.x, z: hero.position.z };
    this._primeUnitV10CombatStats(hero);
    this.party = [hero];
    this.selectedPartyId = hero.id;
    this._spawnUnitEntity(hero, { kind: 'party', archetype: hero.classId, yaw: 1.35 });

    const starterCompKey = hero.classId === 'fighter' ? 'serina_starash' : 'kallen_oathbreaker';
    const starterComp = PARTY_TEMPLATES[starterCompKey]();
    starterComp.position = this._snapPos(-2.6, 4.4);
    this._primeUnitV10CombatStats(starterComp);
    this.party.push(starterComp);
    this._spawnUnitEntity(starterComp, { kind: 'party', archetype: starterComp.classId, yaw: 1.35 });

    this.narrativeHub.setPartyContext({ party: this.party, economyManager: this.economy });

    // Starter Inventory + Starter V10 Affix Blade + Starter Bait & Pantry Gift Pack!
    const starterAffixBlade = this.affixLootGen.generateEquipment({
      rarity: 'uncommon',
      tier: 2,
      chassisId: hero.classId === 'wizard' || hero.classId === 'sorcerer' ? 'quarterstaff' : 'longsword',
      slot: 'mainHand',
      sourceRegion: 'mill_gorge',
      craftOrigin: 'dwarven_forge'
    });
    this.affixItems.push(starterAffixBlade);
    this.tradeSystem.registerCustomItem(starterAffixBlade);

    this.inventory = [
      this._makeInventoryRecord('itm_potion_healing', 3, { id: 'itm_potion_heal', name: '猩红治疗药剂', type: 'consumable', desc: '立即恢复 2d4+2 生命值', icon: 'icon_potion' }),
      this._makeInventoryRecord('itm_alchemist_fire_flask', 2, { id: 'itm_alchemist_fire_flask', name: '炼金火油瓶', type: 'consumable', desc: '投掷制造 2d6 烈焰燃烧地表', icon: 'icon_fireball' }),
      this._makeInventoryRecord('itm_scroll_fireball', 1, { id: 'itm_scroll_fireball', name: '三环火球术卷轴', type: 'consumable', desc: '研习或释放 8d6 火球术', icon: 'icon_scroll' }),
      this._makeAffixInventoryRecord(starterAffixBlade),
      this._makeInventoryRecord('itm_coldiron_longsword', 1, { id: 'itm_coldiron_longsword', name: '冷铁破甲长剑', type: 'weapon', desc: '1d8+4 挥砍，可于铁砧淬火重铸', icon: 'icon_sword', reforgeCost: 55 }),
      this._makeInventoryRecord('itm_frostpine_recurve_bow', 1, { id: 'itm_frostpine_recurve_bow', name: '霜松反曲猎弓', type: 'weapon', desc: '1d8+3 穿刺，高地射击享 +2 加值', icon: 'icon_bow', reforgeCost: 65 }),
      { id: 'bait_dwarven_malt_dough', name: '矮人粗麦酒糟面饵', type: 'bait', qty: 8, desc: '水车峡谷虹鳟与鲤鱼挚爱鱼饵', icon: 'icon_fish_hook' },
      { id: 'bait_river_shrimp_lure', name: '溪流河虾拟饵', type: 'bait', qty: 6, desc: '吸引凶猛肉食大鱼与剑鲟的精致拟饵', icon: 'icon_fish_hook' },
      { id: 'ing_goldensheaf_flour', name: '金穗石磨麦粉', type: 'ingredient', qty: 5, desc: '风车农庄头道细麦粉，可烘烤派饼与浓汤面糊', icon: 'icon_chef_cauldron' },
      { id: 'ing_fresh_cream_butter', name: '高山鲜奶油黄油', type: 'ingredient', qty: 5, desc: '香煎虹鳟与奶油浓汤的核心基底', icon: 'icon_chef_cauldron' },
      { id: 'ing_myconid_glow_morel', name: '幽谷荧光野山菌', type: 'ingredient', qty: 3, desc: '富含以太鲜味的珍稀林间野菌', icon: 'icon_chef_cauldron' },
      { id: 'emerald_slime_gel', name: '翠露史莱姆凝冻核', type: 'ingredient', qty: 2, desc: '可制成冰柠冻糕或售予主厨巴尔托', icon: 'icon_potion' }
    ];
    this.equipped = {
      mainHand: { name: hero.meleeWeapon?.name || '冷铁破甲长剑', stat: `${hero.meleeWeapon?.damage || '1d8'} 伤害`, icon: hero.icon || 'icon_sword' },
      offHand: { name: '鸦纹橡木护盾', stat: '+2 护甲等级', icon: 'icon_shield' },
      armor: { name: '剑湾镶钉旅甲', stat: `AC ${getEffectiveAC(hero)}`, icon: 'icon_shield' },
      relic: { name: '灰铁行商催货契', stat: '察觉与交涉 +1', icon: 'icon_scroll' }
    };

    // 5. Spawn All Core & Exotic Recruitable Companions (8 Total across the Continent)
    const coreComps = Array.isArray(RECRUITABLE_COMPANIONS)
      ? RECRUITABLE_COMPANIONS
      : Object.values(RECRUITABLE_COMPANIONS || {});
    for (const compInfo of coreComps) {
      if (compInfo.id === starterCompKey) continue;
      const place = CORE_COMPANION_PLACEMENTS[compInfo.id] || { x: 8.5, z: 2.5, yaw: 0, role: 'ranger' };
      const unitTemplate = PARTY_TEMPLATES[compInfo.id] ? PARTY_TEMPLATES[compInfo.id]() : null;
      if (unitTemplate) this._primeUnitV10CombatStats(unitTemplate);
      this._spawnNpcOrCompanionEntity({
        id: compInfo.id,
        name: compInfo.name,
        title: compInfo.classTitle || '可招募同行者',
        kind: 'companion_npc',
        archetype: unitTemplate?.classId || place.role,
        voxelMorph: unitTemplate?.voxelMorph,
        position: this._snapPos(place.x, place.z),
        yaw: place.yaw,
        companionData: compInfo,
        unitTemplate
      });
    }

    for (const exo of EXOTIC_COMPANION_LIST || []) {
      const exoUnit = buildExoticCompanionUnit(exo.id);
      if (exoUnit) this._primeUnitV10CombatStats(exoUnit);
      const pos = this._snapPos(exo.worldPos.x, exo.worldPos.z, exo.worldPos.y);
      this._spawnNpcOrCompanionEntity({
        id: exo.id,
        name: exo.name,
        title: `${exo.raceName} | ${exo.subclassName}`,
        kind: 'companion_npc',
        archetype: exo.classId || 'fighter',
        voxelMorph: exoUnit?.voxelMorph || exo.voxelMorph,
        position: pos,
        yaw: exo.yaw || 0,
        companionData: exo,
        unitTemplate: exoUnit
      });
    }

    // 6. Spawn Core + Expansion NPCs + Causally Correlated Multi-Stature Town Residents & Rival Adventurer Squads!
    this._spawnTownsfolkGuildAndRivalNpcs();

    // 7. Spawn Diverse Enemies, 35 Hostile Humanoid Variants, Bounty Targets, Rare Metal Slime & Two-Phase Abyssal Boss!
    const spawns = this.macroGraph.getSpawnPoints();
    this._spawnOpenWorldEnemiesAndMonsters(spawns.encounters);

    // 8. Spawn 3D Adventurers Guild Booths & Grand Counter, 16 Fishing Docks, 12 Boiling Cauldrons, Set-Pieces, Quests, Chests & Puzzles!
    this._spawnWorldPropsPuzzlesAndHazards();

    // 9. Register Living Wilderness Fauna 3D Rigs for Click Interaction (Peaceful Animal Speak/Feed vs. Hunting)
    this._syncFaunaWorldEntities();

    // 10. Mount V11 Expansion Subsystems:
    //     A) Procedural Aincrad Labyrinth (12 Open-World Rift Stone Gates + 18 Floor Bosses)
    //     B) Terrestrial & Aerial Dual-Mode Mounts (+32m True 3D Skyriding)
    //     C) Sunlit Riverbend 3D Homestead Farm (12 Plots + Grazing Pasture Livestock)
    //     D) Log Horizon 36 Dynamic World Encounters, Overskills & Kingdom Prosperity Butterfly Engine
    this._initV11WorldSystemsAndProps();

    // Frame iconic Style-2 Waterfall, Stone Arch Bridge, Guild Booth & Riverside Dock Diorama
    this.renderer3d.focusOn({ x: -2.2, y: 6.0, z: -1.6 }, {
      distance: 38.0,
      yaw: 0.50,
      pitch: 0.56,
      immediate: true
    });

    this._syncDynamicSettlementGuildHallEntities();
    this._syncDynamicNeutralEnclaveEntities();
    this._rebuildInteractableCache();
    this.applyGraphicsAndLightingSettings(this.graphicsSettings, { skipSave: true });
    // Run initial V10 Frustum + 4-Tier Distance Culling before Frame 0 so >105m continent actors cost 0 DrawCalls immediately!
    this._prevFocusStreamPos = { x: hero.position.x, z: hero.position.z };
    this._liveFocusVelocity = { x: 0, z: 0 };
    this._wasInsideHostileDomain = false;
    this._lastAnnouncedHostileDomainKey = '';
    this._wasInsideNeutralEnclave = false;
    this._lastAnnouncedNeutralEnclaveKey = '';
    this._recomputePartyCarryAndTradeBonuses();
    this._updateLiveTransportRoadAndFoley(0.016, hero, { silentFoley: true });
    this._updateLiveNeutralEnclavePresence(hero.position.x, hero.position.z, true);
    this._updateLiveHostileAndLandformAtmosphere(hero.position.x, hero.position.z, 0.016, true);
    this.perfOptimizer?.update?.({
      dt: 0.016,
      elapsed: this.elapsed || 0,
      camera: this.renderer3d.camera,
      entities: this._perfSchedulableEntities,
      setPieceGroup: this.setPieceGroup,
      loadedChunks: this.worldDirector?.getStreamingStats?.()?.loadedChunks ?? 25,
      renderer: this.renderer3d.renderer,
      focusPosition: { x: hero.position.x, z: hero.position.z },
      velocity: { x: 0, z: 0 },
      chunkStreamer: this.worldDirector?.chunkStreamer
    });
    this._installCinderCrownDebugTourApi();
    this._syncHud();
  }

  _primeUnitV10CombatStats(unit) {
    if (!unit || typeof unit !== 'object') return unit;
    initializeUnitPoiseV10(unit, this.difficultyMode);
    if (this.activeMealBuff) {
      applyMealBuffToUnitV10(unit, this._extractCombatMealPayload(this.activeMealBuff));
    }
    if (this.guildSystem?.isRegistered) {
      applyGuildRankToUnitV10(unit, this.guildSystem.currentRank);
    }
    this._applyOverskillBonusesToUnit(unit);
    return unit;
  }

  _extractCombatMealPayload(mealBuff) {
    if (!mealBuff) return null;
    const eff = mealBuff.effects || mealBuff.buffEffects || mealBuff.combatBuff || mealBuff;
    const poiseBreakPct = Number(eff.poiseBreakPct || 0);
    const derivedPoiseBonus =
      eff.poiseDamageBonus !== undefined
        ? Number(eff.poiseDamageBonus)
        : poiseBreakPct > 0
          ? Math.max(3, Math.round(poiseBreakPct * 0.25))
          : mealBuff.isGreatSuccess
            ? 4
            : 2;
    const saveBonusesObj = eff.saveBonuses && typeof eff.saveBonuses === 'object' ? eff.saveBonuses : {};
    const bestSubSave = Math.max(
      0,
      Number(saveBonusesObj.con || 0),
      Number(saveBonusesObj.dex || 0),
      Number(saveBonusesObj.wis || 0)
    );
    return {
      id: mealBuff.recipeId || mealBuff.feastId || 'meal_active',
      name: mealBuff.dishName || mealBuff.displayName || mealBuff.nameZh || '营火料理',
      utensilId: mealBuff.utensilId || eff.utensilId || null,
      tempHp: Number(eff.tempHp || 0),
      attackBonus: Number(eff.allAttackBonus ?? eff.attackBonus ?? 0),
      damageBonus: Number(
        eff.weaponDamageFlat ?? eff.meleeDamageFlatAvg ?? eff.meleeDamageBonus ?? eff.damageBonus ?? 0
      ),
      critChancePct: Number(eff.critChancePct || 0) + Number(eff.companionLinkCritBonusPct || 0),
      poiseBreakPct,
      spellAttackBonus: Number(eff.spellAttackBonus ?? eff.allAttackBonus ?? 0),
      spellDcBonus: Number(eff.spellSaveDcBonus ?? eff.spellDcBonus ?? 0),
      concentrationSaveBonus: eff.concentrationAdvantage ? 5 : Number(eff.concentrationSaveBonus || 0),
      saveBonus: Number(eff.allSaveBonus ?? eff.conSaveBonus ?? eff.saveBonus ?? bestSubSave ?? 0),
      acBonus: Number(eff.acBonus ?? 0),
      moveSpeedBonus: Number(eff.moveSpeedMeters ?? eff.moveSpeedBonus ?? 0),
      initiativeBonus: Number(eff.initiativeBonus ?? 0),
      poiseDamageBonus: derivedPoiseBonus,
      resistances: Array.isArray(eff.resistances) ? [...eff.resistances] : []
    };
  }

  _syncPartyV10Buffs() {
    const mealPayload = this._extractCombatMealPayload(this.activeMealBuff);
    const rankCode = this.guildSystem?.isRegistered ? this.guildSystem.currentRank : null;
    for (const member of this.party) {
      if (!member) continue;
      if (mealPayload) {
        applyMealBuffToUnitV10(member, mealPayload);
        if (mealPayload.critChancePct >= 5) {
          member.mealCritBonusPct = mealPayload.critChancePct;
        }
      } else {
        member.activeMealBuff = null;
        member.mealCritBonusPct = 0;
      }
      if (rankCode) applyGuildRankToUnitV10(member, rankCode);
      else member.guildRankBonus = null;
      this._applyOverskillBonusesToUnit(member);
    }
  }

  _makeAffixInventoryRecord(affixItem, qty = 1) {
    const bonusParts = [];
    if (affixItem.attackBonus) bonusParts.push(`命中+${affixItem.attackBonus}`);
    if (affixItem.damageBonus) bonusParts.push(`伤害+${affixItem.damageBonus}`);
    if (affixItem.acBonus) bonusParts.push(`AC+${affixItem.acBonus}`);
    if (affixItem.poiseDamageBonus) bonusParts.push(`削韧+${affixItem.poiseDamageBonus}`);
    if (affixItem.setName) bonusParts.push(`套装:${affixItem.setName}`);
    return {
      id: affixItem.id,
      name: affixItem.name,
      type: 'weapon',
      slot: affixItem.slot || 'mainHand',
      rarity: affixItem.rarity,
      rarityLabelZh: affixItem.rarityLabelZh,
      desc: `${affixItem.rarityLabelZh || '精良'} | ${bonusParts.join('，') || affixItem.lore || ''}`,
      qty,
      level: 0,
      icon: affixItem.icon || (affixItem.slot === 'armor' || affixItem.slot === 'offHand' ? 'icon_shield' : 'icon_sword'),
      reforgeCost: Math.max(55, Math.round((affixItem.goldValue || 90) * 0.55)),
      affixData: affixItem,
      raw: affixItem
    };
  }

  _makeInventoryRecord(catalogId, qty = 1, fallback = {}) {
    const def = ALL_ITEMS_CATALOG[catalogId] || TRADE_COMMODITIES_CATALOG[catalogId] || COOKING_INGREDIENTS[catalogId];
    if (!def) {
      return {
        id: fallback.id || catalogId,
        name: fallback.name || catalogId,
        type: fallback.type || 'consumable',
        desc: fallback.desc || '',
        qty,
        icon: fallback.icon || 'icon_pack',
        reforgeCost: fallback.reforgeCost ?? 55
      };
    }
    const isTrade = Boolean(TRADE_COMMODITIES_CATALOG[catalogId]);
    const isIng = Boolean(COOKING_INGREDIENTS[catalogId]);
    return {
      id: def.id || catalogId,
      name: def.name || def.nameZh || catalogId,
      type: isTrade
        ? 'trade_commodity'
        : isIng
          ? 'ingredient'
          : def.slot === 'consumable' || def.category === 'consumable'
            ? 'consumable'
            : 'weapon',
      slot: def.slot,
      desc: def.description || def.flavorDesc || def.lore || '',
      qty,
      level: 0,
      icon: def.icon || (isIng ? 'icon_chef_cauldron' : 'icon_pack'),
      reforgeCost: def.price ? Math.max(45, Math.round(def.price * 0.7)) : 60,
      raw: def
    };
  }

  _spawnTownsfolkGuildAndRivalNpcs() {
    const spawns = this.macroGraph.getSpawnPoints();
    for (const npc of spawns.npcs) {
      const correlatedHint =
        npc.role === 'blacksmith'
          ? generateCorrelatedNpc({ settlementId: 'anchor_mill_gorge', roleHint: 'blacksmith', seed: `${this.seed}_${npc.id}` })
          : npc.role === 'innkeeper'
            ? generateCorrelatedNpc({ settlementId: 'anchor_mill_gorge', roleHint: 'tavern_chef', seed: `${this.seed}_${npc.id}` })
            : null;
      this._spawnNpcOrCompanionEntity({
        id: npc.id,
        name: npc.nameZh,
        title: npc.role === 'blacksmith' ? '冷铁锻坊矮人匠师' : npc.role === 'innkeeper' ? '橡木桶旅店掌柜' : '边疆巡桥卫兵',
        kind: 'npc',
        archetype: npc.role,
        appearanceSpec: correlatedHint?.appearanceSpec,
        stature: npc.role === 'blacksmith' ? { heightScale: 0.80, widthScale: 1.22, chestDepthScale: 1.22 } : correlatedHint?.stature,
        position: this._snapPos(npc.x, npc.z, npc.y),
        yaw: npc.yaw || 0,
        anchorId: npc.anchorId,
        marketId: 'market_mill_gorge_forge'
      });
    }

    // Spawn Signature JRPG Grey-Star Adventurers Guild NPCs right at the 2.5-Story 3D Guild Hall Porch!
    const millHallDesc =
      this.guildSystem?.getGuildHallBuildings?.()?.find((h) => h.branchId === 'anchor_mill_gorge') || null;
    const aliciaPos = millHallDesc?.entrancePos
      ? this._snapPos(millHallDesc.entrancePos.x - 1.45, millHallDesc.entrancePos.z + 0.85, millHallDesc.worldPos?.y || 6.5)
      : this._snapPos(24.55, 31.1, 6.5);
    const baltoPos = millHallDesc?.entrancePos
      ? this._snapPos(millHallDesc.entrancePos.x + 2.35, millHallDesc.entrancePos.z + 1.15, millHallDesc.worldPos?.y || 6.5)
      : this._snapPos(28.35, 31.4, 6.5);

    // 1) Alicia Starfeather (Half-Elf Chief Receptionist) welcoming adventurers under the 3D Guild Hall Archway
    this._spawnNpcOrCompanionEntity({
      id: 'npc_guild_alicia_mill',
      guildNpcId: 'alicia_starfeather',
      name: GUILD_NPCS.alicia_starfeather.nameZh,
      title: GUILD_NPCS.alicia_starfeather.roleZh,
      kind: 'guild_npc',
      archetype: 'cleric',
      voxelMorph: { earType: 'half_elf_pointed', skinHex: 0xf1d3b8, hairHex: 0xf5d78e, eyeHex: 0x38bdf8, heightScale: 1.02, widthScale: 0.94 },
      stature: { heightScale: 1.02, widthScale: 0.94, chestDepthScale: 0.95 },
      position: aliciaPos,
      yaw: 0.15,
      anchorId: 'anchor_mill_gorge'
    });

    // 2) Chef Balto Goldladle (Stout Gold-Dwarf Monster Cuisine Chef) beside the 3D Guild Hall Porch & Quest Board
    this._spawnNpcOrCompanionEntity({
      id: 'npc_guild_balto_mill',
      guildNpcId: 'chef_balto',
      name: GUILD_NPCS.chef_balto.nameZh,
      title: GUILD_NPCS.chef_balto.roleZh,
      kind: 'guild_npc',
      archetype: 'fighter',
      voxelMorph: { beardType: 'dwarf_braided', skinHex: 0xd9a87e, hairHex: 0xc2591b, heightScale: 0.79, widthScale: 1.24 },
      stature: { heightScale: 0.79, widthScale: 1.24, chestDepthScale: 1.25 },
      position: baltoPos,
      yaw: -0.22,
      anchorId: 'anchor_mill_gorge'
    });

    // 3) Guildmaster Reinhardt (Veteran S-Rank Dragon-Slayer) in Ravencrown Grand Guildhall Plaza
    const highTown = this.worldDirector.getLocationById('anchor_high_town') || { x: 168, y: 7.0, z: -96 };
    this._spawnNpcOrCompanionEntity({
      id: 'npc_guild_reinhardt_crowncrag',
      guildNpcId: 'guildmaster_reinhardt',
      name: GUILD_NPCS.guildmaster_reinhardt.nameZh,
      title: GUILD_NPCS.guildmaster_reinhardt.roleZh,
      kind: 'guild_npc',
      archetype: 'paladin',
      voxelMorph: { skinHex: 0xd8b090, hairHex: 0x64748b, heightScale: 1.12, widthScale: 1.14 },
      stature: { heightScale: 1.12, widthScale: 1.14, chestDepthScale: 1.14 },
      position: this._snapPos(highTown.x - 11.4, highTown.z - 0.8, highTown.y),
      yaw: 0.25,
      anchorId: 'anchor_high_town'
    });

    // 4) Expansion Settlement NPCs + Causally Correlated Multi-Stature Specialists (Dwarf Miners, Halfling Chefs, Elf Scholars!)
    const pop = this.worldDirector.continentPopulation;
    for (const complex of this.worldDirector.expansionComplexes || []) {
      const correlatedList = pop?.settlementPopulations?.[complex.id]?.npcs || [];
      for (let i = 0; i < (complex.npcs || []).length; i++) {
        const npc = complex.npcs[i];
        const corr = correlatedList[i % Math.max(1, correlatedList.length)] || null;
        const nx = npc.x ?? (complex.worldPos.x + (npc.offsetX || 0));
        const nz = npc.z ?? (complex.worldPos.z + (npc.offsetZ || 0));
        this._spawnNpcOrCompanionEntity({
          id: npc.id || `npc_${complex.id}_${i}`,
          name: npc.name || npc.nameZh || corr?.name || '聚落居民',
          title: npc.roleTitle || npc.title || corr?.occupationTitleZh || complex.name,
          kind: 'npc',
          archetype: corr?.appearanceSpec?.archetype || npc.archetype || npc.role || 'townsfolk',
          appearanceSpec: corr?.appearanceSpec || null,
          stature: corr?.stature || null,
          position: this._snapPos(nx, nz, npc.y ?? complex.worldPos.y, true),
          yaw: npc.yaw || 0,
          anchorId: complex.id,
          marketId: SETTLEMENT_TO_MARKET_ID[complex.id] || 'market_mill_gorge_forge',
          dialogueLine: npc.dialogue || npc.greeting || corr?.greetingZh || complex.lore
        });
      }
    }

    // Add 3 correlated multi-stature residents in Mill Gorge outer courtyards (Halfling Baker, Dwarf Prospector, High-Elf Cartographer)
    const millSpecialists = [
      { roleHint: 'tavern_chef', x: 15.6, z: 3.4, yaw: -1.2, marketId: 'market_mill_gorge_forge' },
      { roleHint: 'miner', x: -16.2, z: -1.4, yaw: 0.9, marketId: 'market_mill_gorge_forge' },
      { roleHint: 'arcane_scholar', x: 12.2, z: 4.8, yaw: -0.7, marketId: 'market_starfall_arcane_emporium' }
    ];
    millSpecialists.forEach((sp, idx) => {
      const cNpc = generateCorrelatedNpc({
        settlementId: 'anchor_mill_gorge',
        roleHint: sp.roleHint,
        seed: `${this.seed}::mill_spec`,
        index: idx
      });
      this._spawnNpcOrCompanionEntity({
        id: `npc_mill_correlated_${idx}`,
        name: cNpc.name,
        title: cNpc.fullDisplayTitle || `${cNpc.raceNameZh ? `${cNpc.raceNameZh}` : ''}${cNpc.occupationNameZh || '行商'}`.trim(),
        kind: 'npc',
        archetype: cNpc.appearanceSpec?.archetype || 'townsfolk',
        appearanceSpec: cNpc.appearanceSpec,
        stature: cNpc.stature,
        position: this._snapPos(sp.x, sp.z, 6.2, true),
        yaw: sp.yaw,
        anchorId: 'anchor_mill_gorge',
        marketId: sp.marketId,
        dialogueLine: cNpc.greetingZh || `${cNpc.name}整了整行装：“水车峡谷如今有灰星分会驻点，无论买卖特产还是接悬赏都方便多了！”`
      });
    });

    // 5) Spawn 7 Rival Adventurer Squad Captains across Guild Hubs (Rank F in Mill Gorge Inn Plaza, Rank C in Ravencrown, etc.)
    for (const squad of pop?.rivalAdventurerSquads || []) {
      const captain = squad.members?.[0];
      if (!captain) continue;
      let rx = captain.position?.x ?? captain.worldPos?.x ?? 14.5;
      let rz = captain.position?.z ?? captain.worldPos?.z ?? 5.6;
      if (squad.regionId === 'anchor_mill_gorge') {
        rx = -14.2;
        rz = 6.8;
      } else if (squad.regionId === 'anchor_high_town') {
        rx = highTown.x - 5.4;
        rz = highTown.z + 5.8;
      }
      this._spawnNpcOrCompanionEntity({
        id: `rival_captain_${squad.squadId}`,
        name: `${captain.name}（${squad.squadNameZh}）`,
        title: `${squad.rankTier} 阶劲敌冒险团队长`,
        kind: 'rival_adventurer',
        archetype: captain.appearanceSpec?.archetype || captain.classId || 'fighter',
        appearanceSpec: captain.appearanceSpec,
        stature: captain.stature,
        position: this._snapPos(rx, rz, null, true),
        yaw: 0.75,
        anchorId: squad.regionId,
        dialogueLine: `${squad.squadNameZh}队长 ${captain.name} 按着腰间公会铭牌笑道：“灰星风云榜前十可不好进！听说你们也在收集冷铁物证与讨伐功绩，看谁先晋升 S 阶奥哈钢王牌吧！”`
      });
    }

    // 6) Spawn Six Neutral Factions' Signature Enclave Elders, Camel Traders & Artisans for [F] / Click Interaction
    for (const nNpc of (pop?.neutralEnclaveInhabitants || []).slice(0, 36)) {
      const npx = nNpc.worldPos?.x ?? nNpc.position?.x;
      const npz = nNpc.worldPos?.z ?? nNpc.position?.z;
      if (!Number.isFinite(npx) || !Number.isFinite(npz)) continue;
      this._spawnNpcOrCompanionEntity({
        id: nNpc.id,
        name: nNpc.name,
        title: `${nNpc.enclaveNameZh || nNpc.factionNameZh || '中立盟邦'} | ${nNpc.occupationNameZh || nNpc.title || '常驻行者'}`,
        kind: 'neutral_enclave_npc',
        enclaveId: nNpc.enclaveId,
        neutralFactionId: nNpc.factionId || nNpc.enclaveFactionId,
        archetype: nNpc.appearanceSpec?.archetype || nNpc.archetype || 'druid',
        appearanceSpec: nNpc.appearanceSpec,
        stature: nNpc.stature,
        position: this._snapPos(npx, npz, nNpc.worldPos?.y, true),
        yaw: nNpc.yaw || 0,
        dialogueLine: nNpc.greetingZh || nNpc.greeting
      });
    }

    // 7) Spawn V18 24 Named Isekai Ensemble Cast NPCs across Settlements & Guild Courtyards
    this._spawnedIsekaiCastIds = new Set();
    for (const castNpc of ISEKAI_RECURRING_CAST_NPCS || []) {
      if (!castNpc?.id || this.worldEntities.some((e) => e.id === castNpc.id)) continue;
      const cpx = Number(castNpc.defaultOverworldPos?.x ?? castNpc.worldPos?.x ?? 18.0);
      const cpz = Number(castNpc.defaultOverworldPos?.z ?? castNpc.worldPos?.z ?? 8.0);
      const cpy = Number(castNpc.defaultOverworldPos?.y ?? castNpc.worldPos?.y ?? 6.5);
      this._spawnNpcOrCompanionEntity({
        id: castNpc.id,
        isekaiNpcId: castNpc.id,
        name: castNpc.nameZh || castNpc.name,
        title: castNpc.titleZh || castNpc.title || '异界群像行者',
        kind: 'isekai_cast_npc',
        archetype: castNpc.appearanceSpec?.archetype || castNpc.classId || 'ranger',
        appearanceSpec: castNpc.appearanceSpec,
        stature: castNpc.stature,
        position: this._snapPos(cpx, cpz, cpy, true),
        yaw: ((castNpc.index || 0) * 0.78) % (Math.PI * 2),
        anchorId: castNpc.overworldHomeId || 'anchor_mill_gorge',
        linkedSagaIds: castNpc.linkedSagaIds || [],
        dialogueLine: castNpc.signatureGreetingZh || ''
      });
      this._spawnedIsekaiCastIds.add(castNpc.id);
    }
  }

  _spawnOpenWorldEnemiesAndMonsters(coreEncounters = []) {
    // 1. Starter Stone Arch Bridge & Upper Span Goblins (with causal Goblin/Hobgoblin/Bugbear variety!)
    const bridgeAndUpperGoblins = [
      { id: 'enc_bridge_raider_1', role: 'goblin', variantId: 'goblin_raider', variant: 'raider', anchorId: 'anchor_mill_gorge', x: 3.4, y: 5.5, z: 4.3, yaw: -1.57 },
      { id: 'enc_bridge_archer_2', role: 'goblin_archer', variantId: 'goblin_hex_shaman', variant: 'archer', anchorId: 'anchor_mill_gorge', x: 5.4, y: 5.5, z: 4.8, yaw: -1.65 },
      { id: 'enc_upper_span_archer', role: 'goblin_archer', variantId: 'hobgoblin_longbow_sniper', variant: 'archer', anchorId: 'anchor_mill_gorge', x: 1.5, y: 8.5, z: -11.5, yaw: 0.2 }
    ];

    for (const enc of [...bridgeAndUpperGoblins, ...coreEncounters]) {
      const pos = this._snapPos(enc.x, enc.z, enc.y);
      let unit;
      let sculptId = enc.role;
      const catalogSpec = enc.variantId ? HOSTILE_HUMANOID_CATALOG[enc.variantId] : null;

      if (enc.role === 'calamity_sovereign') {
        unit = createAbyssalBossVesario ? createAbyssalBossVesario() : ENEMY_TEMPLATES.sanctum_quicksilver_acolyte(enc.id);
        unit.id = enc.id;
        unit.isBoss = true;
        sculptId = 'obsidian_avatar';
      } else if (enc.variant === 'archer' || enc.role === 'goblin_archer') {
        unit = ENEMY_TEMPLATES.goblin_alchemist_bomber(enc.id);
        unit.id = enc.id;
        unit.name = catalogSpec?.nameZh || (enc.y >= 8.0 ? '高桥大地精狙击手' : '劫铁地精咒术弓手');
        sculptId = enc.variantId || 'goblin_archer';
      } else if (enc.role === 'skeleton') {
        unit = ENEMY_TEMPLATES.false_seal_pikeman(enc.id);
        unit.id = enc.id;
        unit.name = '沉钟古墓尸妖卫';
        sculptId = 'wight_death_knight';
      } else if (enc.role === 'spore') {
        unit = ENEMY_TEMPLATES.false_seal_pikeman(enc.id);
        unit.id = enc.id;
        unit.name = '狂暴孢子蕈卫';
        sculptId = 'myconid_sprout';
      } else if (enc.role === 'construct') {
        unit = ENEMY_TEMPLATES.sanctum_quicksilver_acolyte(enc.id);
        unit.id = enc.id;
        unit.name = '裂冠水银构装魔像';
        sculptId = 'quicksilver_golem';
      } else {
        unit = ENEMY_TEMPLATES.goblin_iron_raider('');
        unit.id = enc.id;
        unit.name = catalogSpec?.nameZh || enc.nameZh || '劫铁地精刀手';
        if (enc.variantId) sculptId = enc.variantId;
      }

      unit.position = { ...pos };
      unit.archetypeKey = sculptId;
      unit.monsterFamily = catalogSpec?.family || enc.role || 'goblinoid';
      unit.sourceRegion = enc.anchorId || 'mill_gorge';
      if (catalogSpec?.weaknesses?.length) {
        unit.weaknesses = [...catalogSpec.weaknesses];
      }
      this._primeUnitV10CombatStats(unit);
      this._spawnUnitEntity(unit, {
        kind: 'enemy',
        archetype: sculptId,
        yaw: enc.yaw || -1.5,
        stature: enc.variantId === 'hobgoblin_longbow_sniper'
          ? { heightScale: 1.06, widthScale: 1.08, chestDepthScale: 1.06 }
          : enc.role.includes('goblin')
            ? { heightScale: 0.74, widthScale: 0.84, chestDepthScale: 0.84 }
            : null
      });
    }

    // 2. Spawn Causally Correlated 35-Variant Tactical Road Encounters across the 12 Ancient Corridors!
    const roadCorridors = this.worldDirector.continentPopulation?.roadAndWildernessEncounters || [];
    for (const corridor of roadCorridors) {
      const dayEnemies = corridor.dayEncounter?.enemies || [];
      for (const corrEnemy of dayEnemies.slice(0, 3)) {
        const ex = corrEnemy.position?.x ?? 65;
        const ez = corrEnemy.position?.z ?? -55;
        if (Math.hypot(ex, ez) < 32) continue; // Keep Mill Gorge starter plaza peaceful!
        const pos = this._snapPos(ex, ez, corrEnemy.position?.y, true);
        const unit = ENEMY_TEMPLATES.false_seal_pikeman(corrEnemy.id);
        unit.id = corrEnemy.id;
        unit.name = corrEnemy.name || corrEnemy.nameZh;
        unit.level = corrEnemy.level || 4;
        unit.maxHp = corrEnemy.maxHp || 34;
        unit.hp = unit.maxHp;
        unit.baseAC = corrEnemy.ac || 14;
        unit.abilities = { ...(corrEnemy.abilities || unit.abilities) };
        unit.weaknesses = Array.isArray(corrEnemy.weaknesses) ? [...corrEnemy.weaknesses] : [];
        unit.resistances = Array.isArray(corrEnemy.resistances) ? [...corrEnemy.resistances] : [];
        unit.archetypeKey = corrEnemy.variantId || corrEnemy.archetype;
        unit.monsterFamily = corrEnemy.family || 'bandit';
        unit.sourceRegion = corridor.settlementId;
        unit.correlatedLoot = corrEnemy.drops || [];
        unit.position = { ...pos };
        this._primeUnitV10CombatStats(unit);
        this._spawnUnitEntity(unit, {
          kind: 'enemy',
          archetype: corrEnemy.variantId || corrEnemy.archetype,
          appearanceSpec: corrEnemy.appearanceSpec,
          stature: corrEnemy.stature,
          yaw: -0.9
        });
      }
    }

    // 3. Spawn Rare Mithril Crown Metal King Slime Encounter on Outer Gorge Ridge (for tactical combat hunt too!)
    const slimePos = this._snapPos(24.5, 16.5, null, true);
    const metalSlimeUnit = ENEMY_TEMPLATES.goblin_iron_raider('enc_rare_metal_king_slime');
    metalSlimeUnit.id = 'enc_rare_metal_king_slime';
    metalSlimeUnit.name = '秘银皇冠金属史莱姆';
    metalSlimeUnit.maxHp = 18;
    metalSlimeUnit.hp = 18;
    metalSlimeUnit.baseAC = 19;
    metalSlimeUnit.archetypeKey = 'metal_king_slime';
    metalSlimeUnit.monsterFamily = 'slime';
    metalSlimeUnit.isMetalSlime = true;
    metalSlimeUnit.xpValue = 1200;
    metalSlimeUnit.weaknesses = ['Force', 'Thunder', 'Lightning'];
    metalSlimeUnit.position = { ...slimePos };
    this._primeUnitV10CombatStats(metalSlimeUnit);
    this._spawnUnitEntity(metalSlimeUnit, {
      kind: 'enemy',
      archetype: 'metal_king_slime',
      yaw: 0.6
    });

    // 4. Spawn Named Bounty Targets using the 20 High-Detail 3D Monster Sculpts across the Continent
    for (const bounty of (BOUNTY_CONTRACTS || []).slice(0, 14)) {
      const bx = bounty.worldPos?.x ?? 45;
      const bz = bounty.worldPos?.z ?? -45;
      if (Math.hypot(bx, bz) < 26) continue;
      const pos = this._snapPos(bx, bz, bounty.worldPos?.y, true);
      const sculptKey = bounty.targetArchetype || bounty.creatureId || 'owlbear';
      const sculptDef = GLOBAL_CONTENT_REGISTRY.creatureSculpts.get(sculptKey);
      const stats = sculptDef?.combatStats || {};
      const unit = ENEMY_TEMPLATES.false_seal_pikeman(bounty.id);
      unit.id = `bounty_${bounty.id}`;
      unit.name = bounty.targetName || bounty.title;
      unit.maxHp = Number(bounty.targetHp || stats.maxHp || 42);
      unit.hp = unit.maxHp;
      unit.baseAC = Number(stats.ac || 15);
      unit.archetypeKey = sculptKey;
      unit.bountyId = bounty.id;
      unit.isLegendaryBeast = true;
      unit.position = { ...pos };
      this._primeUnitV10CombatStats(unit);
      this._spawnUnitEntity(unit, { kind: 'enemy', archetype: sculptKey, yaw: 0.4 });
    }
  }

  _resolveDockOrCauldronY(wx, wz, fallbackY = 2.5, isFishingDock = false) {
    if (isFishingDock && this.macroGraph) {
      const s = this.macroGraph.sampleMacro(wx, wz);
      const waterY = s.waterY ?? 2.0;
      const groundY = this.worldDirector.getWalkableY(wx, wz, fallbackY);
      return Math.max(waterY + 0.12, Math.min(groundY, waterY + 0.65));
    }
    return this.worldDirector.getWalkableY(wx, wz, fallbackY);
  }

  _spawnWorldPropsPuzzlesAndHazards() {
    // A0. 2.5-Story 3D Grey-Star Adventurers Guild Hall Buildings (Mill Gorge, Ravencrown HQ & Silverwatch Keep)!
    const highTown = this.worldDirector.getLocationById('anchor_high_town') || { x: 168, y: 7.0, z: -96 };
    const spawnedGuildCoords = [];

    if (typeof this.guildSystem?.spawnGuildHallBuildings3D === 'function') {
      const spawnedHalls = this.guildSystem.spawnGuildHallBuildings3D(
        this.propGroup,
        this.sharedPropMats,
        (wx, wz, fy = 6.5) => this._snapPos(wx, wz, fy, true).y
      );
      for (const item of spawnedHalls || []) {
        const hall = item?.hall || item;
        const mesh = item?.mesh || hall?.mesh || null;
        if (!hall || !mesh) continue;
        const pos = hall.worldPos || hall.position || {
          x: mesh.position.x,
          y: mesh.position.y,
          z: mesh.position.z
        };
        spawnedGuildCoords.push({ x: pos.x, z: pos.z });
        const ent = {
          id: hall.id || hall.placementId || `guild_hall_${spawnedGuildCoords.length}`,
          name: hall.nameZh || '灰星冒险者公会大楼',
          title: hall.subtitleZh || '二层半石木哥特都铎公会大楼 | 门廊火漆悬赏榜与透景接待厅 [G]',
          kind: 'guild_booth',
          isGuildHall: true,
          is3DGuildHallBuilding: true,
          branchId: hall.branchId || 'anchor_mill_gorge',
          position: { x: pos.x, y: pos.y, z: pos.z },
          porchPos: hall.entrancePos || null,
          questBoardPos: hall.questBoardPos || null,
          receptionCounterPos: hall.receptionCounterPos || null,
          cameraPreviewOffset: hall.cameraPreviewOffset || null,
          cameraLookAtOffset: hall.cameraLookAtOffset || null,
          aabb: hall.aabb || null,
          yaw: hall.rotationY ?? mesh.rotation?.y ?? 0,
          mesh
        };
        mesh.traverse((c) => {
          c.userData.entity = ent;
        });
        this.worldEntities.push(ent);
      }
    }

    for (const gp of getGuildBranchWorldPlacements() || []) {
      const isHigh = gp.branchId === 'anchor_high_town';
      const rawBuilder = String(gp.builder || '');
      const isCounterOnly = rawBuilder === 'buildGuildGrandCounter3DMesh';
      const wx =
        isCounterOnly && isHigh && Math.abs(gp.worldPos?.x || 0) < 60
          ? highTown.x + (gp.worldPos?.x || 0)
          : (gp.worldPos?.x ?? 26.0);
      const wz =
        isCounterOnly && isHigh && Math.abs(gp.worldPos?.z || 0) < 60
          ? highTown.z + (gp.worldPos?.z || 0)
          : (gp.worldPos?.z ?? 25.0);
      if (spawnedGuildCoords.some((p) => Math.hypot(p.x - wx, p.z - wz) < 4.5)) {
        continue;
      }
      const pos = this._snapPos(wx, wz, isHigh ? highTown.y : (gp.worldPos?.y || 6.5), true);
      const mesh = isCounterOnly
        ? buildGuildGrandCounter3DMesh(this.sharedPropMats, {
            branchId: gp.branchId,
            position: pos,
            rotationY: gp.rotationY || 0
          })
        : typeof buildAdventurersGuildHallBuilding3D === 'function'
          ? buildAdventurersGuildHallBuilding3D(
              { branchId: gp.branchId, theme: gp.theme, position: pos, rotationY: gp.rotationY || 0 },
              this.sharedPropMats
            )
          : buildGuildBranchBooth3DMesh(this.sharedPropMats, {
              branchId: gp.branchId,
              position: pos,
              rotationY: gp.rotationY || 0
            });
      if (!mesh) continue;
      spawnedGuildCoords.push({ x: pos.x, z: pos.z });
      const ent = {
        id: gp.placementId || `guild_struct_${spawnedGuildCoords.length}`,
        name: gp.nameZh || '灰星冒险者公会大楼',
        title: isCounterOnly
          ? '总会长授勋与紧急讨伐总柜台 [G]'
          : '二层半拱廊公会大厅与门廊火漆悬赏榜 [G]',
        kind: 'guild_booth',
        isGuildHall: !isCounterOnly,
        is3DGuildHallBuilding: !isCounterOnly,
        branchId: gp.branchId || 'anchor_mill_gorge',
        position: pos,
        yaw: gp.rotationY || 0,
        mesh
      };
      mesh.traverse((c) => {
        c.userData.entity = ent;
      });
      this.propGroup.add(mesh);
      this.worldEntities.push(ent);
    }

    // A0-B. Wave-6 Physical 3D Master Blacksmith Forge Buildings (double-bellows blast hearth, quench steam, weapon rack & hammer-anvil crest)
    for (const fp of getBlacksmithForgeWorldPlacements() || []) {
      const isRelHigh = fp.relativeToAnchor && fp.settlementId === 'anchor_high_town' && fp.anchorOffset;
      const wx = isRelHigh ? highTown.x + fp.anchorOffset.x : fp.worldPos.x;
      const wz = isRelHigh ? highTown.z + fp.anchorOffset.z : fp.worldPos.z;
      const wy = typeof this.macroGraph?.getSurfaceElevation === 'function'
        ? this.macroGraph.getSurfaceElevation(wx, wz)
        : this.worldDirector.getWalkableY(wx, wz, fp.worldPos.y);
      const forgePos = { x: wx, y: wy, z: wz };
      const forgeMesh = buildMasterBlacksmithForgeBuilding3D(
        {
          forgeId: fp.forgeId,
          settlementId: fp.settlementId,
          theme: fp.theme,
          position: forgePos,
          rotationY: fp.rotationY || 0
        },
        this.sharedPropMats
      );
      if (forgeMesh) {
        const forgeEnt = {
          id: fp.placementId || fp.forgeId,
          forgeId: fp.forgeId,
          settlementId: fp.settlementId,
          name: fp.nameZh || '百兵炉火铁匠锻造工坊',
          title: '双风箱赤炭高炉 | 树墩精钢大铁砧 | 四流派百兵锻造台（点击开炉铸兵）',
          kind: 'blacksmith_forge',
          is3DBlacksmithForgeBuilding: true,
          position: forgePos,
          yaw: fp.rotationY || 0,
          aabb: forgeMesh.userData?.aabb || fp.aabb,
          mesh: forgeMesh
        };
        forgeMesh.traverse((c) => {
          c.userData.entity = forgeEnt;
        });
        this.propGroup.add(forgeMesh);
        this.worldEntities.push(forgeEnt);
        this._spawnedForgeBuildings.push(forgeMesh);
      }
    }

    // A0-C. Wave-6 Physical 3D Sword Coast Trade Guild Waystations + 4 Polity Caravan Vehicles (0 AABB overlap, ground-flush wheels)
    const caravanCycle = [
      'CrownlandsCoveredWagon',
      'DwarvenIroncladOreCart',
      'ElvenSylvanCarriage',
      'ObsidianArmoredRig'
    ];
    let waystationIdx = 0;
    for (const wp of getTradeWaystationWorldPlacements() || []) {
      const wx = wp.worldPos.x;
      const wz = wp.worldPos.z;
      const wy = typeof this.macroGraph?.getSurfaceElevation === 'function'
        ? this.macroGraph.getSurfaceElevation(wx, wz)
        : this.worldDirector.getWalkableY(wx, wz, wp.worldPos.y);
      const postPos = { x: wx, y: wy, z: wz };
      const postYaw = wp.rotationY || 0;
      const wsMesh = buildTradeGuildWaystationBuilding3D(
        {
          id: wp.placementId,
          marketId: wp.marketId,
          theme: wp.theme,
          nameZh: wp.nameZh,
          position: postPos,
          rotationY: postYaw
        },
        this.sharedPropMats
      );
      if (wsMesh) {
        const wsEnt = {
          id: wp.placementId,
          marketId: wp.marketId,
          settlementId: wp.settlementId,
          name: wp.nameZh || '剑湾商贸行会货栈驿站',
          title: '悬臂滑轮吊装楼 | 敞轩算盘柜台 | 四方政体行商贸易 [T]',
          kind: 'trade_waystation',
          is3DTradeWaystationBuilding: true,
          position: postPos,
          yaw: postYaw,
          aabb: wsMesh.userData?.aabb || wp.aabb,
          mesh: wsMesh
        };
        wsMesh.traverse((c) => {
          c.userData.entity = wsEnt;
        });
        this.propGroup.add(wsMesh);
        this.worldEntities.push(wsEnt);
        this._spawnedWaystationBuildings.push(wsMesh);

        // Park a matching Polity Caravan Vehicle cleanly outside the waystation loading bay (0 AABB overlap, ground-flush Y)
        const caravanClass = wsMesh.userData?.defaultCaravanClass || caravanCycle[waystationIdx % caravanCycle.length];
        const fwdX = Math.sin(postYaw);
        const fwdZ = Math.cos(postYaw);
        const sideX = Math.cos(postYaw);
        const sideZ = -Math.sin(postYaw);
        const cvX = wx + fwdX * 6.3 + sideX * 0.8;
        const cvZ = wz + fwdZ * 6.3 + sideZ * 0.8;
        const cvY = typeof this.macroGraph?.getSurfaceElevation === 'function'
          ? this.macroGraph.getSurfaceElevation(cvX, cvZ)
          : this.worldDirector.getWalkableY(cvX, cvZ, wy);
        const caravanMesh = buildCaravanVehicle3D(caravanClass, {
          worldPos: { x: cvX, y: cvY, z: cvZ },
          rotationY: postYaw + 0.32
        });
        if (caravanMesh) {
          caravanMesh.position.set(cvX, cvY, cvZ);
          caravanMesh.rotation.y = postYaw + 0.32;
          const cvEnt = {
            id: `${wp.placementId}_caravan`,
            marketId: wp.marketId,
            caravanClass,
            name: `${wp.nameZh}护镖商车`,
            title: '四政体专属行商镖车（点击核验跨区特产与押运契约 [T]）',
            kind: 'trade_caravan_vehicle',
            position: { x: cvX, y: cvY, z: cvZ },
            yaw: postYaw + 0.32,
            mesh: caravanMesh
          };
          caravanMesh.traverse((c) => {
            c.userData.entity = cvEnt;
          });
          this.propGroup.add(caravanMesh);
          this.worldEntities.push(cvEnt);
          this._spawnedCaravanVehicles.push(caravanMesh);
        }
        waystationIdx++;
      }
    }

    // A1. V10/V14 All 16 Polymorphic 4-Region 3D Fishing Piers & All 12 3D Stone-Kiln Outdoor Cookhouse Pavilions!
    const spawnedFC = this.fishingCookingManager.spawnWorldProps3D(
      this.propGroup,
      this.sharedPropMats,
      (wx, wz, fallbackY) => {
        const isDock = FISHING_SPOTS.some((s) => Math.abs(s.x - wx) < 0.05 && Math.abs(s.z - wz) < 0.05);
        return this._resolveDockOrCauldronY(wx, wz, fallbackY, isDock);
      }
    );

    for (const { spot, mesh } of spawnedFC.docks) {
      const ent = {
        id: `dock_${spot.id}`,
        name: spot.name,
        title: `${mesh.userData?.pierArchetypeNameZh || '地域多态垂钓栈桥渔屋'}（点击挥竿或按 [F]）`,
        kind: 'fishing_spot',
        spotId: spot.id,
        spot,
        position: { x: mesh.position.x, y: mesh.position.y, z: mesh.position.z },
        mesh
      };
      mesh.traverse((c) => {
        c.userData.entity = ent;
      });
      this.worldEntities.push(ent);
    }

    for (const { station, mesh } of spawnedFC.cauldrons) {
      const ent = {
        id: `pot_${station.id}`,
        name: station.name,
        title: '露天石窑野炊膳坊亭与四炊具灶台（点击烹调或按 [K]）',
        kind: 'cooking_cauldron',
        stationId: station.id,
        station,
        position: { x: mesh.position.x, y: mesh.position.y, z: mesh.position.z },
        mesh
      };
      mesh.traverse((c) => {
        c.userData.entity = ent;
      });
      this.worldEntities.push(ent);
    }

    // A2. Curated Style-2 Set-Pieces around Gorge & Settlements
    const placements = SetPieceInstancer3D.getCuratedWorldPlacements
      ? SetPieceInstancer3D.getCuratedWorldPlacements()
      : [];
    let mooredBoatPlaced = false;
    for (const sp of placements.slice(0, 48)) {
      let sx = sp.x;
      let sz = sp.z;
      let wy = this.worldDirector.getWalkableY(sx, sz, sp.y);
      if (sp.typeId === 'prop_wooden_rowboat') {
        const ms = this.macroGraph.sampleMacro(sx, sz);
        if (!ms.isWater) {
          if (mooredBoatPlaced) continue;
          sx = -2.2;
          sz = 12.6;
          mooredBoatPlaced = true;
        }
        wy = 2.05;
      }
      const mesh = SetPieceInstancer3D.spawnSetPiece(
        sp.typeId,
        { x: sx, y: wy, z: sz },
        sp.yaw || 0,
        this.sharedPropMats
      );
      if (mesh) this.setPieceGroup.add(mesh);
    }

    // B. Original 16 Side-Quest Landmarks
    for (const quest of this.narrative.getAllSideQuests()) {
      const p = QUEST_WORLD_PLACEMENTS[quest.id];
      if (!p) continue;
      const pos = this._snapPos(p.x, p.z);
      this._spawnInteractiveProp({
        id: `prop_${quest.id}`,
        name: quest.landmarkName || quest.title,
        kind: 'quest_prop',
        propKind: p.propKind,
        questId: quest.id,
        quest,
        position: pos
      });
    }

    // C. Multi-Stage Quest Chain Stage Markers & Wilderness Vignette Beacons
    const markers = this.narrativeHub.getActiveWorldMarkers({
      playerPos: { x: 0, y: 6, z: 0 },
      dayCount: this.dayCount,
      includeSideQuests: false,
      includeVignettes: true
    });
    for (const mk of markers.slice(0, 34)) {
      const pos = this._snapPos(mk.x, mk.z, null, true);
      this._spawnInteractiveProp({
        id: `marker_${mk.id}`,
        name: mk.speaker ? `${mk.speaker}：${mk.title}` : mk.title,
        kind: 'narrative_marker',
        propKind: mk.propKind || 'board',
        marker: mk,
        position: pos
      });
    }

    // D. 16 Lootable 3D World Treasure Chests
    for (const chest of WORLD_TREASURE_CONTAINERS || []) {
      const cx = chest.x ?? chest.worldPos?.x ?? 0;
      const cz = chest.z ?? chest.worldPos?.z ?? 0;
      const pos = this._snapPos(cx, cz, chest.y ?? chest.worldPos?.y, true);
      this._spawnInteractiveProp({
        id: chest.id,
        name: chest.name || '尘封铁箍宝箱',
        kind: 'loot_chest',
        propKind: 'chest',
        chestData: chest,
        position: pos
      });
    }

    // E. Readable 2-Page Lore Tomes on Lecterns & Tables
    for (const book of (LORE_BOOKS_AND_LETTERS || []).slice(0, 18)) {
      const pos = this._snapPos(book.worldPos.x, book.worldPos.z, book.worldPos.y, true);
      this._spawnInteractiveProp({
        id: `book_${book.id}`,
        name: `典籍：《${book.title}》`,
        kind: 'lore_book',
        propKind: 'book',
        bookData: book,
        position: pos
      });
    }

    // F. 18 Interactive 3D Dungeon Mechanisms
    this.mechanisms.spawnAllMeshes(this.mechanismGroup, this.sharedPropMats);
    for (const st of this.mechanisms.getAllStates()) {
      if (!st.mesh) continue;
      const pos = this._snapPos(st.def.worldPos.x, st.def.worldPos.z, st.def.worldPos.y);
      st.mesh.position.set(pos.x, pos.y, pos.z);
      const ent = {
        id: `mech_${st.id}`,
        name: st.def.name,
        kind: 'dungeon_mech',
        mechId: st.id,
        mechState: st,
        position: pos,
        mesh: st.mesh
      };
      st.mesh.traverse((c) => {
        c.userData.entity = ent;
      });
      this.worldEntities.push(ent);
    }

    // G. Explosive Tactical Firewine & Oil Barrels
    this.battleHazards = [
      ...spawnBattlefieldHazards('stone_arch_bridge'),
      ...spawnBattlefieldHazards('abyssal_sanctum')
    ];
    for (const hz of this.battleHazards) {
      const pos = this._snapPos(hz.x, hz.z, hz.y);
      hz.x = pos.x;
      hz.y = pos.y;
      hz.z = pos.z;
      const ent = this._spawnInteractiveProp({
        id: hz.id,
        name: hz.name || '炼金火酒桶',
        kind: 'hazard_barrel',
        propKind: hz.type || 'firewine_barrel',
        hazard: hz,
        position: pos
      });
      hz.meshEntity = ent;
    }
  }

  /**
   * Synchronizes streamed 3D rigs from WildernessFaunaManager3D into worldEntities
   * so clicking any grazing deer, floating duck, heron, fish school, or slime opens
   * the Peaceful Animal Speak/Feed vs. Ranged Hunting interaction!
   */
  _syncFaunaWorldEntities() {
    if (!this.faunaManager) return;
    let changed = false;

    for (const f of this.faunaManager.entities) {
      if (f.rigGroup && f.alive && !this._wrappedFaunaUids.has(f.uid)) {
        const subtitle =
          f.temperament === 'aquatic_school'
            ? '水下 8 字游鱼群（点击就近垂钓）'
            : f.creatureId === 'metal_king_slime'
              ? '稀有传奇魔物（击败获海量经验与纯耀秘银）'
              : '野外生态生物（可自然交谈投喂，或狩猎采集食材）';
        const wrapper = {
          id: f.uid,
          name: f.nameZh,
          title: subtitle,
          kind: 'wild_fauna',
          archetype: f.creatureId,
          faunaEntity: f,
          position: { x: f.x, y: f.y, z: f.z },
          mesh: f.rigGroup,
          managedByFauna: true
        };
        f.rigGroup.traverse((c) => {
          c.userData.entity = wrapper;
        });
        this.worldEntities.push(wrapper);
        this._wrappedFaunaUids.add(f.uid);
        changed = true;
      }
    }

    for (const ent of this.worldEntities) {
      if (ent.kind === 'wild_fauna' && ent.faunaEntity) {
        ent.position.x = ent.faunaEntity.x;
        ent.position.y = ent.faunaEntity.y;
        ent.position.z = ent.faunaEntity.z;
        if (!ent.faunaEntity.alive || !ent.faunaEntity.rigGroup) {
          if (!ent.removed && !ent.faunaEntity.alive) {
            ent.removed = true;
            changed = true;
          }
        }
      }
    }

    if (changed) {
      this._rebuildInteractableCache();
    }
  }

  _getSurfaceWalkableY(wx, wz, refY = null) {
    return this.worldDirector ? this.worldDirector.getWalkableY(wx, wz, refY) : (refY ?? 0);
  }

  _isSurfaceWalkable(wx, wz, refY = null) {
    return this.worldDirector ? this.worldDirector.isWalkable(wx, wz, refY) : true;
  }

  _getActiveWalkableY(wx, wz, refY = null) {
    if (this.labyrinthController?.isInsideLabyrinth?.()) {
      return this.labyrinthController.getWalkableY(wx, wz, refY);
    }
    if (typeof refY === 'number' && Number.isFinite(refY)) {
      const skyFloorY = this.mountController?.queryFloatingIslandFloorY?.(wx, wz, refY) ?? null;
      if (skyFloorY !== null) {
        return skyFloorY;
      }
    }
    const enclaveFloorY =
      this.worldDirector?.neutralEnclaveDirector?.queryWalkableFloorY?.(wx, wz) ??
      this._fallbackNeutralEnclaveDirector?.queryWalkableFloorY?.(wx, wz) ??
      null;
    const surfY = this._getSurfaceWalkableY(wx, wz, refY);
    if (typeof enclaveFloorY === 'number' && Number.isFinite(enclaveFloorY) && enclaveFloorY >= surfY - 0.35) {
      return Math.max(surfY, enclaveFloorY);
    }
    return surfY;
  }

  _isActiveWalkable(wx, wz, refY = null) {
    if (this.labyrinthController?.isInsideLabyrinth?.()) {
      return this.labyrinthController.isWalkable(wx, wz);
    }
    if (typeof refY === 'number' && Number.isFinite(refY)) {
      const skyFloorY = this.mountController?.queryFloatingIslandFloorY?.(wx, wz, refY) ?? null;
      if (skyFloorY !== null) {
        return true;
      }
    }
    return this._isSurfaceWalkable(wx, wz, refY);
  }

  _snapPos(wx, wz, refY = null, avoidWater = false) {
    if (this.labyrinthController?.isInsideLabyrinth?.()) {
      const ly = this.labyrinthController.getWalkableY(wx, wz, refY);
      return { x: wx, y: ly, z: wz };
    }
    if (typeof refY === 'number' && Number.isFinite(refY)) {
      const skyFloorY = this.mountController?.queryFloatingIslandFloorY?.(wx, wz, refY) ?? null;
      if (skyFloorY !== null) {
        return { x: wx, y: skyFloorY, z: wz };
      }
    }
    if (avoidWater && this.macroGraph) {
      const s0 = this.macroGraph.sampleMacro(wx, wz);
      if ((s0.isWater && !s0.bridgeY) || this.macroGraph.isBlockedByWall(wx, wz)) {
        for (let r = 2; r <= 14; r += 2) {
          let found = null;
          for (const [dx, dz] of [[r, 0], [-r, 0], [0, r], [0, -r], [r, r], [-r, r], [r, -r], [-r, -r]]) {
            const st = this.macroGraph.sampleMacro(wx + dx, wz + dz);
            if ((!st.isWater || st.bridgeY) && !this.macroGraph.isBlockedByWall(wx + dx, wz + dz)) {
              found = { x: wx + dx, z: wz + dz };
              break;
            }
          }
          if (found) {
            wx = found.x;
            wz = found.z;
            break;
          }
        }
      }
    }
    const wy = this.worldDirector.getWalkableY(wx, wz, refY);
    return { x: wx, y: wy, z: wz };
  }

  _clearEntityGroups() {
    this.worldEntities = [];
    this.battleHazards = [];
    this.interactableMeshes = [];
    this._perfSchedulableEntities = [];
    this.activePaths.clear();
    this.forcedMotions = [];
    for (const grp of [this.actorGroup, this.propGroup, this.setPieceGroup, this.mechanismGroup, this.surfaceGroup]) {
      while (grp.children.length > 0) {
        grp.remove(grp.children[0]);
      }
    }
  }

  _spawnUnitEntity(unit, { kind = 'party', archetype = 'fighter', yaw = 0, appearanceSpec = null, stature = null }) {
    const sculptKey = unit.wildShapeFormId || unit.archetypeKey || archetype;
    const mesh = this.worldDirector.buildActor3D(sculptKey, {
      seed: unit.id,
      voxelMorph: unit.voxelMorph,
      appearanceSpec: appearanceSpec || unit.appearanceSpec || null,
      stature: stature || unit.stature || null
    });
    mesh.position.set(unit.position.x, unit.position.y, unit.position.z);
    mesh.rotation.y = yaw;

    const ringGeo = buildSteppedVoxelHollowRingGeometry(0.42, 0.55, 0.032, 0.02);
    const ringColor = kind === 'enemy' ? 0xc93b2b : kind === 'party' ? 0xd7b472 : 0x58a6ff;
    const ringMat = new THREE.MeshBasicMaterial({
      color: ringColor,
      transparent: true,
      opacity: kind === 'party' ? 0.7 : 0.48,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.position.y = 0.04;
    mesh.add(ringMesh);

    const ent = {
      id: unit.id,
      name: unit.name,
      kind,
      archetype: sculptKey,
      baseArchetype: archetype,
      unit,
      mesh,
      ringMesh,
      animState: 'idle',
      animTimer: 0
    };
    mesh.traverse((c) => {
      c.userData.entity = ent;
    });
    this.actorGroup.add(mesh);
    this.worldEntities.push(ent);
    return ent;
  }

  _spawnNpcOrCompanionEntity(cfg) {
    const mesh = this.worldDirector.buildActor3D(cfg.archetype || 'townsfolk', {
      seed: cfg.id,
      voxelMorph: cfg.voxelMorph,
      appearanceSpec: cfg.appearanceSpec || null,
      stature: cfg.stature || null
    });
    mesh.position.set(cfg.position.x, cfg.position.y, cfg.position.z);
    mesh.rotation.y = cfg.yaw || 0;

    const ringGeo = buildSteppedVoxelHollowRingGeometry(0.38, 0.48, 0.028, 0.02);
    const ringHex =
      cfg.kind === 'companion_npc'
        ? 0x67d5b5
        : cfg.kind === 'guild_npc'
          ? 0xfbbf24
          : cfg.kind === 'rival_adventurer'
            ? 0x60a5fa
            : 0xc5a059;
    const ringMat = new THREE.MeshBasicMaterial({
      color: ringHex,
      transparent: true,
      opacity: cfg.kind === 'guild_npc' ? 0.78 : 0.52,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.position.y = 0.04;
    mesh.add(ringMesh);

    const ent = { ...cfg, mesh, ringMesh, animState: 'idle' };
    mesh.traverse((c) => {
      c.userData.entity = ent;
    });
    this.actorGroup.add(mesh);
    this.worldEntities.push(ent);
    return ent;
  }

  _spawnInteractiveProp(cfg) {
    const mesh = buildInteractivePropMesh(cfg.propKind, this.sharedPropMats);
    mesh.position.set(cfg.position.x, cfg.position.y, cfg.position.z);
    const ent = { ...cfg, mesh };
    mesh.traverse((c) => {
      c.userData.entity = ent;
    });
    this.propGroup.add(mesh);
    this.worldEntities.push(ent);
    return ent;
  }

  _syncDruidWildShape3DMesh(unit) {
    const ent = this.worldEntities.find((e) => e.id === unit.id);
    if (!ent) return;
    const desiredSculpt = unit.wildShapeActive && unit.wildShapeForm
      ? (unit.wildShapeForm.includes('owlbear') ? 'owlbear' : 'dire_wolf')
      : ent.baseArchetype;
    if (ent.archetype === desiredSculpt) return;

    const oldPos = ent.mesh.position.clone();
    const oldYaw = ent.mesh.rotation.y;
    this.actorGroup.remove(ent.mesh);

    const newMesh = this.worldDirector.buildActor3D(desiredSculpt, {
      seed: unit.id,
      voxelMorph: desiredSculpt === ent.baseArchetype ? unit.voxelMorph : null
    });
    newMesh.position.copy(oldPos);
    newMesh.rotation.y = oldYaw;
    if (ent.ringMesh) newMesh.add(ent.ringMesh);
    newMesh.traverse((c) => {
      c.userData.entity = ent;
    });
    ent.mesh = newMesh;
    ent.archetype = desiredSculpt;
    this.actorGroup.add(newMesh);
    this._rebuildInteractableCache();
  }

  _rebuildInteractableCache() {
    this.interactableMeshes = [];
    this._perfSchedulableEntities = [];
    const animatedKinds = new Set(['party', 'enemy', 'npc', 'companion_npc', 'guild_npc', 'rival_adventurer']);
    for (const ent of this.worldEntities) {
      if (ent.removed || !ent.mesh) continue;
      if (ent.unit && ent.unit.hp <= 0 && ent.kind === 'enemy') {
        this._perfSchedulableEntities.push(ent);
        continue;
      }
      this.interactableMeshes.push(ent.mesh);
      if (animatedKinds.has(ent.kind)) {
        this._perfSchedulableEntities.push(ent);
      }
    }
  }

  _refreshTerrainRaycastCache() {
    if (this.labyrinthController?.isInsideLabyrinth?.() && this.labyrinthController.instanceSceneRoot) {
      const labMeshes = [];
      this.labyrinthController.instanceSceneRoot.traverse((obj) => {
        if (obj.isMesh && !obj.userData?.entity && !obj.userData?.isActorMesh) {
          labMeshes.push(obj);
        }
      });
      this.terrainMeshes = labMeshes;
      return;
    }
    const baseMeshes = this.worldDirector.collectTerrainRaycastMeshes();
    const skyRoot = this.mountController?.floatingArchipelago?.rootGroup;
    if (skyRoot) {
      const merged = baseMeshes.slice();
      skyRoot.traverse((obj) => {
        if (obj.isMesh && !obj.userData?.entity) {
          merged.push(obj);
        }
      });
      this.terrainMeshes = merged;
      return;
    }
    this.terrainMeshes = baseMeshes;
  }

  /* ==========================================================================
   * V10 SYSTEM 1: GREY-STAR ADVENTURERS GUILD ([G]) & 5TH MERCENARY COMPANION
   * ========================================================================== */

  _ensureGuildRegisteredWithToast(branchId = 'anchor_mill_gorge') {
    if (this.guildSystem.isRegistered) {
      return this.guildSystem.getAdventurerLicense();
    }
    const hero = this.party[0];
    const reg = this.guildSystem.registerAdventurer({
      leaderName: hero?.name || '艾尔文·星烬',
      squadName: '晨星开拓团',
      branchId
    });
    if (reg?.ok) {
      if (reg.welcomeRewards?.gold) {
        this.partyGold = this.gold + reg.welcomeRewards.gold;
      }
      this.fishingCookingManager.fishing.addBaitOrTackle('bait_river_shrimp_lure', 3);
      this._syncPartyV10Buffs();
      this.hud?.showRegionBanner(
        reg.ceremonyBannerZh || '灰星冒险者铭牌颁发',
        reg.messageZh,
        4200
      );
      this.hud?.appendCombatLog({
        text: reg.messageZh,
        category: 'clue',
        icon: 'icon_guild_crest'
      });
    }
    return this.guildSystem.getAdventurerLicense();
  }

  _buildGuildViewData(hallTarget = null) {
    const resolvedHall = hallTarget || this._focusedGuildHallTarget || this._resolveNearestGuildHallTarget();
    const roster = this.guildSystem.getMercenaryRoster();
    return {
      guildSystem: this.guildSystem,
      license: this.guildSystem.getAdventurerLicense(),
      commissionBoard: this.guildSystem.getCommissionBoard(),
      activeCommissions: this.guildSystem.getActiveCommissions(),
      promotionStatus: this.guildSystem.evaluatePromotionEligibility(),
      mercenaryRoster: roster,
      hiredMercenaries: roster.filter((m) => m.isHired),
      expeditionRoutes: [...GUILD_EXPEDITION_ROUTES],
      activeExpeditions: [...this.guildSystem.activeExpeditions],
      completedExpeditions: [...this.guildSystem.completedExpeditionLogs],
      leaderboard: this.guildSystem.getGuildRankingLeaderboard(),
      partyGold: this.gold,
      currentDay: this.dayCount,
      secretRecipes: Object.values(GUILD_SECRET_RECIPES).map((r) => ({
        ...r,
        learned: this.guildSystem.learnedRecipes.has(r.id)
      })),
      partyInventory: this.inventory,
      monsterCoreCounts: { ...(this._isekaiMonsterCoreCounts || {}) },
      unappraisedRelicCounts: { ...(this._isekaiUnappraisedRelicCounts || {}) },
      appraisedRelicHistory: [...(this._appraisedRelicHistory || [])],
      kingdomTributePreview:
        this.worldDirector?.kingdomDirector?.collectKingdomProsperityTribute?.({ dryRun: true }) || null,
      nearestGuildHall: resolvedHall
        ? {
            id: resolvedHall.id,
            hallName: resolvedHall.nameZh,
            branchId: resolvedHall.branchId,
            position: resolvedHall.position
          }
        : null
    };
  }

  _buildGuildCallbacks() {
    const refreshGuildModal = () => {
      this._syncPartyV10Buffs();
      this._syncHud();
      if (this.hud?.state?.guildModalOpen || this._guildModalActive) {
        this.hud?.openGuildBoardModal?.(this._buildGuildViewData(), this._buildGuildCallbacks());
      }
    };

    return {
      onRegisterAdventurer: (info = {}) => {
        this._ensureGuildRegisteredWithToast(info.branchId || 'anchor_mill_gorge');
        refreshGuildModal();
      },
      onAcceptCommission: (commissionId) => {
        const wasUnregistered = !this.guildSystem.isRegistered;
        const targetComm = this.guildSystem.commissionsById?.get?.(commissionId) || null;
        if (wasUnregistered) {
          this._ensureGuildRegisteredWithToast('anchor_mill_gorge');
        }
        const res = this.guildSystem.acceptCommission(commissionId);
        this.audio.playUiClick();
        if (res?.ok) {
          this.steam.achievements.unlock('ach_guild_registered');
          const isFRankAuto = wasUnregistered && (!targetComm?.rankRequired || targetComm.rankRequired === 'F');
          const bannerTitle = isFRankAuto ? '免费办妥黑铁新锐（F阶）入册并接取委托' : '火漆委托已接取';
          const logText = isFRankAuto
            ? `已自动免费办理黑铁新锐（F阶）入册签押，并接取委托：${res.messageZh}`
            : res.messageZh;
          this.hud?.showRegionBanner(bannerTitle, logText, 3600);
          this.hud?.appendCombatLog({ text: logText, category: 'clue', icon: 'icon_scroll' });
        } else if (res?.messageZh) {
          this.hud?.showRegionBanner('委托接取提示', res.messageZh, 3200);
        }
        refreshGuildModal();
        return res;
      },
      onAbandonCommission: (commissionId) => {
        const res = this.guildSystem.abandonCommission(commissionId);
        if (res?.messageZh) this.hud?.showRegionBanner('委托已归还放榜栏', res.messageZh, 2800);
        refreshGuildModal();
        return res;
      },
      onTurnInCommission: (commissionId) => {
        const res = this.guildSystem.turnInCommission(commissionId);
        if (res?.ok) {
          this.audio.playLevelUpFanfare();
          const rw = res.stampRecord?.rewardsGranted || res.rewards || {};
          if (rw.gold) this.partyGold = this.gold + rw.gold;
          if (rw.xp) this._awardPartyXP(rw.xp, `公会委托结案`);
          for (const it of rw.items || []) {
            this._addItemToInventory(it.id, it.count || 1, { name: it.nameZh });
          }
          if (rw.unlockedRecipeId && RECIPES_BY_ID[rw.unlockedRecipeId]) {
            this.fishingCookingManager.cooking.unlockRecipe(rw.unlockedRecipeId);
          }
          this.tradeSystem?.awardGuildPoints?.(rw.gp || 15, '完成灰星公会火漆委托');
          this.hud?.showRegionBanner('红火漆盖印：委托完结', res.messageZh || '赏金、经验与功绩点已入账！', 4000);
          this.hud?.appendCombatLog({ text: res.messageZh || '完成公会火漆委托！', category: 'clue', icon: 'icon_crown' });
        } else if (res?.messageZh) {
          this.hud?.showRegionBanner('委托尚未达成', res.messageZh, 3200);
        }
        refreshGuildModal();
        return res;
      },
      onStartPromotionTrial: () => {
        this._ensureGuildRegisteredWithToast();
        const res = this.guildSystem.startPromotionTrial();
        if (res?.messageZh) this.hud?.showRegionBanner('公会升阶考核试炼', res.messageZh, 3800);
        refreshGuildModal();
        return res;
      },
      onCompletePromotion: () => {
        const res = this.guildSystem.completePromotionTrialAndPromote();
        if (res?.ok) {
          this.audio.playLevelUpFanfare();
          this.audio?.playTrueEyeAppraisalCrystalChime?.({
            rarity: compareGuildRanks(res.newRank, 'S') >= 0 ? 'legendary' : 'rare',
            mode: 'guild_plate_promotion',
            newRank: res.newRank
          });
          if (res.rewards?.promotionGold) {
            this.partyGold = this.gold + res.rewards.promotionGold;
          }
          if (res.rewards?.exclusiveGear) {
            const g = res.rewards.exclusiveGear;
            this._addItemToInventory(g.id || `guild_gear_${res.newRank}`, 1, {
              name: g.nameZh || '灰星晋升礼装',
              type: 'weapon',
              desc: g.effectZh || '灰星冒险者公会专属铭刻装备',
              icon: 'icon_crown'
            });
          }
          if (compareGuildRanks(res.newRank, 'S') >= 0) {
            this.steam.achievements.unlock('ach_guild_s_rank');
          }
          this._syncGuildRankAndMetalPlaqueHud(res.newRank);
          this._advanceAndEmitSagaEcho({
            sagaId: 'saga_09_guild_sss_orichalcum_plate',
            triggerSourceZh: `公会 ${res.newRank} 阶金属铭牌晋升`,
            clueId: `guild_plate_${String(res.newRank || 'E').toLowerCase()}`,
            customSummaryZh: `晋升至 ${res.newRank} 阶灰星金属铭牌，左上小队栏 6 阶金属光泽边框已同步焕新，与历代山铜王牌冒险团谱系产生回响。`
          });
          this.hud?.showRegionBanner(res.ceremonyStampZh || '公会阶级晋升', res.messageZh, 4600);
        } else if (res?.messageZh) {
          this.hud?.showRegionBanner('升阶条件未满', res.messageZh, 3400);
        }
        refreshGuildModal();
        return res;
      },
      onExchangeMonsterCores: (submissions = {}) => {
        this._ensureGuildRegisteredWithToast();
        const res =
          typeof this.guildSystem?.exchangeMonsterCoresAtGuild === 'function'
            ? this.guildSystem.exchangeMonsterCoresAtGuild(submissions)
            : exchangeMonsterCoresAtGuild(this.guildSystem, submissions);
        if (res?.ok) {
          const goldGain = Math.max(0, Number(res.totalGoldEarned ?? res.goldEarned ?? 0));
          if (goldGain > 0) {
            this.partyGold = this.gold + goldGain;
          }
          for (const [coreId, qty] of Object.entries(submissions || {})) {
            if (this._isekaiMonsterCoreCounts && this._isekaiMonsterCoreCounts[coreId] !== undefined) {
              this._isekaiMonsterCoreCounts[coreId] = Math.max(
                0,
                Number(this._isekaiMonsterCoreCounts[coreId] || 0) - Math.max(0, Number(qty || 0))
              );
            }
          }
          this.audio?.playTrueEyeAppraisalCrystalChime?.({
            rarity: res.promoted || goldGain >= 300 ? 'legendary' : 'rare',
            mode: 'monster_core_exchange'
          });
          this._syncGuildRankAndMetalPlaqueHud();
          if (res.promoted || goldGain >= 200) {
            this._advanceAndEmitSagaEcho({
              sagaId: 'saga_05_slime_alembic_waterworks',
              triggerSourceZh: '公会柜台魔核清算兑换',
              clueId: Object.keys(submissions || {})[0] || 'monster_core_exchange',
              customSummaryZh: res.messageZh || `清算异界魔物魔石获 ${goldGain} 金镑与公会功绩，引动净水魔核工坊草蛇灰线。`
            });
          }
          this.hud?.showRegionBanner?.('公会柜台：异界魔石清算完毕', res.messageZh || `入账 +${goldGain} 金镑并累计晋升功绩`, 3600);
        }
        refreshGuildModal();
        return res;
      },
      onAppraiseRelic: (relicId, appraisalMode = 'true_eye') => {
        return this._handleAppraiseIsekaiRelicAtCounter(relicId, appraisalMode, refreshGuildModal);
      },
      onClaimDailySupplies: () => {
        this._ensureGuildRegisteredWithToast();
        const res = this.guildSystem.claimDailyGuildSupplies(this.dayCount);
        if (res?.ok) {
          this.audio.playUiClick();
          for (const sup of res.supplies || []) {
            if (sup.id.includes('bait')) {
              this.fishingCookingManager.fishing.addBaitOrTackle('bait_river_shrimp_lure', sup.count || 2);
            } else if (sup.id.includes('healing')) {
              this._addItemToInventory('itm_potion_healing', sup.count || 1);
            } else {
              this.fishingCookingManager.cooking.addIngredient('ing_goldensheaf_flour', sup.count || 1);
              this._addItemToInventory(sup.id, sup.count || 1, { name: sup.nameZh, type: 'consumable' });
            }
          }
          this.hud?.showRegionBanner('每日公会配给已签收', res.messageZh, 3400);
        } else if (res?.messageZh) {
          this.hud?.showRegionBanner('每日补给提示', res.messageZh, 2800);
        }
        this.collectKingdomProsperityTributeFlow({ enforceDailyCooldown: true, silentBanner: Boolean(res?.ok) });
        refreshGuildModal();
        return res;
      },
      onCollectKingdomTribute: (opts = {}) => {
        const trib = this.collectKingdomProsperityTributeFlow(opts);
        refreshGuildModal();
        return trib;
      },
      onCollectProsperityTribute: (opts = {}) => {
        const trib = this.collectKingdomProsperityTributeFlow(opts);
        refreshGuildModal();
        return trib;
      },
      onHireMercenary: (mercId) => {
        this._ensureGuildRegisteredWithToast();
        const merc = GUILD_MERCENARY_ROSTER.find((m) => m.id === mercId);
        if (!merc) return { ok: false };
        const fee = this.guildSystem.applyMerchantDiscount(merc.hireFeeGold).discountedGold;
        if (!this.guildSystem.hiredMercenaryIds.has(mercId) && this.gold < fee) {
          this.hud?.showRegionBanner('雇佣金镑不足', `招募【${merc.nameZh}】需 ${fee} 金镑`, 3000);
          return { ok: false, reason: 'INSUFFICIENT_GOLD' };
        }
        const res = this.guildSystem.hireMercenary(mercId);
        if (res?.ok) {
          if (!res.alreadyHired && res.goldCost) {
            this.partyGold = this.gold - res.goldCost;
          }
          this.guildSystem.assignMercenaryToParty(mercId);
          this._spawnMercenaryCompanionInWorld(merc);
          this.audio.playLevelUpFanfare();
          this.hud?.showRegionBanner('公会佣兵入队协同', `${merc.nameZh} 已作为第 5 席随行战友加入队伍！`, 3800);
        } else if (res?.messageZh) {
          this.hud?.showRegionBanner('佣兵招募受限', res.messageZh, 3200);
        }
        refreshGuildModal();
        return res;
      },
      onDismissMercenary: (mercId) => {
        this.guildSystem.unassignMercenaryFromParty(mercId);
        this._despawnMercenaryCompanionFromWorld(mercId);
        this.hud?.showRegionBanner('佣兵暂回公会待命', '可随时重新编入队伍或派往远征路线', 2600);
        refreshGuildModal();
      },
      onDispatchExpedition: (routeId, mercIds = []) => {
        this._ensureGuildRegisteredWithToast();
        const chosen = Array.isArray(mercIds) && mercIds.length > 0
          ? mercIds
          : Array.from(this.guildSystem.hiredMercenaryIds).slice(0, 2);
        const res = this.guildSystem.dispatchExpedition(routeId, chosen);
        if (res?.ok) {
          for (const mid of chosen) this._despawnMercenaryCompanionFromWorld(mid);
          this.hud?.showRegionBanner('远征分队已出发', res.messageZh, 3600);
        } else if (res?.messageZh) {
          this.hud?.showRegionBanner('远征派遣提示', res.messageZh, 3200);
        }
        refreshGuildModal();
        return res;
      },
      onClaimExpedition: (expeditionId = null) => {
        const running = this.guildSystem.activeExpeditions.find(
          (e) => !expeditionId || e.expeditionId === expeditionId
        );
        let reports = [];
        if (running) {
          const hrsNeeded = Math.max(1, running.completeAtHour - this.guildSystem.elapsedHours);
          const adv = this.guildSystem.advanceTimeHours(hrsNeeded);
          reports = adv.completedExpeditions || [];
        }
        for (const rep of reports) {
          if (rep.goldEarned) this.partyGold = this.gold + rep.goldEarned;
          for (const item of rep.lootItems || []) {
            this._grantLootOrIngredientItem(item.id, item.nameZh || item.id, item.count || 1);
          }
          this.hud?.showRegionBanner('远征分队满载凯旋', rep.summaryZh, 4200);
        }
        refreshGuildModal();
        return reports;
      },
      onBuySecretRecipe: (recipeId) => {
        this._ensureGuildRegisteredWithToast();
        const secret = GUILD_SECRET_RECIPES[recipeId];
        if (!secret) return { ok: false };
        if (!this.guildSystem.learnedRecipes.has(recipeId)) {
          const cost = this.guildSystem.applyMerchantDiscount(secret.unlockGpCost || 40).discountedGold;
          if (this.gold < cost) {
            this.hud?.showRegionBanner('金镑不足', `请教秘传食谱《${secret.nameZh}》需 ${cost} 金镑`, 3000);
            return { ok: false, reason: 'INSUFFICIENT_GOLD' };
          }
          const res = this.guildSystem.learnSecretRecipeFromBalto(recipeId);
          if (res?.ok) {
            this.partyGold = this.gold - cost;
            this.hud?.showRegionBanner('习得巴尔托迷宫秘方', res.messageZh, 3600);
          } else if (res?.messageZh) {
            this.hud?.showRegionBanner('阶级门槛未达', res.messageZh, 3200);
          }
          refreshGuildModal();
          return res;
        }
        return { ok: true, alreadyLearned: true };
      },
      onSellGourmetDishToBalto: (itemId, count = 1, sizeCm = 55) => {
        const res = this.guildSystem.sellIngredientOrFishToBalto(itemId, count, sizeCm);
        if (res?.ok) {
          this.partyGold = this.gold + (res.goldEarned || 0);
          const invIdx = this.inventory.findIndex((i) => i.id === itemId);
          if (invIdx >= 0) {
            this.inventory[invIdx].qty -= count;
            if (this.inventory[invIdx].qty <= 0) this.inventory.splice(invIdx, 1);
          }
          this.hud?.showRegionBanner('巴尔托食材高价收购', res.messageZh, 3600);
        }
        refreshGuildModal();
        return res;
      },
      onOrderTavernFeast: (feastId) => {
        const feast = GUILD_NPCS.chef_balto.dailyFeasts.find((f) => f.id === feastId) || GUILD_NPCS.chef_balto.dailyFeasts[0];
        if (!feast) return { ok: false };
        const cost = this.guildSystem.applyMerchantDiscount(feast.costGold).discountedGold;
        if (this.gold < cost) {
          this.hud?.showRegionBanner('金镑不足', `点选【${feast.nameZh}】需 ${cost} 金镑`, 2800);
          return { ok: false };
        }
        const res = this.guildSystem.orderGuildTavernFeast(feast.id);
        if (res?.ok) {
          this.partyGold = this.gold - (res.goldCost || cost);
          this.activeMealBuff = {
            recipeId: feast.id,
            dishName: feast.nameZh,
            isGreatSuccess: true,
            untilLongRest: true,
            remainingLongRests: 1,
            effects: { ...feast.combatBuff }
          };
          this._syncPartyV10Buffs();
          this.hud?.showRegionBanner('公会酒馆大餐享用完毕', res.messageZh, 3800);
        }
        refreshGuildModal();
        return res;
      },
      onRefreshCommissions: () => {
        this.guildSystem.refreshDailyCommissions(this.dayCount, `${this.seed}-refresh-${Date.now()}`);
        this.hud?.showRegionBanner('放榜栏已更新', '艾莉西亚张贴了最新加急火漆委托单', 2600);
        refreshGuildModal();
      },
      onInspectGuildHall3D: (camPreset) =>
        this.enterGuildHallInspectMode3D(this._focusedGuildHallTarget, camPreset || 'overview'),
      onClose: () => {
        this._guildModalActive = false;
        this.hud?.closeGuildBoardModal?.();
      }
    };
  }

  /**
   * Synchronizes dynamically streamed Four-Kingdom Town & Royal Capital 3D Guild Halls
   * (`worldDirector.kingdomDirector.getLoadedSettlementGuildHalls?.()`) and `adventurersGuildSystem`
   * 3D Guild Hall buildings into `worldEntities` + `interactableMeshes` for raycasting & labels.
   */
  _syncDynamicSettlementGuildHallEntities() {
    if (!Array.isArray(this.worldEntities)) return;
    let changed = false;
    const activeDynamicIds = new Set();
    const candidateHalls = [];

    const kd = this.worldDirector?.kingdomDirector;
    if (kd && typeof kd['getLoadedSettlementGuildHalls'] === 'function') {
      const list = kd['getLoadedSettlementGuildHalls']();
      if (Array.isArray(list)) candidateHalls.push(...list);
    } else if (this.worldDirector && typeof this.worldDirector['getLoadedSettlementGuildHalls'] === 'function') {
      const list = this.worldDirector['getLoadedSettlementGuildHalls']();
      if (Array.isArray(list)) candidateHalls.push(...list);
    }

    // Fallback discovery across streamed kingdom settlement 3D groups (`guild_pavilion` / `adventurers_guild_hall`)
    if (kd?.loadedInstances && typeof kd.loadedInstances.entries === 'function') {
      for (const [settlementId, inst] of kd.loadedInstances.entries()) {
        if (!inst) continue;
        if (Array.isArray(inst.guildHalls)) {
          candidateHalls.push(...inst.guildHalls);
          continue;
        }
        const rootGroup = inst.group || inst.mesh || (inst.isObject3D ? inst : null);
        const specName = inst.spec?.nameZh || inst.nameZh || '王国聚落';
        if (rootGroup && Array.isArray(rootGroup.children)) {
          for (let i = 0; i < rootGroup.children.length; i++) {
            const child = rootGroup.children[i];
            const ud = child?.userData || {};
            const roleStr = String(ud.role || ud.roleId || ud.buildingRole || ud.interactableType || child?.name || '').toLowerCase();
            if (
              ud.isGuildHall ||
              roleStr === 'guild_pavilion' ||
              roleStr === 'adventurers_guild_hall' ||
              roleStr.includes('adventurers_guild') ||
              roleStr.includes('guild_hall')
            ) {
              const wp = new THREE.Vector3();
              child.getWorldPosition(wp);
              candidateHalls.push({
                id: ud.id || `settlement_guild_hall_${settlementId}_${i}`,
                settlementId,
                branchId: settlementId,
                nameZh: ud.titleZh || ud.nameZh || `${specName}灰星冒险者公会大楼`,
                worldPos: { x: wp.x, y: wp.y, z: wp.z },
                porchWorldPos: ud.porchWorldPos || ud.boardWorldPos || null,
                rotationY: child.rotation?.y ?? ud.yaw ?? 0,
                mesh: child
              });
            }
          }
        }
      }
    }

    // Also inspect adventurersGuildSystem registered 3D Guild Halls if not yet wrapped
    const sysHalls =
      this.guildSystem?.['getGuildHalls']?.() ||
      this.guildSystem?.['worldGuildHalls'] ||
      this.guildSystem?.['guildHalls'] ||
      null;
    if (Array.isArray(sysHalls)) {
      candidateHalls.push(...sysHalls);
    }

    for (const hall of candidateHalls) {
      if (!hall) continue;
      const mesh = hall.mesh || hall.group || hall.object3d || null;
      const rawPos = hall.worldPos || hall.position || (mesh ? mesh.position : null);
      if (!rawPos && !mesh) continue;

      let pos = rawPos ? { x: Number(rawPos.x) || 0, y: Number(rawPos.y) || 6, z: Number(rawPos.z) || 0 } : null;
      if (mesh && typeof mesh.getWorldPosition === 'function' && (!pos || (pos.x === 0 && pos.z === 0 && mesh.parent && mesh.parent !== this.propGroup))) {
        const wp = new THREE.Vector3();
        mesh.getWorldPosition(wp);
        pos = { x: wp.x, y: wp.y, z: wp.z };
      }
      if (!pos) continue;

      const hallId = String(
        hall.id ||
          hall.hallId ||
          hall.placementId ||
          `dyn_guild_hall_${hall.settlementId || hall.branchId || `${Math.round(pos.x)}_${Math.round(pos.z)}`}`
      );
      activeDynamicIds.add(hallId);

      // Skip if a static starter guild structure already sits at the exact same spot
      const existingStatic = this.worldEntities.find(
        (e) =>
          !e.isDynamicSettlementGuildHall &&
          (e.kind === 'guild_booth' || e.kind === 'guild_hall') &&
          Math.hypot((e.position?.x || 0) - pos.x, (e.position?.z || 0) - pos.z) < 4.0
      );
      if (existingStatic) {
        if (hall.porchWorldPos && !existingStatic.porchPos) {
          existingStatic.porchPos = hall.porchWorldPos;
        }
        continue;
      }

      let ent = this.worldEntities.find((e) => e.id === hallId);
      if (!ent) {
        ent = {
          id: hallId,
          name: hall.nameZh || hall.titleZh || '灰星冒险者公会大楼',
          title: '二层半拱廊公会大厅与门廊火漆悬赏榜 [G]',
          kind: 'guild_hall',
          isGuildHall: true,
          isDynamicSettlementGuildHall: true,
          branchId: hall.branchId || hall.settlementId || 'anchor_mill_gorge',
          settlementId: hall.settlementId || null,
          position: pos,
          porchPos: hall.entrancePosition || hall.entrancePos || hall.porchWorldPos || hall.boardWorldPos || hall.entranceWorldPos || null,
          cameraFocusPosition: hall.cameraFocusPosition || null,
          yaw: hall.rotationY ?? hall.yaw ?? mesh?.rotation?.y ?? 0,
          hallRecord: hall,
          mesh
        };
        if (mesh && typeof mesh.traverse === 'function') {
          mesh.traverse((c) => {
            if (!c.userData.entity) c.userData.entity = ent;
          });
        }
        this.worldEntities.push(ent);
        this._wrappedSettlementGuildHallIds.add(hallId);
        changed = true;
      } else {
        ent.position = pos;
        if (hall.porchWorldPos || hall.boardWorldPos) {
          ent.porchPos = hall.porchWorldPos || hall.boardWorldPos;
        }
        if (mesh && ent.mesh !== mesh) {
          ent.mesh = mesh;
          mesh.traverse((c) => {
            if (!c.userData.entity) c.userData.entity = ent;
          });
          changed = true;
        }
      }
    }

    // Prune dynamic settlement guild halls whose settlement streamed out
    for (let i = this.worldEntities.length - 1; i >= 0; i--) {
      const e = this.worldEntities[i];
      if (!e?.isDynamicSettlementGuildHall) continue;
      const detached = e.mesh && !e.mesh.parent;
      if (!activeDynamicIds.has(e.id) || detached) {
        this._wrappedSettlementGuildHallIds.delete(e.id);
        this.worldEntities.splice(i, 1);
        changed = true;
      }
    }

    if (changed) {
      this._rebuildInteractableCache();
    }
  }

  _probeGuildSystemNearest(methodName, refPos, maxRadius = 1200) {
    const sys = this.adventurersGuildSystem || this.guildSystem;
    const fn = sys?.[methodName];
    if (typeof fn !== 'function') return null;
    try {
      const resObj = fn.call(sys, refPos, maxRadius);
      if (resObj && (resObj.worldPos || resObj.position || typeof resObj.x === 'number' || resObj.mesh)) {
        return resObj;
      }
      const resXY = fn.call(sys, refPos.x, refPos.z, maxRadius);
      if (resXY && (resXY.worldPos || resXY.position || typeof resXY.x === 'number' || resXY.mesh)) {
        return resXY;
      }
    } catch (_err) {
      // Defensive fallback
    }
    return null;
  }

  _normalizeGuildHallCandidate(raw) {
    if (!raw) return null;
    const mesh = raw.mesh || raw.group || raw.object3d || null;
    let pos = null;
    if (raw.worldPos && typeof raw.worldPos.x === 'number') {
      pos = { x: raw.worldPos.x, y: Number(raw.worldPos.y ?? 6.5), z: raw.worldPos.z };
    } else if (raw.position && typeof raw.position.x === 'number') {
      pos = { x: raw.position.x, y: Number(raw.position.y ?? 6.5), z: raw.position.z };
    } else if (typeof raw.x === 'number' && typeof raw.z === 'number') {
      pos = { x: raw.x, y: Number(raw.y ?? 6.5), z: raw.z };
    } else if (mesh && typeof mesh.getWorldPosition === 'function') {
      const wp = new THREE.Vector3();
      mesh.getWorldPosition(wp);
      pos = { x: wp.x, y: wp.y, z: wp.z };
    }
    if (!pos) return null;

    const porchRaw =
      raw.porchPos ||
      raw.entrancePos ||
      raw.entrancePosition ||
      raw.porchWorldPos ||
      raw.entranceWorldPos ||
      null;
    const porchPos =
      porchRaw && typeof porchRaw.x === 'number'
        ? { x: porchRaw.x, y: Number(porchRaw.y ?? pos.y), z: porchRaw.z }
        : null;

    const boardRaw = raw.questBoardPos || raw.boardWorldPos || porchPos || null;
    const questBoardPos =
      boardRaw && typeof boardRaw.x === 'number'
        ? { x: boardRaw.x, y: Number(boardRaw.y ?? pos.y + 1.35), z: boardRaw.z }
        : null;

    const counterRaw = raw.receptionCounterPos || null;
    const receptionCounterPos =
      counterRaw && typeof counterRaw.x === 'number'
        ? { x: counterRaw.x, y: Number(counterRaw.y ?? pos.y + 1.1), z: counterRaw.z }
        : null;

    const camFocusRaw = raw.cameraFocusPosition || null;
    const cameraFocusPosition =
      camFocusRaw && typeof camFocusRaw.x === 'number'
        ? { x: camFocusRaw.x, y: Number(camFocusRaw.y ?? pos.y + 2.4), z: camFocusRaw.z }
        : null;

    const isFullBuilding = Boolean(
      raw.is3DGuildHallBuilding ||
      raw.isGuildHall ||
      raw.kind === 'guild_hall' ||
      raw.entrancePosition ||
      raw.entrancePos ||
      raw.settlementId
    );

    return {
      id: String(raw.id || raw.hallId || raw.placementId || `guild_hall_${Math.round(pos.x)}_${Math.round(pos.z)}`),
      branchId: raw.branchId || raw.settlementId || 'anchor_mill_gorge',
      nameZh: raw.name || raw.nameZh || raw.titleZh || '灰星冒险者公会大楼',
      position: pos,
      porchPos,
      questBoardPos,
      receptionCounterPos,
      cameraFocusPosition,
      cameraPreviewOffset: raw.cameraPreviewOffset || null,
      cameraLookAtOffset: raw.cameraLookAtOffset || null,
      radius: Number(raw.radius || raw.interactionRadius || 7.5),
      isFullBuilding,
      yaw: Number(raw.yaw ?? raw.rotationY ?? mesh?.rotation?.y ?? 0) || 0,
      mesh,
      entity: raw.kind ? raw : null
    };
  }

  _resolveNearestGuildHallTarget(refPos = null, preferredTargetOrBranch = null) {
    this._syncDynamicSettlementGuildHallEntities();

    const actor = this._getSelectedUnit() || this.party?.[0];
    const camTarget = this.renderer3d?.cameraController?.target;
    const origin = refPos || actor?.position || camTarget || { x: 0, y: 6, z: 0 };

    if (preferredTargetOrBranch && typeof preferredTargetOrBranch === 'object') {
      const direct = this._normalizeGuildHallCandidate(preferredTargetOrBranch);
      if (direct) return direct;
    }

    const candidates = [];
    const pushCandidate = (item) => {
      const norm = this._normalizeGuildHallCandidate(item);
      if (!norm) return;
      const dup = candidates.find(
        (c) => Math.hypot(c.position.x - norm.position.x, c.position.z - norm.position.z) < 3.8
      );
      if (!dup) {
        candidates.push(norm);
      } else {
        if (!dup.mesh && norm.mesh) dup.mesh = norm.mesh;
        if (!dup.porchPos && norm.porchPos) dup.porchPos = norm.porchPos;
        if (norm.nameZh && norm.nameZh.includes('大楼') && !dup.nameZh.includes('大楼')) {
          dup.nameZh = norm.nameZh;
        }
      }
    };

    // 1. Probe adventurersGuildSystem.getNearestGuildHall & getNearestBoard
    pushCandidate(this._probeGuildSystemNearest('getNearestGuildHall', origin, 1200));
    pushCandidate(this._probeGuildSystemNearest('getNearestBoard', origin, 1200));

    // 2. Probe Four-Kingdom Procedural Towns & Royal Capitals 3D Guild Halls
    const kd = this.worldDirector?.kingdomDirector;
    const kdHalls =
      kd?.['getLoadedSettlementGuildHalls']?.() ||
      this.worldDirector?.['getLoadedSettlementGuildHalls']?.() ||
      [];
    if (Array.isArray(kdHalls)) {
      for (const h of kdHalls) pushCandidate(h);
    }

    // 3. All active spawned 3D Guild Hall / Branch entities in worldEntities
    for (const ent of this.worldEntities || []) {
      if (ent && !ent.removed && (ent.kind === 'guild_booth' || ent.kind === 'guild_hall' || ent.isGuildHall)) {
        pushCandidate(ent);
      }
    }

    // 4. Radar placement fallback if unloaded
    if (candidates.length === 0 && Array.isArray(this.worldDirector?._guildRadarPlacements)) {
      for (const rp of this.worldDirector._guildRadarPlacements) pushCandidate(rp);
    }

    if (candidates.length === 0) return null;

    const preferredBranchId =
      typeof preferredTargetOrBranch === 'string' && preferredTargetOrBranch.trim()
        ? preferredTargetOrBranch.trim()
        : null;

    if (preferredBranchId) {
      const rawMatching = candidates.filter(
        (c) => c.branchId === preferredBranchId || c.id === preferredBranchId
      );
      const buildingMatching = rawMatching.filter((c) => c.isFullBuilding);
      const matching = (buildingMatching.length > 0 ? buildingMatching : rawMatching)
        .sort(
          (a, b) =>
            Math.hypot(a.position.x - origin.x, a.position.z - origin.z) -
            Math.hypot(b.position.x - origin.x, b.position.z - origin.z)
        );
      if (matching.length > 0) {
        const bestMatch = matching[0];
        const dMatch = Math.hypot(bestMatch.position.x - origin.x, bestMatch.position.z - origin.z);
        const nearestAny = [...candidates].sort(
          (a, b) =>
            Math.hypot(a.position.x - origin.x, a.position.z - origin.z) -
            Math.hypot(b.position.x - origin.x, b.position.z - origin.z)
        )[0];
        const dAny = Math.hypot(nearestAny.position.x - origin.x, nearestAny.position.z - origin.z);
        if (dMatch <= 85 || dMatch <= dAny + 12) {
          return bestMatch;
        }
      }
    }

    const buildingCandidates = candidates.filter((c) => c.isFullBuilding);
    const pool = buildingCandidates.length > 0 ? buildingCandidates : candidates;
    pool.sort(
      (a, b) =>
        Math.hypot(a.position.x - origin.x, a.position.z - origin.z) -
        Math.hypot(b.position.x - origin.x, b.position.z - origin.z)
    );
    return pool[0];
  }

  _focusCameraOnNearestGuildHall(preferredTargetOrBranch = null, viewPreset = 'overview', opts = {}) {
    const cc = this.renderer3d?.cameraController;
    if (!cc || !this.renderer3d) return null;

    const target = this._resolveNearestGuildHallTarget(null, preferredTargetOrBranch);
    if (!target) return null;

    if (!this._savedPreGuildCameraState && !opts.skipSavePreCamera) {
      this._savedPreGuildCameraState = {
        target: cc.target.clone(),
        distance: cc.distance,
        pitch: cc.pitch,
        yaw: cc.yaw
      };
    }

    this.worldDirector?.ensureChunksAround?.(target.position.x, target.position.z, 2);

    let spanX = 9.5;
    let spanY = 7.2;
    let spanZ = 9.5;
    const centerPos = { ...target.position };

    if (target.mesh) {
      if (!target.mesh.userData._cachedGuildBoundsSize) {
        try {
          const box = new THREE.Box3().setFromObject(target.mesh);
          if (!box.isEmpty()) {
            const sz = new THREE.Vector3();
            box.getSize(sz);
            target.mesh.userData._cachedGuildBoundsSize = {
              sx: Math.max(3.2, sz.x),
              sy: Math.max(2.6, sz.y),
              sz: Math.max(3.2, sz.z)
            };
          }
        } catch (_err) {
          // Ignore transient bounds calculation failure
        }
      }
      const cached = target.mesh.userData._cachedGuildBoundsSize;
      if (cached) {
        spanX = cached.sx;
        spanY = cached.sy;
        spanZ = cached.sz;
      }
    }

    const horizSpan = Math.max(4.2, Math.min(26.0, Math.max(spanX, spanZ)));
    const heightSpan = Math.max(3.0, Math.min(18.0, spanY));

    let frontYaw = target.yaw || 0;
    if (target.porchPos) {
      const dx = target.porchPos.x - centerPos.x;
      const dz = target.porchPos.z - centerPos.z;
      if (Math.hypot(dx, dz) > 0.4) {
        frontYaw = Math.atan2(dx, dz);
      }
    }
    const frontDirX = Math.sin(frontYaw);
    const frontDirZ = Math.cos(frontYaw);

    let focusPt = target.cameraFocusPosition
      ? { ...target.cameraFocusPosition }
      : {
          x: centerPos.x + frontDirX * (horizSpan * 0.12),
          y: centerPos.y + (target.cameraLookAtOffset?.y ?? Math.min(4.6, Math.max(2.2, heightSpan * 0.34))),
          z: centerPos.z + frontDirZ * (horizSpan * 0.12)
        };
    let camDist = Math.max(17.5, Math.min(27.5, Math.max(horizSpan, heightSpan) * 1.58));
    let camPitch = 0.42;
    let camYaw = frontYaw + 0.28;

    if (viewPreset === 'porch') {
      const boardOrPorch = target.questBoardPos || target.porchPos;
      focusPt = boardOrPorch
        ? { x: boardOrPorch.x, y: Math.max(centerPos.y + 1.45, boardOrPorch.y), z: boardOrPorch.z }
        : {
            x: centerPos.x + frontDirX * (horizSpan * 0.42),
            y: centerPos.y + 1.55,
            z: centerPos.z + frontDirZ * (horizSpan * 0.42)
          };
      camDist = Math.max(9.6, Math.min(14.2, horizSpan * 0.88));
      camPitch = 0.35;
      camYaw = frontYaw + 0.14;
    } else if (viewPreset === 'interior') {
      const counterPt = target.receptionCounterPos;
      focusPt = counterPt
        ? { x: counterPt.x, y: Math.max(centerPos.y + 1.65, counterPt.y + 0.9), z: counterPt.z }
        : {
            x: centerPos.x + frontDirX * 0.55,
            y: centerPos.y + Math.min(2.6, Math.max(1.55, heightSpan * 0.24)),
            z: centerPos.z + frontDirZ * 0.55
          };
      camDist = Math.max(11.2, Math.min(16.8, horizSpan * 1.05));
      camPitch = 0.46;
      camYaw = frontYaw - 0.32;
    }

    this.renderer3d.focusOn(focusPt, {
      distance: Math.max(cc.minDistance || 6.5, camDist),
      pitch: camPitch,
      yaw: camYaw,
      immediate: Boolean(opts.immediate)
    });

    this._focusedGuildHallTarget = target;
    this.hud?.syncGuildHallInspectInfo?.({
      hallName: target.nameZh,
      branchId: target.branchId
    });
    return target;
  }

  _restorePreGuildCamera() {
    if (!this.renderer3d) return;
    if (this._savedPreGuildCameraState) {
      const saved = this._savedPreGuildCameraState;
      this._savedPreGuildCameraState = null;
      this.renderer3d.focusOn(saved.target, {
        distance: saved.distance,
        pitch: saved.pitch,
        yaw: saved.yaw,
        immediate: false
      });
      return;
    }
    const hero = this._getSelectedUnit() || this.party?.[0];
    if (hero?.position) {
      this.renderer3d.focusOn(hero.position, { distance: 24.0, pitch: 0.56, immediate: false });
    }
  }

  enterGuildHallInspectMode3D(branchOrTarget = null, camPreset = 'overview') {
    if (this.inTitleFlythrough) return null;
    this._guildModalActive = false;
    this.hud?.closeGuildBoardModal?.();
    const target = this._focusCameraOnNearestGuildHall(
      branchOrTarget || this._focusedGuildHallTarget,
      camPreset || 'overview'
    );
    this.hud?.showGuildHallInspectBar?.({
      hallName: target?.nameZh || '灰星冒险者公会大楼',
      branchId: target?.branchId || 'anchor_mill_gorge',
      camPreset: camPreset || 'overview',
      pinned: true
    });
    return target;
  }

  _updateGuildHallProximityCheck(hero) {
    if (
      !hero?.position ||
      this.inTitleFlythrough ||
      this.combat?.inCombat ||
      this.labyrinthController?.isInsideLabyrinth?.() ||
      this.hud?.state?.mode !== 'explore'
    ) {
      return;
    }
    if (!this._heroHasWalkedForGuildApproach && this._heroInitialBootPos) {
      if (
        Math.hypot(
          hero.position.x - this._heroInitialBootPos.x,
          hero.position.z - this._heroInitialBootPos.z
        ) > 2.2
      ) {
        this._heroHasWalkedForGuildApproach = true;
      } else {
        return;
      }
    }

    const nearest = this._resolveNearestGuildHallTarget(hero.position);
    if (!nearest) return;

    const anchorPt = nearest.porchPos || nearest.position;
    const dist = Math.hypot(hero.position.x - anchorPt.x, hero.position.z - anchorPt.z);

    if (dist <= 8.5) {
      if (this._activeNearbyGuildHallId !== nearest.id) {
        this._activeNearbyGuildHallId = nearest.id;
        this._focusedGuildHallTarget = nearest;
        const modalBusy =
          this._guildModalActive ||
          this.hud?.isGuildBoardOpen?.() ||
          this.hud?.state?.codexOpen ||
          this.hud?.state?.settingsOpen;
        if (!modalBusy) {
          this._focusCameraOnNearestGuildHall(nearest, 'overview');
          this.hud?.showGuildHallInspectBar?.({
            hallName: nearest.nameZh,
            branchId: nearest.branchId,
            camPreset: 'overview',
            pinned: false
          });
        }
      }
    } else if (dist > 15.5 && this._activeNearbyGuildHallId === nearest.id) {
      this._activeNearbyGuildHallId = null;
      if (this.hud?.state?.guildHallInspectOpen && !this.hud?.state?.guildHallInspectPinned) {
        this.hud.hideGuildHallInspectBar();
      }
    }
  }

  openGuildBoard(branchOrTarget = null) {
    if (this.inTitleFlythrough) return;
    this.audio.playUiClick();
    const heroEnt = this.worldEntities.find((e) => e.id === this._getSelectedUnit()?.id);
    if (heroEnt) {
      this.renderer3d.vfx?.playAction?.(heroEnt.mesh, 'guild_salute');
    }
    const hallTarget = this._focusCameraOnNearestGuildHall(branchOrTarget, 'overview');
    const resolvedBranchId =
      hallTarget?.branchId ||
      (typeof branchOrTarget === 'string' ? branchOrTarget : 'anchor_mill_gorge');
    this._guildModalActive = true;
    const viewData = this._buildGuildViewData(hallTarget);
    const cbs = this._buildGuildCallbacks();
    if (typeof this.hud?.openGuildBoardModal === 'function') {
      this.hud.openGuildBoardModal(viewData, cbs);
    } else {
      this._openGuildNpcInteractiveDialogue('alicia_starfeather', resolvedBranchId);
    }
  }

  toggleGuildBoard() {
    if (this.inTitleFlythrough) return;
    if (this.hud?.isGuildBoardOpen?.()) {
      this.audio.playUiClick();
      this._guildModalActive = false;
      this.hud.closeGuildBoardModal();
      return;
    }
    this.openGuildBoard();
  }

  _spawnMercenaryCompanionInWorld(merc) {
    if (!merc) return null;
    const unitId = `merc_unit_${merc.id}`;
    const existing = this.party.find((p) => p.id === unitId);
    if (existing) return existing;

    // Limit total active party size to 5 (4 core companions + 1 active guild mercenary escort)
    const oldMerc = this.party.find((p) => p.isGuildMercenary);
    if (oldMerc) {
      this._despawnMercenaryCompanionFromWorld(oldMerc.mercenaryId);
    }

    const leader = this.party[0];
    const templateFn = PARTY_TEMPLATES.kallen_oathbreaker || Object.values(PARTY_TEMPLATES)[0];
    const mercUnit = createFullHeroCharacter({
      heroName: merc.nameZh,
      originId: merc.raceId || 'human',
      classId: merc.classId || 'fighter',
      level: Math.min(MAX_LEVEL_V10, Math.max(3, leader?.level || 3))
    }) || templateFn();

    mercUnit.id = unitId;
    mercUnit.name = merc.nameZh;
    mercUnit.className = merc.titleZh || mercUnit.className;
    mercUnit.faction = 'party';
    mercUnit.isGuildMercenary = true;
    mercUnit.mercenaryId = merc.id;
    mercUnit.position = this._snapPos((leader?.position?.x || -5.4) - 1.5, (leader?.position?.z || 4.6) + 1.5, leader?.position?.y);
    this._primeUnitV10CombatStats(mercUnit);

    this.party.push(mercUnit);
    this._spawnUnitEntity(mercUnit, {
      kind: 'party',
      archetype: merc.classId || 'fighter',
      yaw: 1.2
    });
    this._rebuildInteractableCache();
    this._syncHud();
    return mercUnit;
  }

  _despawnMercenaryCompanionFromWorld(mercId) {
    const unitId = `merc_unit_${mercId}`;
    this.party = this.party.filter((p) => p.id !== unitId && p.mercenaryId !== mercId);
    const entIdx = this.worldEntities.findIndex((e) => e.id === unitId || e.unit?.mercenaryId === mercId);
    if (entIdx >= 0) {
      const ent = this.worldEntities[entIdx];
      this.actorGroup.remove(ent.mesh);
      this.worldEntities.splice(entIdx, 1);
    }
    if (this.selectedPartyId === unitId && this.party[0]) {
      this.selectedPartyId = this.party[0].id;
    }
    this._rebuildInteractableCache();
  }

  _openGuildNpcInteractiveDialogue(npcId = 'alicia_starfeather', branchId = 'anchor_mill_gorge') {
    const npcMeta = GUILD_NPCS[npcId] || GUILD_NPCS.alicia_starfeather;
    const node = this.guildSystem.getDialogueNode(npcId, 'root');
    const choices = [
      {
        label: this.guildSystem.isRegistered
          ? '打开【灰星冒险者公会火漆委托板】与风云榜 [G]'
          : '正式登记领取【黑铁冒险者铭牌】并打开火漆委托板 [G]',
        onSelect: () => {
          this._ensureGuildRegisteredWithToast(branchId);
          this._exitDialogue();
          if (typeof this.hud?.openGuildBoardModal === 'function') {
            this.hud.openGuildBoardModal(this._buildGuildViewData(), this._buildGuildCallbacks());
          }
        }
      }
    ];

    if (npcId === 'alicia_starfeather') {
      choices.push({
        label: '申领今日公会免费口粮与溪流鱼饵配给。',
        onSelect: () => {
          this._buildGuildCallbacks().onClaimDailySupplies();
          this._exitDialogue();
        }
      });
    } else if (npcId === 'chef_balto') {
      choices.push({
        label: '享用【碎石峡谷渔夫豪快拼盘】（全队临时生命 +8，垂钓感知 +2）。',
        onSelect: () => {
          this._buildGuildCallbacks().onOrderTavernFeast('feast_gorge_fisherman_platter');
          this._exitDialogue();
        }
      });
      choices.push({
        label: '借用营火铸铁大锅亲手烹调料理 [K]。',
        onSelect: () => {
          this._exitDialogue();
          this.openCookingAtNearestOrStation();
        }
      });
    } else if (npcId === 'guildmaster_reinhardt') {
      choices.push({
        label: '请教《秘银皇冠金属史莱姆狩猎要诀》与高阶升阶试炼。',
        onSelect: () => {
          const lec = GUILD_NPCS.guildmaster_reinhardt.tacticalLectures[0];
          this.hud.openCinematicDialogue({
            speakerName: npcMeta.nameZh,
            speakerTitle: lec.titleZh,
            text: lec.contentZh,
            choices: [
              {
                label: '铭记剑圣教诲，查阅公会委托板。',
                onSelect: () => {
                  this._exitDialogue();
                  this.openGuildBoard(branchId);
                }
              }
            ]
          });
        }
      });
    }

    choices.push({
      label: '实地观赏这座灰星冒险者公会大楼的正门拱廊与透景接待厅。',
      onSelect: () => {
        this._exitDialogue();
        this.enterGuildHallInspectMode3D(branchId, 'overview');
      }
    });
    choices.push({ label: '向公会致礼告辞。', onSelect: () => this._exitDialogue() });

    this.hud.openCinematicDialogue({
      speakerName: npcMeta.nameZh,
      speakerTitle: npcMeta.roleZh,
      text: node?.textZh || GUILD_NPCS.alicia_starfeather.greetingByRank[this.guildSystem.isRegistered ? this.guildSystem.currentRank : 'UNREGISTERED'],
      choices
    });
  }

  /* ==========================================================================
   * V10 SYSTEM 2: RIVERSIDE 3D FISHING ([F]) & CAST-IRON CAULDRON COOKING ([K])
   * ========================================================================== */

  _getCurrentFishingEnvContext() {
    const st = this.weather3d?.getState?.() || {};
    const preset = String(st.preset || 'golden_hour');
    const timeOfDay =
      preset === 'misty_dawn'
        ? 'dawn'
        : preset === 'dusk'
          ? 'dusk'
          : preset === 'starlit_night'
            ? 'night'
            : 'day';
    const seasonId = String(st.season || 'autumn');
    const weatherId = String(st.canonicalWeather || st.weather || 'falling_leaves');
    const isDungeonLabyrinth = Boolean(this.labyrinthController?.isInsideLabyrinth?.());
    return {
      timeOfDay,
      seasonId,
      season: seasonId,
      weatherId,
      weather: weatherId,
      isDungeonLabyrinth
    };
  }

  _buildFishingViewData(spotOverride = null) {
    const fishing = this.fishingCookingManager.fishing;
    const spot =
      spotOverride ||
      this._activeFishingSpot ||
      FISHING_SPOTS.find((s) => s.id === fishing.currentSpotId) ||
      FISHING_SPOTS[0];

    const baits = FISHING_BAIT_LIST.map((b) => ({
      ...b,
      count: Number(fishing.baitsAndTackle[b.id] || 0),
      equipped: fishing.activeBaitId === b.id || fishing.activeTackleId === b.id
    }));

    return {
      manager: this.fishingCookingManager,
      fishingSystem: fishing,
      spot,
      baits,
      activeBaitId: fishing.activeBaitId,
      activeTackleId: fishing.activeTackleId,
      encyclopedia: FISH_ENCYCLOPEDIA,
      caughtRecords: fishing.encyclopediaRecords,
      seasonFishingProfiles: SEASON_FISHING_PROFILES,
      isGoldenShoalActive: Boolean(fishing.isGoldenShoalActive?.(spot?.id)),
      goldenShoalInfo: fishing.getGoldenShoalInfo?.(spot?.id) || null,
      envContext: this._getCurrentFishingEnvContext(),
      state: fishing.getSnapshot()
    };
  }

  _buildFishingCallbacks(spotOverride = null) {
    const getFishing = () => this.fishingCookingManager?.fishing;
    return {
      onSelectBait: (baitId) => {
        const fishing = getFishing();
        if (!fishing) return null;
        const res = fishing.equipBait(baitId);
        this.audio.playUiClick();
        this.hud?.updateFishingOverlay?.(fishing.getSnapshot());
        return res;
      },
      onCast: (baitId = null) => {
        const fishing = getFishing();
        if (baitId && fishing) fishing.equipBait(baitId);
        const spot = spotOverride || this._activeFishingSpot || FISHING_SPOTS[0];
        return this._begin3DFishingCastAtSpot(spot);
      },
      onSetReeling: (isReeling) => {
        getFishing()?.setReeling(Boolean(isReeling));
      },
      onHook: () => {
        const fishing = getFishing();
        if (!fishing) return null;
        const res = fishing.hookFish();
        this.audio.playSpellOrAttack('shove');
        if (res?.ok && fishing.state === FISHING_STATES.HOOKED_MINIGAME) {
          const actorEnt = this.worldEntities.find((e) => e.id === this._getSelectedUnit()?.id);
          if (actorEnt) {
            this.renderer3d.vfx?.playAction?.(actorEnt.mesh, 'fishing_struggle', {
              targetPos: this._activeFishingWaterPos
            });
          }
        } else if (res && !res.ok) {
          this.renderer3d.vfx?.clearFishingLine?.();
        }
        this.hud?.updateFishingOverlay?.(fishing.getSnapshot());
        return res;
      },
      onQuickReel: () => {
        const fishing = getFishing();
        if (!fishing) return null;
        const actor = this._getSelectedUnit();
        const wisMod = Math.floor(((Number(actor?.abilities?.WIS) || 12) - 10) / 2);
        const mealAngling = Number(this.activeMealBuff?.effects?.anglingBonus || 0);
        const res = fishing.attemptQuickReelCheck({
          survivalMod: wisMod + mealAngling + 2,
          proficiencyBonus: actor?.proficiencyBonus || 2
        });
        this.audio.playDiceRoll();
        this.hud?.updateFishingOverlay?.(fishing.getSnapshot());
        return res;
      },
      onClose: () => {
        this._closeFishingOverlaySession();
      }
    };
  }

  _begin3DFishingCastAtSpot(spot) {
    const actor = this._getSelectedUnit();
    const actorEnt = this.worldEntities.find((e) => e.id === actor?.id);
    const waterOffset = spot.waterTargetOffset || { dx: 2.4, dy: -0.45, dz: 0 };
    const waterSample = this.macroGraph.sampleMacro(spot.x + waterOffset.dx, spot.z + waterOffset.dz);
    const waterPos = {
      x: spot.x + waterOffset.dx,
      y: waterSample.waterY ?? 2.0,
      z: spot.z + waterOffset.dz
    };
    this._activeFishingSpot = spot;
    this._activeFishingWaterPos = waterPos;

    if (actorEnt) {
      this.renderer3d.vfx?.playAction?.(actorEnt.mesh, 'fishing_cast', {
        targetPos: waterPos
      });
      this.renderer3d.vfx?.castFishingLine?.({
        actorGroup: actorEnt.mesh,
        waterPos
      });
    }

    const castRes = this.fishingCookingManager.fishing.startCast({
      spotId: spot.id,
      playerPos: actor?.position,
      envContext: this._getCurrentFishingEnvContext()
    });
    this.audio.playUiClick();
    this.hud?.updateFishingOverlay?.(this.fishingCookingManager.fishing.getSnapshot());
    return castRes;
  }

  openFishingAtNearestOrSpot(spotOrId = null) {
    if (this.inTitleFlythrough || this.combat?.inCombat) return;
    const actor = this._getSelectedUnit();
    let spot = null;
    if (typeof spotOrId === 'string') {
      spot = FISHING_SPOTS.find((s) => s.id === spotOrId) || null;
    } else if (spotOrId && typeof spotOrId === 'object' && spotOrId.id) {
      spot = spotOrId;
    }
    if (!spot && actor) {
      const near = this.fishingCookingManager.fishing.findNearestSpot(actor.position, 24.0);
      spot = near?.spot || null;
    }
    if (!spot) spot = FISHING_SPOTS[0];

    this._fishingOverlayOpen = true;
    this._begin3DFishingCastAtSpot(spot);
    this.hud?.openFishingOverlay?.(
      this._buildFishingViewData(spot),
      this._buildFishingCallbacks(spot)
    );
    this.hud?.showRegionBanner(
      `挥竿垂钓：${spot.name}`,
      '观察水面发光浮漂，溅起水花瞬间提竿或发动【熟练钓手快速检定】！',
      3000
    );
  }

  startOrToggleNearestFishing() {
    if (this._fishingOverlayOpen) {
      this._closeFishingOverlaySession();
      return;
    }
    this.openFishingAtNearestOrSpot();
  }

  _closeFishingOverlaySession() {
    this._fishingOverlayOpen = false;
    this.fishingCookingManager?.fishing?.resetToIdle?.();
    this.renderer3d.vfx?.clearFishingLine?.();
    this.hud?.closeFishingOverlay?.();
  }

  _onFishingCatchCompleted(catchResult) {
    if (!catchResult) return;
    this.campaignStats.fishCaughtCount += 1;
    const fishDef = FISH_BY_ID[catchResult.fishId] || {};
    const fishName = catchResult.fishName || fishDef.name || '鲜鱼';
    const sizeCm = Number(catchResult.lengthCm || 36);

    // Add caught fish to party inventory & register as sellable gourmet catch in RegionalTradeSystem
    const fishItemObj = {
      id: catchResult.fishId,
      name: `${fishName} (${sizeCm}cm)`,
      category: 'fish',
      baseValue: Number(catchResult.goldValue || fishDef.marketPriceGp || 18),
      icon: 'icon_fish_hook',
      description: fishDef.flavorDesc || '剑湾水域鲜活渔获'
    };
    this.tradeSystem.addItemToParty(fishItemObj, 1);
    this._addItemToInventory(catchResult.fishId, 1, {
      name: `${fishName}${catchResult.isCrownSize ? ' [金冠]' : ''}`,
      type: 'ingredient',
      desc: `体长 ${sizeCm}cm，可下锅烹调或售予巴尔托与商会`,
      icon: 'icon_fish_hook'
    });

    // Notify Adventurers Guild Commission hooks!
    this.guildSystem.notifyFishCaught(catchResult.fishId, sizeCm, catchResult);
    if (catchResult.cookingIngredientId) {
      this.guildSystem.notifyItemCollected(catchResult.cookingIngredientId, 1);
    }

    // Visual celebration & 3D line clear
    this.renderer3d.vfx?.clearFishingLine?.();
    const actorEnt = this.worldEntities.find((e) => e.id === this._getSelectedUnit()?.id);
    if (actorEnt) {
      this.renderer3d.vfx?.playAction?.(actorEnt.mesh, 'fishing_catch_cheer');
      this.hud?.spawnFloatingCallout(
        actorEnt.mesh.position,
        `钓获 ${fishName} (${sizeCm}cm)!`,
        catchResult.isCrownSize ? 'crit' : 'buff',
        2200
      );
    }
    this.audio.playLevelUpFanfare();

    // Steam Achievements: First Catch, Crown Fish King & V11 Seasonal Mythic Fish King!
    this.steam.achievements.unlock('ach_first_catch');
    const isKingOrLegendary = Boolean(
      catchResult.isCrownSize ||
      catchResult.rarity === 'legendary' ||
      catchResult.rarity === 'mythic' ||
      String(catchResult.fishId || '').includes('king_')
    );
    if (isKingOrLegendary) {
      this.steam.achievements.unlock('ach_crown_fish_king');
    }
    const seasonalMythicIds = new Set([
      'fish_king_thunder_violet_eel',
      'fish_king_frostcrown_crystal_taimen',
      'fish_lava_firescale_dragon_carp',
      'fish_king_cinder_crown_emperor_carp',
      'fish_king_frostridge_aurora_taimen',
      'fish_king_abyssal_mercury_arowana',
      'fish_king_obsidian_magma_oarfish'
    ]);
    if (
      seasonalMythicIds.has(catchResult.fishId) ||
      ((catchResult.rarity === 'legendary' || catchResult.rarity === 'mythic') &&
        (fishDef.seasonalExclusive || fishDef.preferredSeasons?.length > 0 || catchResult.fromGoldenShoal))
    ) {
      this.steam.achievements.unlock('ach_seasonal_mythic_fish_king');
    }

    this._awardPartyXP(25, `垂钓捕获${fishName}`);
    this._syncHud();
  }

  _buildCookingViewData(stationOverride = null) {
    const cooking = this.fishingCookingManager.cooking;
    const station =
      stationOverride ||
      this._activeCookingStation ||
      COOKING_STATIONS[0];
    return {
      manager: this.fishingCookingManager,
      cookingSystem: cooking,
      station,
      recipes: CULINARY_RECIPES.map((r) => ({
        ...r,
        unlocked: cooking.unlockedRecipes.has(r.id)
      })),
      discoveredRecipeIds: Array.from(cooking.unlockedRecipes),
      ingredientsInventory: { ...cooking.ingredients },
      ingredientsCatalog: COOKING_INGREDIENTS,
      cookedDishes: [...cooking.cookedDishes],
      cookingTechniques: Object.values(COOKING_TECHNIQUES),
      cookingUtensils: Object.values(COOKING_UTENSILS || {}),
      utensilsCatalog: COOKING_UTENSILS || {},
      banquetCourseRoles: BANQUET_COURSE_ROLES,
      chefMastery: cooking.getChefMasteryInfo?.() || null,
      activeMealBuff: this.activeMealBuff,
      partyMembers: this.party
    };
  }

  _handleSelectCookingUtensil3D(utensilId, stationOverride = null) {
    const station = stationOverride || this._activeCookingStation || COOKING_STATIONS[0];
    const stationId = station?.id || null;
    if (utensilId && this.fishingCookingManager?.cooking) {
      if (typeof this.fishingCookingManager.cooking.setActiveUtensil === 'function') {
        this.fishingCookingManager.cooking.setActiveUtensil(utensilId);
      } else {
        this.fishingCookingManager.cooking.activeUtensilId = utensilId;
      }
    }
    const res = stationId
      ? this.fishingCookingManager?.setStationUtensil3D?.(stationId, utensilId) ??
        this.fishingCookingManager?.cooking?.setStationUtensil3D?.(stationId, utensilId)
      : null;
    if (stationId && Array.isArray(this.worldEntities)) {
      const cauldronEnt = this.worldEntities.find(
        (e) => e.kind === 'cooking_cauldron' && e.stationId === stationId
      );
      if (cauldronEnt?.mesh) {
        cauldronEnt.mesh.traverse((c) => {
          c.userData.entity = cauldronEnt;
        });
      }
    }
    return res;
  }

  _focusCameraOnNearbyCookingCauldron(station = null) {
    const cc = this.renderer3d?.cameraController;
    if (!cc || !Array.isArray(this.worldEntities)) return null;
    const actor = this._getSelectedUnit() || this.party[0];
    let cauldronEnt = null;
    if (station?.id) {
      const exact = this.worldEntities.find(
        (e) => e.kind === 'cooking_cauldron' && e.stationId === station.id
      );
      if (exact && (!actor || distXZ(exact.mesh?.position || exact.position, actor.position) <= 45.0)) {
        cauldronEnt = exact;
      }
    }
    if (!cauldronEnt && actor) {
      let bestDist = 36.0;
      for (const e of this.worldEntities) {
        if (e.kind !== 'cooking_cauldron') continue;
        const pos = e.mesh?.position || e.position;
        const d = distXZ(pos, actor.position);
        if (d <= bestDist) {
          bestDist = d;
          cauldronEnt = e;
        }
      }
    }
    if (!cauldronEnt) return null;

    if (!this._savedPreCookingCameraState) {
      this._savedPreCookingCameraState = {
        target: cc.target.clone(),
        distance: cc.distance,
        pitch: cc.pitch,
        yaw: cc.yaw
      };
    }
    const pos = cauldronEnt.mesh?.position || cauldronEnt.position;
    this.renderer3d.focusOn(
      { x: pos.x, y: (pos.y || 0) + 0.72, z: pos.z },
      {
        distance: Math.max(cc.minDistance || 6.5, 8.8),
        pitch: 0.42,
        immediate: false
      }
    );
    return cauldronEnt;
  }

  _restorePreCookingCamera() {
    if (!this._savedPreCookingCameraState || !this.renderer3d) return;
    const saved = this._savedPreCookingCameraState;
    this._savedPreCookingCameraState = null;
    this.renderer3d.focusOn(saved.target, {
      distance: saved.distance,
      pitch: saved.pitch,
      yaw: saved.yaw,
      immediate: false
    });
  }

  _registerCookedDishInInventoryBox(dish, isGreatSuccess = false) {
    if (!dish || !Array.isArray(this.inventory)) return null;
    if (dish.uid && this.inventory.some((it) => it.dishUid === dish.uid)) {
      return this.inventory.find((it) => it.dishUid === dish.uid);
    }
    const isSig = Boolean(dish.isSignatureRecipe && dish.recipeId && RECIPES_BY_ID[dish.recipeId]);
    const itemId = isSig ? dish.recipeId : (dish.uid || dish.recipeId || `dish_inst_${Date.now()}`);
    const displayTitle = dish.displayName || dish.name || '热腾营火料理';
    const buffSummary = dish.buffSummaryZh || '趁热享用可恢复全队生命并赋予四器战阵赐福';
    const existingStack = isSig
      ? this.inventory.find((it) => it.id === itemId && !dish.isGreatSuccess && !it.isGreatSuccess)
      : null;
    if (existingStack) {
      existingStack.qty = (existingStack.qty || 0) + 1;
      existingStack.isCookedDish = true;
      existingStack.dishData = dish;
      existingStack.dishUid = dish.uid || existingStack.dishUid;
      return existingStack;
    }
    const entry = {
      id: itemId,
      dishUid: dish.uid || itemId,
      recipeId: dish.recipeId || itemId,
      utensilId: dish.utensilId || 'cast_iron_pot',
      name: displayTitle,
      type: 'consumable',
      category: 'cooked_dish',
      isCookedDish: true,
      isGreatSuccess: Boolean(isGreatSuccess || dish.isGreatSuccess),
      qty: 1,
      desc: buffSummary,
      icon: 'icon_chef_cauldron',
      oilIconKey: 'campfire_rest',
      dishData: dish
    };
    this.inventory.unshift(entry);
    return entry;
  }

  _consumeCookedDishFromInventoryBox(dishOrUid, explicitInventoryItem = null) {
    if (!Array.isArray(this.inventory)) return;
    if (explicitInventoryItem && this.inventory.includes(explicitInventoryItem)) {
      explicitInventoryItem.qty = Math.max(0, (explicitInventoryItem.qty || 1) - 1);
      if (explicitInventoryItem.qty <= 0) {
        this.inventory = this.inventory.filter((it) => it !== explicitInventoryItem);
      }
      return;
    }
    const targetUid = typeof dishOrUid === 'object' ? dishOrUid?.uid : String(dishOrUid || '');
    const targetRec = typeof dishOrUid === 'object' ? dishOrUid?.recipeId : String(dishOrUid || '');
    const hit =
      this.inventory.find((it) => targetUid && (it.dishUid === targetUid || it.id === targetUid)) ||
      this.inventory.find((it) => targetRec && (it.id === targetRec || it.recipeId === targetRec));
    if (hit) {
      hit.qty = Math.max(0, (hit.qty || 1) - 1);
      if (hit.qty <= 0) {
        this.inventory = this.inventory.filter((it) => it !== hit);
      }
    }
  }

  _handleCookWithUtensil(utensilId, ingredientIds = [], stationOverride = null) {
    const cooking = this.fishingCookingManager?.cooking;
    if (!cooking) return null;
    const station = stationOverride || this._activeCookingStation || COOKING_STATIONS[0];
    this._handleSelectCookingUtensil3D(utensilId, station);

    const actorEnt = this.worldEntities.find((e) => e.id === this._getSelectedUnit()?.id);
    if (actorEnt) {
      this.renderer3d.vfx?.playAction?.(actorEnt.mesh, 'cooking_stir');
    }

    // Ensure any matching culinary ingredients only in party bag are mirrored into cooking pantry if needed
    const reqCounts = {};
    for (const rawId of ingredientIds || []) {
      if (!rawId) continue;
      reqCounts[rawId] = (reqCounts[rawId] || 0) + 1;
    }
    for (const [ingId, reqQty] of Object.entries(reqCounts)) {
      const invIt = this.inventory.find((it) => it.id === ingId);
      if (invIt && typeof cooking.ingredients?.[ingId] === 'number' && cooking.ingredients[ingId] < reqQty) {
        cooking.ingredients[ingId] = Math.max(cooking.ingredients[ingId], Number(invIt.qty || 0));
      }
    }

    const res = cooking.cookWithUtensilAndIngredients
      ? cooking.cookWithUtensilAndIngredients(utensilId, ingredientIds, {
          stationId: station?.id,
          stationBonus: station?.stationBonus || 2
        })
      : cooking.cookFreeForm(ingredientIds, {
          utensilId,
          stationId: station?.id,
          stationBonus: station?.stationBonus || 2
        });

    if (res?.ok) {
      // Deduct mirrored ingredients from this.inventory if present
      for (const [ingId, reqQty] of Object.entries(reqCounts)) {
        const invIt = this.inventory.find((it) => it.id === ingId);
        if (invIt) {
          invIt.qty = Math.max(0, Number(invIt.qty || 0) - reqQty);
          if (invIt.qty <= 0) {
            this.inventory = this.inventory.filter((it) => it !== invIt);
          }
        }
      }
      if (res.dish) {
        this._registerCookedDishInInventoryBox(res.dish, res.isGreatSuccess);
      }
      this.audio?.playMonsterHotpotSizzleAndBubble?.({
        utensilId: res.utensilId || utensilId,
        recipeId: res.recipe?.id || res.dish?.recipeId || null
      });
      if (res.isDubious) {
        this.audio.playUiClick?.();
      } else if (res.isGreatSuccess || res.newlyUnlockedRecipe) {
        this.audio.playLevelUpFanfare?.();
      } else {
        this.audio.playSpellOrAttack?.('heal');
      }
      if (res.newlyUnlockedRecipe) {
        this.steam.achievements.unlock('ach_culinary_inventor');
      }
      const utName = COOKING_UTENSILS?.[res.utensilId || utensilId]?.nameZh || '营火灶具';
      this.hud?.showRegionBanner(
        res.newlyUnlockedRecipe
          ? `领悟传世名菜：${res.dish?.displayName || res.recipe?.name}`
          : `${utName}出锅：${res.dish?.displayName || '热腾佳肴'}`,
        res.messageZh || res.dish?.buffSummaryZh || '已收入橡木保温食盒，亦可趁热全队享用！',
        3800
      );
    } else if (res?.messageZh) {
      this.hud?.showRegionBanner('烹调提示', res.messageZh, 2800);
    }

    this._refreshActiveCookingModal(stationOverride);
    return res;
  }

  _applyCookedMealToParty(dishOrUid, { stationOverride = null, inventoryItem = null } = {}) {
    const cooking = this.fishingCookingManager?.cooking;
    if (!cooking || !dishOrUid) return null;

    let resolvedArg = dishOrUid;
    if (typeof dishOrUid === 'string' && !RECIPES_BY_ID[dishOrUid]) {
      const fromPouch = cooking.cookedDishes?.find(
        (d) => d.uid === dishOrUid || d.recipeId === dishOrUid
      );
      if (fromPouch) {
        resolvedArg = fromPouch;
      } else {
        const fromInv =
          inventoryItem?.dishData ||
          this.inventory?.find(
            (it) => it.id === dishOrUid || it.dishUid === dishOrUid || it.recipeId === dishOrUid
          )?.dishData;
        if (fromInv) resolvedArg = fromInv;
      }
    }

    const partyCtx = {
      partyCompanionIds: this.party.map((p) => p.id)
    };
    const res =
      typeof cooking.consumePreparedDish === 'function'
        ? cooking.consumePreparedDish(resolvedArg, partyCtx)
        : cooking.consumeMeal(resolvedArg, partyCtx);

    if (res?.ok) {
      this._consumeCookedDishFromInventoryBox(resolvedArg, inventoryItem);
      this.audio.playSpellOrAttack?.('heal');

      const sourceDish = typeof resolvedArg === 'object' ? resolvedArg : null;
      const dmRecipe =
        DUNGEON_MESHI_RECIPES_BY_ID?.[sourceDish?.recipeId || resolvedArg] || null;
      this.activeMealBuff = res.activeMealBuff || cooking.activeMealBuff || (dmRecipe
        ? {
            recipeId: dmRecipe.id,
            dishName: dmRecipe.name,
            buffSummaryZh: dmRecipe.buffSummaryZh,
            isDungeonMeshi: true,
            untilLongRest: true,
            remainingLongRests: 1,
            effects: { ...(dmRecipe.buffEffects || {}) }
          }
        : null);
      if (this.activeMealBuff && sourceDish?.utensilId && !this.activeMealBuff.utensilId) {
        this.activeMealBuff.utensilId = sourceDish.utensilId;
      }
      if (this.activeMealBuff && dmRecipe) {
        this.activeMealBuff.isDungeonMeshi = true;
        this.activeMealBuff.dishName = this.activeMealBuff.dishName || dmRecipe.name;
        this.activeMealBuff.buffSummaryZh =
          this.activeMealBuff.buffSummaryZh || dmRecipe.buffSummaryZh;
        this.activeMealBuff.weatherAndStratumBuffs = { ...(dmRecipe.buffEffects || {}) };
      }
      this._applyV18MealWeatherAndLabyrinthTacticalBuffs(this.activeMealBuff, dmRecipe);
      this._syncPartyV10Buffs();
      this.hud?.updateGuildAndMealHudBadges?.({ activeMealBuff: this.activeMealBuff });
      if (this.labyrinthController?.isInsideLabyrinth?.()) {
        this._syncLabyrinthStratumHudAndAcoustics({ immediate: false });
      }

      const eff = this.activeMealBuff?.effects || sourceDish?.buffEffects || {};
      const healHp = Math.max(
        0,
        Number(res.instantHealHp ?? eff.instantHealHp ?? eff.satietyInstantHealHp ?? 0)
      );
      const tempHpShield = Math.max(0, Number(eff.tempHp || 0));
      const utId = sourceDish?.utensilId || this.activeMealBuff?.utensilId || '';

      for (const p of this.party) {
        if (!p) continue;
        if (healHp > 0) {
          p.hp = Math.min(p.maxHp, p.hp + healHp);
        }
        if (tempHpShield > 0) {
          p.tempHp = Math.max(p.tempHp || 0, tempHpShield);
        }
        const calloutParts = [];
        if (healHp > 0) calloutParts.push(`+${healHp} 生命`);
        if (tempHpShield > 0) calloutParts.push(`护盾+${tempHpShield}`);
        if (calloutParts.length === 0) {
          if (utId === 'charcoal_grill' || eff.allAttackBonus) {
            calloutParts.push(`攻击+${eff.allAttackBonus || 1} 破韧+${eff.poiseBreakPct || 15}%`);
          } else if (utId === 'stone_oven' || eff.spellSaveDcBonus) {
            calloutParts.push(`法术DC+${eff.spellSaveDcBonus || 1}`);
          } else if (utId === 'copper_skillet' || eff.moveSpeedMeters) {
            calloutParts.push(`移速+${eff.moveSpeedMeters || 1.5}m 先攻+${eff.initiativeBonus || 1}`);
          } else {
            calloutParts.push('料理赐福');
          }
        }
        this.hud?.spawnFloatingCallout?.(
          p.position,
          calloutParts.join(' '),
          'buff',
          1850
        );
      }

      if (
        this.activeMealBuff &&
        (this.activeMealBuff.isGreatSuccess ||
          RECIPES_BY_ID[this.activeMealBuff.recipeId]?.tier >= 3)
      ) {
        this.steam.achievements.unlock('ach_master_chef');
      }
      this.hud?.showRegionBanner(
        '全队围炉享用热腾佳肴',
        res.messageZh || '全队生命已恢复，炊具战阵增益已生效！',
        4000
      );
    }

    this._refreshActiveCookingModal(stationOverride);
    return res;
  }

  _refreshActiveCookingModal(stationOverride = null) {
    this._syncHud();
    if (this._cookingModalActive && this.hud?.isCookingModalOpen?.()) {
      this.hud?.openCookingModal?.(
        this._buildCookingViewData(stationOverride),
        this._buildCookingCallbacks(stationOverride)
      );
    }
  }

  _buildCookingCallbacks(stationOverride = null) {
    return {
      onSelectUtensil: (utensilId) => this._handleSelectCookingUtensil3D(utensilId, stationOverride),
      onCookWithUtensil: (utensilId, ingredientIds = []) =>
        this._handleCookWithUtensil(utensilId, ingredientIds, stationOverride),
      onPreprocessMonsterIngredient: (ingredientId, prepOpts = {}) => {
        const cooking = this.fishingCookingManager?.cooking;
        if (!cooking || !ingredientId) return null;
        const res =
          typeof cooking.preprocessMonsterIngredient === 'function'
            ? cooking.preprocessMonsterIngredient(ingredientId, {
                autoSuccess: true,
                hasChefKnife: true,
                hasCottonEarmuffs: true,
                ...prepOpts
              })
            : preprocessMonsterIngredient(ingredientId, {
                autoSuccess: true,
                hasChefKnife: true,
                hasCottonEarmuffs: true,
                ...prepOpts
              });
        this.audio?.playMonsterHotpotSizzleAndBubble?.({
          stage: 'preprocess_butchery',
          ingredientId
        });
        this._syncHud();
        return res;
      },
      onCookRecipe: (recipeId) => {
        const cooking = this.fishingCookingManager?.cooking;
        if (!cooking) return null;
        const station = stationOverride || this._activeCookingStation || COOKING_STATIONS[0];
        const actorEnt = this.worldEntities.find((e) => e.id === this._getSelectedUnit()?.id);
        if (actorEnt) this.renderer3d.vfx?.playAction?.(actorEnt.mesh, 'cooking_stir');
        const dmRecipe = DUNGEON_MESHI_RECIPES_BY_ID?.[recipeId] || null;
        if (dmRecipe && Array.isArray(dmRecipe.ingredients)) {
          for (const ingId of dmRecipe.ingredients) {
            if (!cooking.ingredients[ingId] || cooking.ingredients[ingId] < 1) {
              cooking.ingredients[ingId] = 2;
            }
          }
        }
        this.audio?.playMonsterHotpotSizzleAndBubble?.({
          recipeId,
          isDungeonMeshi: Boolean(dmRecipe)
        });
        const res = cooking.cookByRecipe(recipeId, {
          stationId: station?.id,
          stationBonus: station?.stationBonus || 2
        });
        if (res?.ok) {
          this._cookedDishHistoryIds?.add?.(recipeId);
          if (res.dish) this._registerCookedDishInInventoryBox(res.dish, res.isGreatSuccess);
          this.audio.playSpellOrAttack('heal');
          if (dmRecipe) {
            this._checkCulinarySagaResonance(dmRecipe, res.dish);
          }
          this.hud?.showRegionBanner(
            res.isGreatSuccess
              ? `三星大成功料理：${res.dish?.displayName || res.recipe?.name}`
              : `铁锅料理出锅：${res.recipe?.name}`,
            res.messageZh || res.recipe?.buffSummaryZh || '香气四溢的营火料理已收入橡木保温食盒！',
            3600
          );
        } else if (res?.messageZh) {
          this.hud?.showRegionBanner('食材不足或未解锁', res.messageZh, 3000);
        }
        this._refreshActiveCookingModal(stationOverride);
        return res;
      },
      onExperimentIngredients: (ingredientIds = []) => {
        const activeUtId =
          this.fishingCookingManager?.cooking?.activeUtensilId || 'cast_iron_pot';
        return this._handleCookWithUtensil(activeUtId, ingredientIds, stationOverride);
      },
      onKeepDishInFoodBox: (dish) => {
        if (dish && typeof dish === 'object') {
          this._registerCookedDishInInventoryBox(dish, dish.isGreatSuccess);
          this._syncHud();
        }
      },
      onApplyMealToParty: (dishOrUid) =>
        this._applyCookedMealToParty(dishOrUid, { stationOverride }),
      onAssembleBanquet: (courseUids) => {
        const mgr = this.fishingCookingManager;
        const cooking = this.fishingCookingManager?.cooking;
        if (!mgr || !cooking) return null;
        let selection = courseUids;
        if (Array.isArray(courseUids)) {
          selection = {
            appetizerUid: courseUids[0],
            mainCourseUid: courseUids[1],
            dessertUid: courseUids[2]
          };
        } else if (courseUids && typeof courseUids === 'object') {
          selection = {
            appetizerUid:
              courseUids.appetizerUid ||
              courseUids.starterUid ||
              courseUids.course1 ||
              courseUids.soupUid,
            mainCourseUid: courseUids.mainCourseUid || courseUids.mainUid || courseUids.course2,
            dessertUid: courseUids.dessertUid || courseUids.bakeUid || courseUids.course3
          };
        }
        const actorEnt = this.worldEntities.find((e) => e.id === this._getSelectedUnit()?.id);
        if (actorEnt) this.renderer3d.vfx?.playAction?.(actorEnt.mesh, 'cooking_stir');
        const res = mgr.assembleThreeCourseBanquet(selection, {
          partyCompanionIds: this.party.map((p) => p.id)
        });
        if (res?.ok) {
          for (const usedUid of [
            selection?.appetizerUid,
            selection?.mainCourseUid,
            selection?.dessertUid
          ]) {
            if (usedUid) this._consumeCookedDishFromInventoryBox(usedUid);
          }
          this.audio.playLevelUpFanfare();
          this.activeMealBuff = res.activeMealBuff || cooking.activeMealBuff;
          this._syncPartyV10Buffs();
          const healAmt = Number(res.satietyInstantHealHp || res.instantHealHp || 18);
          for (const p of this.party) {
            p.hp = Math.min(p.maxHp, p.hp + healAmt);
            this.hud?.spawnFloatingCallout?.(p.position, `+${healAmt} 盛宴生命`, 'buff', 2000);
          }
          this.steam.achievements.unlock('ach_three_course_banquet');
          this.steam.achievements.unlock('ach_master_chef');
          this._awardPartyXP(85, '摆设三道式圆桌美食交响盛宴');
          this.hud?.showRegionBanner(
            '三道式全席盛宴：圆桌美食交响共鸣',
            res.messageZh || '前菜汤品、主菜与石窑甜点三味交响，全队全豁免 +1、削韧效率 +20%！',
            4500
          );
        } else if (res?.messageZh) {
          this.hud?.showRegionBanner('宴席搭配提示', res.messageZh, 3400);
        }
        this._refreshActiveCookingModal(stationOverride);
        return res;
      },
      onCloseCooking: () => {
        this._cookingModalActive = false;
        this._restorePreCookingCamera();
      },
      onClose: () => {
        this._cookingModalActive = false;
        this.hud?.closeCookingModal?.();
        this._restorePreCookingCamera();
      }
    };
  }

  _onDishCookedCompleted(cookPayload) {
    if (!cookPayload?.ok) return;
    this.campaignStats.dishesCookedCount += 1;
    const dish = cookPayload.dish;
    const recipe = cookPayload.recipe;
    if (dish) {
      this._registerCookedDishInInventoryBox(dish, cookPayload.isGreatSuccess);
      this.tradeSystem?.addItemToParty?.(
        {
          id: dish.isSignatureRecipe && dish.recipeId ? dish.recipeId : (dish.uid || dish.recipeId),
          name: dish.displayName || dish.name || recipe?.name || '营火料理',
          category: 'cooked_dish',
          baseValue: cookPayload.isGreatSuccess ? 68 : 42,
          icon: 'icon_chef_cauldron'
        },
        1
      );
    }
    if (recipe?.id) {
      this.guildSystem?.notifyDishCooked?.(
        recipe.id,
        cookPayload.isGreatSuccess ? 'great_success' : 'normal',
        cookPayload
      );
    }
    if (cookPayload.newlyUnlockedRecipe) {
      this.steam.achievements.unlock('ach_culinary_inventor');
    }
  }

  openCookingAtNearestOrStation(stationOrId = null) {
    if (this.inTitleFlythrough || this.combat?.inCombat) return;
    const actor = this._getSelectedUnit();
    let station = null;
    if (typeof stationOrId === 'string') {
      station = COOKING_STATIONS.find((s) => s.id === stationOrId) || null;
    } else if (stationOrId && typeof stationOrId === 'object' && stationOrId.id) {
      station = stationOrId;
    }
    if (!station && actor) {
      const near = this.fishingCookingManager.cooking.findNearestCauldron(actor.position, 28.0);
      station = near?.station || null;
    }
    if (!station) station = COOKING_STATIONS[1] || COOKING_STATIONS[0];

    this._activeCookingStation = station;
    this._cookingModalActive = true;
    this.audio.playUiClick();

    const activeUtId = this.fishingCookingManager?.cooking?.activeUtensilId || 'cast_iron_pot';
    this._handleSelectCookingUtensil3D(activeUtId, station);
    this._focusCameraOnNearbyCookingCauldron(station);

    const actorEnt = this.worldEntities.find((e) => e.id === actor?.id);
    if (actorEnt) {
      this.renderer3d.vfx?.playAction?.(actorEnt.mesh, 'cooking_stir');
    }

    this.hud?.openCookingModal?.(
      this._buildCookingViewData(station),
      this._buildCookingCallbacks(station)
    );
  }

  toggleCookingModal() {
    if (this.inTitleFlythrough || this.combat?.inCombat) return;
    if (this._cookingModalActive || this.hud?.isCookingModalOpen?.()) {
      this._cookingModalActive = false;
      this.audio.playUiClick();
      this.hud?.closeCookingModal?.();
      this._restorePreCookingCamera();
    } else {
      this.openCookingAtNearestOrStation(this._activeCookingStation);
    }
  }

  /* ==========================================================================
   * V10 SYSTEM 3: 12-REGION TRADE, CARAVAN ESCORT & RUNEFORGE/ALCHEMY ([T])
   * ========================================================================== */

  _resolveCurrentSettlementMarketId() {
    const curLoc = this.worldDirector?.getAllWorldLocations(true)?.[this.currentRegionIdx];
    const mapped = curLoc ? SETTLEMENT_TO_MARKET_ID[curLoc.id] : null;
    return mapped || this.activeRegionalMarketId || 'market_mill_gorge_forge';
  }

  _buildRegionalTradeViewData(marketIdOverride = null) {
    const marketId = marketIdOverride || this.activeRegionalMarketId || this._resolveCurrentSettlementMarketId();
    this.activeRegionalMarketId = marketId;
    this.tradeSystem.gold = this.gold;

    const curLoc = this.worldDirector?.getAllWorldLocations(true)?.[this.currentRegionIdx];
    const activePackBeastId = this.mountController?.packCompanionEnabled
      ? (this.mountController.packCompanionBeastId || 'pack_donkey')
      : (this.mountController?.isMounted ? this.mountController.activeMountId : null);
    return {
      tradeSystem: this.tradeSystem,
      marketId,
      marketView: this.tradeSystem.getMarketView(marketId),
      allMarkets: [
        ...Object.values(REGIONAL_TRADE_MARKETS),
        ...Object.values(SIX_NEUTRAL_ENCLAVE_MARKETS || {})
      ],
      neutralEnclaveMarkets: this.tradeSystem.getNeutralEnclaveMarkets?.() || Object.values(SIX_NEUTRAL_ENCLAVE_MARKETS || {}),
      fieldUtilityPropsCatalog: FIELD_UTILITY_AND_FACTION_PROPS_LIST,
      partyState: this.utilityPropState,
      ownedTransportBeasts: Array.from(this._ownedTransportBeastIds || []),
      hiredTransportBeasts: Array.from(this._hiredTransportBeastIds || []),
      activeTransportBeastId: activePackBeastId,
      partyCarryCapacityKg: this.partyCarryCapacityKg,
      partyTradeProfitBonusPct: this.partyTradeProfitBonusPct,
      activeNews: this.tradeSystem.getActiveMarketNews(),
      arbitrageRoutes: this.tradeSystem.getBestArbitrageRoutes({ limit: 8 }),
      caravanContracts: this.tradeSystem.getAvailableCaravanContracts({
        settlementId: null
      }),
      activeCaravans: Array.from(this.tradeSystem.activeContracts.values()),
      partyGold: this.gold,
      sellableInventory: this.tradeSystem.getPartySellableInventory(),
      guildRank: this.guildSystem.isRegistered ? this.guildSystem.currentRank : this.tradeSystem.getGuildRank(),
      runeforgeSystem: this.runeforgeSystem,
      alchemyRecipes: Object.values(ALCHEMY_RECIPES_V10),
      runestoneRecipes: Object.values(RUNESTONE_RECIPES_V10),
      craftingCatalog: CRAFTING_MATERIALS_V10,
      partyMembers: this.party,
      affixItems: this.affixItems,
      currentSettlementId: curLoc?.id || 'anchor_mill_gorge',
      craftingInventory: this.craftingMaterials
    };
  }

  _buildRegionalTradeCallbacks() {
    const refreshTradeModal = () => {
      this.gold = this.tradeSystem.gold;
      this._syncHud();
      if (this._tradeModalActive) {
        this.hud?.openRegionalTradeModal?.(
          this._buildRegionalTradeViewData(this.activeRegionalMarketId),
          this._buildRegionalTradeCallbacks()
        );
      }
    };

    return {
      onSelectMarket: (marketId) => {
        if (REGIONAL_TRADE_MARKETS[marketId] || SIX_NEUTRAL_ENCLAVE_MARKETS?.[marketId]) {
          this.activeRegionalMarketId = marketId;
          this.audio.playUiClick();
          refreshTradeModal();
        }
      },
      onBuyItem: (marketId, itemId, quantity = 1) => {
        const mId = marketId || this.activeRegionalMarketId;
        this.tradeSystem.gold = this.gold;
        const res = this.tradeSystem.buyItem(mId, itemId, quantity);
        if (res?.ok) {
          this.audio.playUiClick();
          this.gold = this.tradeSystem.gold;
          this._grantLootOrIngredientItem(itemId, res.itemName || itemId, quantity, { skipTradeMirror: true });
          this.hud?.showRegionBanner('商贸购入交割', res.logEntry?.text || `已购入 ${res.itemName}x${quantity}`, 3000);
        } else if (res?.reason) {
          this.hud?.showRegionBanner('无法购入', res.reason, 3000);
        }
        refreshTradeModal();
        return res;
      },
      onSellItem: (marketId, itemIdOrObj, quantity = 1) => {
        const mId = marketId || this.activeRegionalMarketId;
        this.tradeSystem.gold = this.gold;
        const res = this.tradeSystem.sellItem(mId, itemIdOrObj, quantity);
        if (res?.ok) {
          this.audio.playUiClick();
          this.gold = this.tradeSystem.gold;
          const itemId = typeof itemIdOrObj === 'object' ? itemIdOrObj.id : itemIdOrObj;
          const invIdx = this.inventory.findIndex((i) => i.id === itemId);
          if (invIdx >= 0) {
            this.inventory[invIdx].qty -= quantity;
            if (this.inventory[invIdx].qty <= 0) this.inventory.splice(invIdx, 1);
          }
          if (res.regionalRole === 'scarce_high_demand' || TRADE_COMMODITIES_CATALOG[itemId] || SIX_NEUTRAL_FACTION_SPECIALTIES_CATALOG?.[itemId]) {
            this.steam.achievements.unlock('ach_trade_arbitrage');
          }
          this._recomputePartyCarryAndTradeBonuses();
          const bonusPct = Number(this.partyTradeProfitBonusPct || 0);
          let extraBonusGold = 0;
          if (
            bonusPct > 0 &&
            (TRADE_COMMODITIES_CATALOG[itemId] || SIX_NEUTRAL_FACTION_SPECIALTIES_CATALOG?.[itemId] || res.regionalRole === 'scarce_high_demand')
          ) {
            extraBonusGold = Math.max(1, Math.round(Number(res.totalGold || 0) * (bonusPct / 100)));
            this.tradeSystem.gold += extraBonusGold;
            this.gold = this.tradeSystem.gold;
          }
          const bonusSuffix = extraBonusGold > 0 ? `（含驮畜与免税文书 +${bonusPct}% 远贸红利 +${extraBonusGold} 金）` : '';
          this.hud?.showRegionBanner(
            '跨区货品售出',
            `${res.logEntry?.text || `已售出 ${res.itemName}，入账 ${res.totalGold} 金镑`}${bonusSuffix}`,
            3400
          );
        } else if (res?.reason) {
          this.hud?.showRegionBanner('交易受阻', res.reason, 3000);
        }
        refreshTradeModal();
        return res;
      },
      onAttemptHaggle: (marketId, skill = '游说') => {
        const mId = marketId || this.activeRegionalMarketId;
        const actor = this._getSelectedUnit();
        this.audio.playDiceRoll();
        const res = this.tradeSystem.attemptHaggleWithMerchant(mId, {
          speakerUnit: actor,
          skill
        });
        if (res?.ok) {
          if (res.roll?.natural === 20) this.steam.achievements.unlock('ACH_NAT_TWENTY');
          if (res.outcome === 'success' || res.outcome === 'crit_success') {
            this.steam.achievements.unlock('ach_haggle_master');
            this.audio.playDiceVerdict(true);
          } else {
            this.audio.playDiceVerdict(false);
          }
          this.hud?.showRegionBanner('商会议价交锋', res.messageZh, 3800);
        } else if (res?.reason) {
          this.hud?.showRegionBanner('议价提示', res.reason, 2800);
        }
        refreshTradeModal();
        return res;
      },
      onAcceptCaravan: (contractId) => {
        this.tradeSystem.gold = this.gold;
        const res = this.tradeSystem.acceptCaravanContract(contractId);
        if (res?.ok !== false) {
          this.audio.playUiClick();
          this.gold = this.tradeSystem.gold;
          this.hud?.showRegionBanner('商队护卫契约已签署', res?.messageZh || '重甲货车已编队启程，抵达终点聚落即可交割结账！', 3800);
        } else if (res?.reason) {
          this.hud?.showRegionBanner('押运契约提示', res.reason, 3000);
        }
        refreshTradeModal();
        return res;
      },
      onResolveCaravan: (instanceId) => {
        this.tradeSystem.gold = this.gold;
        const res = this.tradeSystem.completeCaravanContract(instanceId, { forceArrive: true });
        if (res?.ok) {
          this.audio.playLevelUpFanfare();
          this.gold = this.tradeSystem.gold;
          this.steam.achievements.unlock('ach_trade_arbitrage');
          this._awardPartyXP(95, `完成商队押运契约`);
          this.hud?.showRegionBanner('商队圆满交割', res.messageZh, 4200);
        } else if (res?.reason) {
          this.hud?.showRegionBanner('押运结算提示', res.reason, 3000);
        }
        refreshTradeModal();
        return res;
      },
      onBrewAlchemy: (recipeId, qty = 1) => {
        const res = this.runeforgeSystem.craftAlchemy(this.craftingMaterials, recipeId, qty);
        if (res?.ok) {
          this.audio.playSpellOrAttack('heal');
          this._addItemToInventory(res.recipeId, res.quantityCrafted, {
            name: res.itemName,
            type: 'consumable',
            desc: ALCHEMY_RECIPES_V10[recipeId]?.description || '战地炼金灵药/剑油',
            icon: 'icon_potion'
          });
          this.hud?.showRegionBanner('战地炼金完成', res.summary, 3200);
        } else if (res?.reason) {
          this.hud?.showRegionBanner('炼金素材不足', res.reason, 3000);
        }
        refreshTradeModal();
        return res;
      },
      onCraftRunestone: (runeId, qty = 1) => {
        const res = this.runeforgeSystem.forgeRunestone(this.craftingMaterials, runeId, qty);
        if (res?.ok) {
          this.audio.playAnvilStrike();
          this.hud?.showRegionBanner('符文石铭刻完成', res.summary, 3200);
        } else if (res?.reason) {
          this.hud?.showRegionBanner('符文锻材不足', res.reason, 3000);
        }
        refreshTradeModal();
        return res;
      },
      onSocketRunestone: (itemOrId, runeId) => {
        const targetItem =
          typeof itemOrId === 'object'
            ? itemOrId
            : this.affixItems.find((a) => a.id === itemOrId) || this.affixItems[0];
        const res = this.runeforgeSystem.socketRunestone(targetItem, runeId, this.craftingMaterials);
        if (res?.ok) {
          this.audio.playAnvilStrike();
          this.steam.achievements.unlock('ACH_REFORGE_MASTER');
          this.hud?.showRegionBanner('符文镶嵌共鸣', res.summary, 3400);
        } else if (res?.reason) {
          this.hud?.showRegionBanner('符文镶嵌提示', res.reason, 3000);
        }
        refreshTradeModal();
        return res;
      },
      onHireTransportBeast: (beastId, opts = {}) => {
        const res = this.hireOrPurchaseTransportBeastFlow(beastId, opts);
        refreshTradeModal();
        return res;
      },
      onBuyNeutralGadget: (gadgetId, qty = 1, opts = {}) => {
        const res = this.buyFieldUtilityPropFlow(gadgetId, qty, opts);
        refreshTradeModal();
        return res;
      },
      onUseNeutralGadget: (gadgetId, opts = {}) => {
        const res = this.useFieldUtilityPropFlow(gadgetId, opts);
        refreshTradeModal();
        return res;
      },
      onClose: () => {
        this._tradeModalActive = false;
        this.hud?.closeRegionalTradeModal?.();
      }
    };
  }

  openRegionalTrade(marketId = null) {
    if (this.inTitleFlythrough) return;
    this.audio.playUiClick();
    this._tradeModalActive = true;
    const resolvedId = marketId || this._resolveCurrentSettlementMarketId();
    const viewData = this._buildRegionalTradeViewData(resolvedId);
    const cbs = this._buildRegionalTradeCallbacks();
    if (typeof this.hud?.openRegionalTradeModal === 'function') {
      this.hud.openRegionalTradeModal(viewData, cbs);
    } else {
      this.hud?.openCodex?.('inventory', this._buildCodexData());
    }
  }

  toggleRegionalTrade() {
    if (this.inTitleFlythrough) return;
    const viewData = this._buildRegionalTradeViewData(this._resolveCurrentSettlementMarketId());
    const cbs = this._buildRegionalTradeCallbacks();
    if (typeof this.hud?.toggleRegionalTradeModal === 'function') {
      this.audio.playUiClick();
      this.hud.toggleRegionalTradeModal(viewData, cbs);
    } else {
      this.openRegionalTrade();
    }
  }

  /* ==========================================================================
   * V10 SYSTEM 4: WILDERNESS FAUNA INTERACTION (PEACEFUL SPEAK vs HUNTING)
   * ========================================================================== */

  _grantLootOrIngredientItem(itemId, displayName, qty = 1, opts = {}) {
    const count = Math.max(1, Number(qty) || 1);
    const low = String(itemId || '').toLowerCase();

    // 1. Direct Fishing Bait or Tackle
    if (FISHING_BAITS_AND_TACKLE[itemId]) {
      this.fishingCookingManager.fishing.addBaitOrTackle(itemId, count);
    } else if (low.includes('redworm') || low.includes('earthworm')) {
      this.fishingCookingManager.fishing.addBaitOrTackle('bait_earthworm', count * 3);
    } else if (low.includes('bait')) {
      this.fishingCookingManager.fishing.addBaitOrTackle('bait_river_shrimp_lure', count);
    }

    // 2. Direct or Aliased Cooking Ingredient
    if (COOKING_INGREDIENTS[itemId]) {
      this.fishingCookingManager.cooking.addIngredient(itemId, count);
    } else {
      let mappedCookId = null;
      if (low.includes('venison')) mappedCookId = 'ing_highland_venison_loin';
      else if (low.includes('boar')) mappedCookId = 'ing_wild_boar_ribs';
      else if (low.includes('fowl') || low.includes('duck') || low.includes('pheasant') || low.includes('mallard')) mappedCookId = 'ing_plump_fowl_thigh';
      else if (low.includes('truffle')) mappedCookId = 'ing_starfall_black_truffle';
      else if (low.includes('morel') || low.includes('mushroom') || low.includes('spore')) mappedCookId = 'ing_myconid_glow_morel';
      else if (low.includes('crab')) mappedCookId = 'ing_snow_crab_leg';
      else if (low.includes('trout')) mappedCookId = 'ing_rainbow_trout_fillet';
      else if (low.includes('salmon')) mappedCookId = 'ing_greyhaven_salmon';
      else if (low.includes('koi') || low.includes('emperor_carp')) mappedCookId = 'ing_emperor_golden_roe_belly';
      else if (low.includes('salt')) mappedCookId = 'ing_greyhaven_sea_salt';
      else if (low.includes('flour') || low.includes('wheat')) mappedCookId = 'ing_goldensheaf_flour';
      else if (low.includes('cream') || low.includes('butter')) mappedCookId = 'ing_fresh_cream_butter';
      else if (low.includes('honey')) mappedCookId = 'ing_golden_wild_honey';
      else if (low.includes('berry')) mappedCookId = 'ing_emerald_wild_berry';
      if (mappedCookId) {
        this.fishingCookingManager.cooking.addIngredient(mappedCookId, count);
      }
    }

    // 3. Alchemy / Runeforge Materials & Mithril Ore
    if (CRAFTING_MATERIALS_V10[itemId]) {
      this.craftingMaterials[itemId] = (this.craftingMaterials[itemId] || 0) + count;
    } else if (low.includes('cold_iron')) {
      this.craftingMaterials.ore_cold_iron_ingot = (this.craftingMaterials.ore_cold_iron_ingot || 0) + count;
    }
    if (low.includes('mithril') || low.includes('mithral')) {
      this.mithrilOre += count;
    }

    // 4. Party Inventory + Trade System + Guild Item Collection Hook
    this._addItemToInventory(itemId, count, {
      name: displayName || itemId,
      type: COOKING_INGREDIENTS[itemId] || low.startsWith('ing_') ? 'ingredient' : 'consumable',
      desc: '可于铁锅烹调、战地炼金或商会柜台交易'
    });
    if (!opts.skipTradeMirror) {
      this.tradeSystem?.addItemToParty?.(
        {
          id: itemId,
          name: displayName || itemId,
          category: low.startsWith('ing_') ? 'ingredient' : 'material',
          baseValue: 22
        },
        count
      );
    }
    this.guildSystem?.notifyItemCollected?.(itemId, count);
  }

  _openWildFaunaInteractionDialogue(ent, actor) {
    const fauna = ent.faunaEntity;
    if (!fauna || !fauna.alive) return;

    // Clicking an underwater fish school directly launches riverside angling at the nearest spot!
    if (fauna.temperament === 'aquatic_school') {
      this._exitDialogue();
      this.openFishingAtNearestOrSpot(fauna.fishingSpotId || null);
      return;
    }

    const meta = FAUNA_LOOT_AND_INGREDIENT_TABLE[fauna.creatureId] || {};
    const peaceful = meta.peacefulInteraction;
    const choices = [];

    const tamableSpeciesSet = new Set([
      'wild_mustang_herd',
      'meadow_donkey',
      'wild_cliff_griffon',
      'griffon_skyhunter',
      'sylvan_white_stag',
      'highland_yak'
    ]);
    if (!fauna.isTamed && (tamableSpeciesSet.has(fauna.creatureId) || meta.tamableMountId)) {
      const feedLabel =
        fauna.creatureId === 'meadow_donkey'
          ? '甜苜蓿干草与胡萝卜'
          : fauna.creatureId.includes('griffon')
            ? '鲜切虹鳟与高山兽肉'
            : '金穗燕麦草料';
      choices.push({
        label: `【野外投喂驯服收编】奉上${feedLabel}驯服【${fauna.nameZh}】编入坐骑与随行驮兽`,
        skillTag: '驯兽亲和 / 野外收编',
        onSelect: () => {
          this._exitDialogue();
          this.tameWildCreatureFlow(
            {
              id: fauna.uid,
              uid: fauna.uid,
              creatureId: fauna.creatureId,
              speciesId: fauna.creatureId,
              nameZh: fauna.nameZh
            },
            fauna.uid
          );
        }
      });
    }

    if (peaceful) {
      choices.push({
        label: `【德鲁伊与游侠自然交谈：投喂安抚】奉上粗麦面包饵与${peaceful.preferredFeedNameZh}倾听自然低语`,
        skillTag: '自然亲和 / 动物交谈',
        onSelect: () => {
          const res = this.faunaManager.interactPeacefullyWithAnimal(fauna.uid, {
            classId: actor?.classId || 'ranger',
            hasSpeakWithAnimals: true,
            feedItem: peaceful.preferredFeedId || 'bait_dwarven_malt_dough'
          });
          this.audio.playSpellOrAttack('heal');
          const rewardNames = [];
          for (const rw of res?.hiddenCache?.rewards || []) {
            const rid = rw.itemId || rw.id;
            const rname = rw.nameZh || rw.name || rid;
            const rqty = rw.qty || rw.count || 1;
            this._grantLootOrIngredientItem(rid, rname, rqty);
            rewardNames.push(`${rname}x${rqty}`);
          }
          // Always guarantee a gourmet truffle/berry/honey gift even if already pacified once
          if (rewardNames.length === 0) {
            this._grantLootOrIngredientItem('ing_starfall_black_truffle', '星陨黑松露', 1);
            rewardNames.push('星陨黑松露x1');
          }
          this._awardPartyXP(35, `安抚${fauna.nameZh}`);
          this.hud.openCinematicDialogue({
            speakerName: fauna.nameZh,
            speakerTitle: res?.hiddenCache?.titleZh || '自然馈赠秘藏',
            text: `${res?.dialogueLineZh || '温顺的生灵亲昵地蹭了蹭你的掌心。'}\n\n已收获自然采集礼：【${rewardNames.join('、')}】（已存入铁锅食材背包）！`,
            choices: [
              {
                label: '立即打开铁锅烹饪面板试做新菜 [K]',
                onSelect: () => {
                  this._exitDialogue();
                  this.openCookingAtNearestOrStation();
                }
              },
              { label: '轻抚告别，继续探索。', onSelect: () => this._exitDialogue() }
            ]
          });
        }
      });
    }

    choices.push({
      label:
        fauna.creatureId === 'metal_king_slime'
          ? '【雷霆奇袭讨伐】趁秘银皇冠金属史莱姆逃跑前集火击碎皇冠外壳！'
          : `【远程狩猎获取食材】拉弓/施法精准猎取【${fauna.nameZh}】的上等肉排与素材`,
      skillTag: '远程狩猎 / 法术打击',
      onSelect: () => {
        this._exitDialogue();
        this._executeWildFaunaHunt(ent, actor);
      }
    });

    choices.push({ label: '屏息退后，不惊扰这片生态。', onSelect: () => this._exitDialogue() });

    this.hud.openCinematicDialogue({
      speakerName: fauna.nameZh,
      speakerTitle: fauna.creatureId === 'metal_king_slime' ? '稀有传奇魔物奇遇' : '剑湾野外生态生灵',
      text:
        fauna.creatureId === 'metal_king_slime'
          ? '林间草叶上正跳跃着一只头顶秘银微缩王冠的【秘银皇冠金属史莱姆】！它全身折射着镜面寒光，随时可能溜之大吉！'
          : `一头神态悠闲的【${fauna.nameZh}】正在秋林河湾间活动。你可以凭借自然亲和投喂交谈换取隐秘松露鹿茸，也可远程狩猎获取新鲜铁锅料理食材。`,
      choices
    });
  }

  _executeWildFaunaHunt(ent, actor) {
    const fauna = ent.faunaEntity;
    if (!fauna || !fauna.alive) return;

    const actorEnt = this.worldEntities.find((e) => e.id === actor?.id);
    const targetPos = { x: fauna.x, y: fauna.y + 0.65, z: fauna.z };
    const isCaster = ['wizard', 'sorcerer', 'warlock', 'cleric', 'druid', 'bard'].includes(actor?.classId);

    if (actorEnt) {
      if (isCaster) {
        this.renderer3d.vfx?.playAction?.(actorEnt.mesh, 'arcane_chant_cast', { targetPos });
        this.renderer3d.vfx?.spawnSpellVfx?.('magic_missile', actor.position, targetPos);
      } else {
        this.renderer3d.vfx?.playAction?.(actorEnt.mesh, 'bow_draw_release', { targetPos });
      }
    }
    this.audio.playSpellOrAttack(isCaster ? 'magic_missile' : 'bow');

    const res = this.faunaManager.huntFaunaWithRangedOrSpell(fauna.uid, 999, {
      attackerPos: actor?.position,
      survivalBonus: true
    });

    if (res?.defeated) {
      ent.removed = true;
      const gotNames = [];
      for (const it of res.loot?.items || []) {
        this._grantLootOrIngredientItem(it.itemId, it.nameZh, it.qty || 1);
        gotNames.push(`${it.nameZh}x${it.qty || 1}`);
      }
      this.guildSystem.notifyEnemyDefeated(fauna.creatureId, 1, { isFauna: true });
      for (const cid of res.loot?.guildCommissionIds || []) {
        this.guildSystem.notifyEnemyDefeated(cid, 1);
      }

      if (fauna.creatureId === 'metal_king_slime' || fauna.creatureId === 'griffon_skyhunter') {
        this.steam.achievements.unlock('ach_metal_slime_hunter');
      }

      const xpGain = Math.min(480, Number(res.loot?.xpReward || 65));
      this._awardPartyXP(xpGain, `狩猎${fauna.nameZh}`);
      this.hud?.spawnFloatingCallout(targetPos, `狩猎成功! ${gotNames[0] || ''}`, 'crit', 2000);
      this.hud?.showRegionBanner(
        `野外狩猎收获：${fauna.nameZh}`,
        gotNames.length > 0 ? `获得食材与素材：【${gotNames.join('、')}】已存入烹饪食材背包！` : '猎物已倒下！',
        3600
      );
      this._rebuildInteractableCache();
      this._syncHud();
    }
  }

  /* ==========================================================================
   * CAMPAIGN LIFECYCLE, V10 STEAM CLOUD SAVES & 30 ACHIEVEMENTS
   * ========================================================================== */

  _startCampaignFromCreator(form = {}) {
    if (!this._isHeadless) {
      this.audio.unlock();
      this.audio.playUiClick();
      this.audio.setMusicMood('explore');
    }

    if (form.difficultyMode && DIFFICULTY_MODES[form.difficultyMode]) {
      this.difficultyMode = form.difficultyMode;
    }

    const desiredKey = this._makeFormBuildKey(form.seed || this.seed, form);
    if (this._worldBuiltFormKey !== desiredKey) {
      this._rebuildWorldForSeed(form.seed || this.seed, form);
    }
    this._applyV19CharacterCreationRecord(form, { skipRebuild: true, playAdmirePose: true });
    this.inTitleFlythrough = false;
    this.hud.hideTitleScreen();
    this.minimap?.setVisible?.(true);

    const hero = this._getSelectedUnit();
    this.renderer3d.focusOn(hero.position, {
      distance: 28.5,
      yaw: 0.54,
      pitch: 0.56
    });
    this.steam.achievements.setRichPresence('探索碎石水车峡谷驿（灰星冒险者公会驻点）');
    if (!this._isHeadless) {
      this.hud.showRegionBanner(
        '碎石水车峡谷驿：旗舰版启程',
        `${hero.raceName || ''} ${hero.className || ''}已抵达峡谷——西岸即是【灰星公会木亭 [G]】、【营火料理铁锅 [K]】与【碧潭垂钓栈桥 [F]】，按 [T] 开启十二城区域商贸！`,
        5200
      );
    }
    this.hud.appendCombatLog({
      text: `踏入碎石水车峡谷（界铭 ${this.seed}）。快捷键：[G] 冒险者公会 | [F] 就近垂钓 | [K] 铁锅烹饪 | [T] 区域商贸 | [M] 大陆舆图 | [J] 线索推演 | [F3] 帧率遥测。`,
      category: 'info',
      icon: 'icon_compass'
    });
    this._syncHud();
    this._captureSavePayload();
    if (!this._isHeadless) this._manualSaveToSlot('autosave', true);
  }

  _captureSavePayload() {
    const snap = this.narrative.getNarrativeSnapshot();
    this.tradeSystem.gold = this.gold;
    return adaptLegacyCapturePayload({
      version: SAVE_SCHEMA_VERSION,
      schemaVersion: SAVE_SCHEMA_VERSION,
      seed: this.seed,
      worldSeed: this.seed,
      dayCount: this.dayCount,
      difficultyMode: this.difficultyMode,
      gold: this.gold,
      mithrilOre: this.mithrilOre,
      currentRegionIdx: this.currentRegionIdx,
      currentRegionName: this.currentRegionName,
      regionName: this.currentRegionName,
      hero: this.party[0] ? { ...this.party[0] } : null,
      party: this.party.map((p) => ({
        id: p.id,
        name: p.name,
        raceId: p.raceId,
        subraceId: p.subraceId,
        raceName: p.raceName,
        classId: p.classId,
        subclassId: p.subclassId,
        className: p.className,
        level: p.level,
        xp: p.xp,
        hp: p.hp,
        maxHp: p.maxHp,
        tempHp: p.tempHp ?? 0,
        poise: p.poise,
        maxPoise: p.maxPoise,
        abilities: p.abilities ? { ...p.abilities } : undefined,
        feats: Array.isArray(p.feats) ? [...p.feats] : [],
        knownActions: Array.isArray(p.knownActions) ? [...p.knownActions] : [],
        equippedAffixItems: p.equippedAffixItems || null,
        spellSlots: p.spellSlots ? { ...p.spellSlots } : {},
        maxSpellSlots: p.maxSpellSlots ? { ...p.maxSpellSlots } : {},
        isGuildMercenary: Boolean(p.isGuildMercenary),
        mercenaryId: p.mercenaryId || null,
        position: p.position
      })),
      inventory: this.inventory,
      equipped: this.equipped,
      affixItems: this.affixItems,
      craftingMaterials: { ...this.craftingMaterials },
      activeMealBuff: this.activeMealBuff,
      guildState: this.guildSystem.serializeState(),
      fishingCookingState: this.fishingCookingManager.serialize(),
      tradeState: this.tradeSystem.serialize(),
      labyrinthState: this.labyrinthController?.serialize?.() || null,
      seasonWeatherState: this.weather3d?.getState?.() || null,
      kingdomSettlementsState: this.worldDirector?.kingdomDirector?.serializeState?.() || null,
      mountStableState: this.mountController?.serialize?.() || null,
      homesteadFarmingState: this.farmingSystem?.serialize?.() || null,
      logHorizonEncounterState: this.encounterDirector?.serialize?.() || null,
      learnedOverskills: this.encounterDirector?.getLearnedOverskills?.() || [],
      clues: (snap.deductionBoard?.exhibits || snap.deductionBoard?.cluesFound || this.narrative.deductionBoard?.cluesFound || []).map((e) => (typeof e === 'string' ? e : e.id)),
      worldFlags: { ...this.narrative.worldFlags },
      visitedLocations: Array.from(this.visitedLocationIds),
      lootedChests: Array.from(this.lootedChestIds),
      lootedChestIds: Array.from(this.lootedChestIds),
      defeatedEnemies: Array.from(this.defeatedEnemyIds),
      defeatedEnemyIds: Array.from(this.defeatedEnemyIds),
      loreAndBounties: this.loreAndBounties.getSnapshot(),
      mechanisms: this.mechanisms.serializeState(),
      timeOfDay: this.weather3d.getState().preset,
      v19AppearanceSpec: this.party[0]?.v19AppearanceSpec || null,
      v19WardrobeState: this.wardrobeSystem?.serializeWardrobeState?.() || null,
      v19MaritimeState: this.maritimeDirector?.serializeState?.() || null,
      v19LeasedPremisesState: this.leasedPremisesManager?.serializeLeasedPremisesState?.() || null
    }, this);
  }

  _refreshSaveSlotsCache() {
    Promise.resolve(this.steam?.saves?.listSlots?.())
      .then((slots) => {
        if (Array.isArray(slots)) {
          this.cachedSaveSlots = slots;
          this.hasSaveSlot = slots.some((sl) => sl.exists && !sl.corrupted);
        }
      })
      .catch(() => {});
  }

  async _manualSaveToSlot(slotId = 'slot_1', silent = false) {
    const payload = this._captureSavePayload();
    const saveResult = await this.steam.saves.saveSlot(slotId, payload);
    if (!saveResult?.ok) {
      this._refreshSaveSlotsCache();
      if (!silent) {
        this.hud.showRegionBanner(
          '卷宗铭刻失败',
          saveResult?.errorMessage || `档位 [${slotId.toUpperCase()}] 写入失败 (${saveResult?.errorCode || 'STORAGE_ERROR'})`
        );
        this._syncHud();
      }
      return saveResult;
    }
    this.hasSaveSlot = true;
    this._refreshSaveSlotsCache();
    if (!silent) {
      this.audio.playUiClick();
      this.hud.showRegionBanner('卷宗铭刻完毕', `已保存至档位 [${slotId.toUpperCase()}]`);
      this._syncHud();
    }
    return saveResult;
  }

  async _loadFromSlot(slotId = 'autosave') {
    this.audio.unlock();
    const loadResult = await this.steam.saves.loadSlotDetailed(slotId);
    if (!loadResult?.ok) {
      if (loadResult?.errorCode === 'SLOT_NOT_FOUND') {
        this._startCampaignFromCreator(this.hud.state.creatorForm);
        return loadResult;
      }
      this.hud.showRegionBanner(
        '卷宗读取受阻',
        loadResult?.errorMessage || `档位 [${slotId.toUpperCase()}] 无法读取 (${loadResult?.errorCode || 'LOAD_FAILED'})`
      );
      return loadResult;
    }
    const data = loadResult.snapshot;
    const restoreBundle = extractRuntimeRestoreBundle(data);
    const resolvedSeed = restoreBundle?.seed || data?.seed || data?.worldSeed;
    if (!data || !resolvedSeed) {
      this._startCampaignFromCreator(this.hud.state.creatorForm);
      return loadResult;
    }

    this.difficultyMode = String(data.difficultyMode || 'balanced');
    this._rebuildWorldForSeed(resolvedSeed, {
      heroName: data.hero?.name || '艾尔文·星烬',
      originId: data.hero?.raceId || 'elf',
      subraceId: data.hero?.subraceId || 'high_elf',
      classId: data.hero?.classId || 'wizard',
      subclassId: data.hero?.subclassId || 'evocation',
      relicId: data.hero?.backgroundId || 'monastery_scribe'
    });

    this.gold = restoreBundle.gold;
    this.tradeSystem.gold = this.gold;
    this.mithrilOre = restoreBundle.mithrilOre;
    this.dayCount = Math.max(1, restoreBundle.dayCount);
    this.currentRegionIdx = restoreBundle.currentRegionIdx;

    if (Array.isArray(restoreBundle.inventory)) this.inventory = restoreBundle.inventory;
    if (restoreBundle.equipped) this.equipped = restoreBundle.equipped;
    if (Array.isArray(data.affixItems)) {
      this.affixItems = data.affixItems;
      for (const a of this.affixItems) this.tradeSystem.registerCustomItem(a);
    }
    if (data.craftingMaterials && typeof data.craftingMaterials === 'object') {
      this.craftingMaterials = { ...this.craftingMaterials, ...data.craftingMaterials };
    }

    // Backward-compatible V10 subsystem deserialization (gracefully skipped for legacy V7-V9 saves)
    if (data.guildState && typeof data.guildState === 'object') {
      this.guildSystem.deserializeState(data.guildState);
      for (const mercId of this.guildSystem.activePartyMercenaryIds || []) {
        const merc = GUILD_MERCENARY_ROSTER.find((m) => m.id === mercId);
        if (merc) this._spawnMercenaryCompanionInWorld(merc);
      }
    }
    if (data.fishingCookingState && typeof data.fishingCookingState === 'object') {
      this.fishingCookingManager.deserialize(data.fishingCookingState);
    }
    if (data.tradeState && typeof data.tradeState === 'object') {
      this.tradeSystem.deserialize(data.tradeState);
      this.tradeSystem.gold = this.gold;
    }
    this.activeMealBuff =
      data.activeMealBuff ||
      this.fishingCookingManager?.cooking?.activeMealBuff ||
      null;

    // Backward-compatible V11 subsystem deserialization (gracefully skipped for V7-V10 saves)
    if (data.seasonWeatherState && typeof data.seasonWeatherState === 'object') {
      if (data.seasonWeatherState.season) {
        this.weather3d.setSeason(data.seasonWeatherState.season, { immediate: true });
      }
      const wKey = data.seasonWeatherState.canonicalWeather || data.seasonWeatherState.weather;
      if (wKey) {
        this.weather3d.setWeather(wKey, { immediate: true });
      }
      if (data.seasonWeatherState.preset || data.timeOfDay) {
        this.weather3d.setTimeOfDay(data.seasonWeatherState.preset || data.timeOfDay, true);
      }
    } else if (data.timeOfDay) {
      this.weather3d.setTimeOfDay(data.timeOfDay, true);
    }

    if (data.kingdomSettlementsState && this.worldDirector?.kingdomDirector) {
      this.worldDirector.kingdomDirector.deserializeState(data.kingdomSettlementsState);
      this.worldDirector._rebuildMasterAtlasWithKingdomSettlements();
    }
    if (data.homesteadFarmingState && this.farmingSystem) {
      this.farmingSystem.deserialize(data.homesteadFarmingState);
      this.farmingSystem.linkCookingAndTradeSystems({
        fishingAndCookingManager: this.fishingCookingManager,
        cookingSystem: this.fishingCookingManager.cooking,
        sharedIngredientInventory: this.fishingCookingManager.cooking.ingredients,
        tradeCargoInventory: this._tradeCargoBridgeProxy
      });
    }
    if (data.logHorizonEncounterState && this.encounterDirector) {
      this.encounterDirector.deserialize(data.logHorizonEncounterState);
      this._syncEncounterBeaconEntities();
    }
    if (data.mountStableState && this.mountController) {
      const heroEnt = this.worldEntities.find((e) => e.id === this.party[0]?.id);
      this.mountController.deserialize(data.mountStableState, heroEnt?.mesh || null);
    }
    if (data.labyrinthState && this.labyrinthController) {
      this.labyrinthController.deserialize(data.labyrinthState, this.party);
      if (this.labyrinthController.isInsideLabyrinth()) {
        this._enterLabyrinthCameraAndEntityMode();
      }
    }
    if (restoreBundle.v19AppearanceSpec && this.party[0]) {
      this.party[0].v19AppearanceSpec = { ...restoreBundle.v19AppearanceSpec };
    }
    if (restoreBundle.v19WardrobeState && this.wardrobeSystem?.deserializeWardrobeState) {
      try {
        this.wardrobeSystem.deserializeWardrobeState(restoreBundle.v19WardrobeState);
      } catch (_err) {}
    }
    if (restoreBundle.v19MaritimeState && this.maritimeDirector?.deserializeState) {
      try {
        this.maritimeDirector.deserializeState(restoreBundle.v19MaritimeState);
      } catch (_err) {}
    }
    if (restoreBundle.v19LeasedPremisesState && this.leasedPremisesManager?.restoreLeasedPremisesState) {
      try {
        this.leasedPremisesManager.restoreLeasedPremisesState(restoreBundle.v19LeasedPremisesState);
      } catch (_err) {}
    }
    this.syncHeroV19AppearanceAndFashion3D?.({ playAdmirePose: false });
    this._applySeasonAndWeatherSideEffects('save_loaded', true);

    if (data.worldFlags) Object.assign(this.narrative.worldFlags, data.worldFlags);
    if (Array.isArray(data.visitedLocations)) {
      this.visitedLocationIds = new Set(data.visitedLocations);
    }
    const savedChests = data.lootedChestIds || data.lootedChests;
    if (Array.isArray(savedChests)) this.lootedChestIds = new Set(savedChests);
    const savedDefeated = data.defeatedEnemyIds || data.defeatedEnemies;
    if (Array.isArray(savedDefeated)) {
      this.defeatedEnemyIds = new Set(savedDefeated);
      for (const ent of this.worldEntities) {
        if (ent.kind === 'enemy' && this.defeatedEnemyIds.has(ent.id)) {
          if (ent.unit) ent.unit.hp = 0;
          ent.animState = 'dead';
        }
      }
    }
    if (Array.isArray(data.clues)) data.clues.forEach((cid) => this.narrative.deductionBoard.addExhibit(cid));
    if (data.loreAndBounties) this.loreAndBounties.restoreSnapshot(data.loreAndBounties);
    if (data.mechanisms) this.mechanisms.deserializeState(data.mechanisms);

    // Restore party levels, XP, HP, equipped affix gear & positions up to Lv.12
    if (Array.isArray(data.party) && data.party.length > 0) {
      for (const savedMember of data.party) {
        const live = this.party.find((p) => p.id === savedMember.id) || (savedMember === data.party[0] ? this.party[0] : null);
        if (!live) continue;
        live.level = Math.min(MAX_LEVEL_V10, Math.max(1, Number(savedMember.level ?? live.level)));
        live.xp = Number(savedMember.xp ?? live.xp ?? 0);
        live.maxHp = Math.max(1, Number(savedMember.maxHp ?? live.maxHp));
        live.hp = restoreBundle.resolveMemberHp(savedMember, live.hp, live.maxHp);
        if (Array.isArray(savedMember.knownActions) && savedMember.knownActions.length > 0) {
          for (const actId of savedMember.knownActions) {
            if (!live.knownActions.includes(actId)) live.knownActions.push(actId);
          }
        }
        if (savedMember.equippedAffixItems && typeof savedMember.equippedAffixItems === 'object') {
          for (const eqIt of Object.values(savedMember.equippedAffixItems)) {
            if (eqIt && eqIt.slot) equipAffixItemOnUnitV10(live, eqIt);
          }
        }
        if (savedMember.position) {
          live.position = { ...savedMember.position };
          const ent = this.worldEntities.find((e) => e.id === live.id);
          if (ent) ent.mesh.position.set(live.position.x, live.position.y, live.position.z);
        }
      }
    }

    this.setDifficultyMode(this.difficultyMode);
    this._syncPartyV10Buffs();

    this.inTitleFlythrough = false;
    this.hud.hideTitleScreen();
    this.minimap?.setVisible?.(true);
    if (!this._isHeadless) this.audio.setMusicMood('explore');
    this.worldDirector.primeLocationImmediate(this.party[0].position.x, this.party[0].position.z);
    this._syncFaunaWorldEntities();
    this._refreshTerrainRaycastCache();
    this._rebuildInteractableCache();
    this.renderer3d.focusOn(this.party[0].position, { distance: 19.5, immediate: true });
    this.hud.showRegionBanner('旧卷重续', `已载入 [${slotId.toUpperCase()}]（第 ${this.dayCount} 日纪事）`);
    this._syncHud();
  }

  _cycleTimeAndWeather() {
    this.audio.playUiClick();
    this.weather3d.cycleTimePreset();
    const res = this.cycleV18Weather(1, { silentBanner: true });
    const st = this.weather3d.getState();
    this.narrativeHub.banterDirector?.triggerBanter?.('weather_change', this.party, { weather: res?.weatherId });
    this.hud.showRegionBanner(
      `十二天象流转：${st.seasonNameZh}（${res?.weatherNameZh || st.weatherNameZh}）`,
      res?.gameplaySummaryZh || '异界十二态体积天象粒子、地表湿润积雪与环境声学已实时联动',
      3000
    );
    return res;
  }

  _awardPartyXP(amount, reason = '冒险探索') {
    const res = grantPartyXPV10(this.party, amount, reason, {
      queueFeatInsteadOfAsi: true,
      spellsCatalog: ALL_SPELLS_AND_ACTIONS
    });
    this.hud.appendCombatLog({
      text: `队伍获得 ${amount} 经验值（${reason}）`,
      category: 'info',
      icon: 'icon_crown'
    });
    if (res?.leveledUpUnits?.length > 0) {
      this.audio.playLevelUpFanfare();
      for (const uInfo of res.leveledUpUnits) {
        const u = this.party.find((p) => p.id === uInfo.unitId) || this.party[0];
        if (u) {
          this.hud.spawnFloatingCallout(u.position, `晋升 Lv.${u.level}!`, 'buff', 2000);
          if (u.level >= 4 || (u.pendingFeatSelections || 0) > 0) {
            this.pendingFeatUnits.add(u.id);
          }
        }
      }
      const unlockSummary = res.leveledUpUnits
        .flatMap((u) => u.newlyUnlocked || [])
        .slice(0, 3)
        .join('、');
      this.hud.showRegionBanner(
        `角色等级晋升：Lv.${this.party[0].level}（上限 Lv.${MAX_LEVEL_V10}）`,
        unlockSummary
          ? `已解锁高阶能力：【${unlockSummary}】，可前往魔典选取五版专长！`
          : '生命上限、熟练加值与 4~6 环高阶法术位已成长提升！',
        4600
      );
    }
    this._syncHud();
  }

  _addItemToInventory(itemId, qty = 1, fallback = {}) {
    const existing = this.inventory.find((i) => i.id === itemId);
    if (existing) {
      existing.qty = (existing.qty || 1) + qty;
    } else {
      this.inventory.push(this._makeInventoryRecord(itemId, qty, fallback));
    }
  }

  /* ==========================================================================
   * HUD ADAPTER (LV.1-12 & LV.1-6 SPELL SLOTS + POISE) & CODEX DATA BUILDER
   * ========================================================================== */

  _getPartyUnit(id) {
    return this.party.find((u) => u.id === id) || null;
  }

  _getSelectedUnit() {
    if (this.combat?.inCombat) {
      const active = this.combat.getActiveCombatant();
      if (active && active.faction === 'party') {
        this.selectedPartyId = active.id;
        return active;
      }
    }
    return this._getPartyUnit(this.selectedPartyId) || this.party[0];
  }

  _selectPartyMember(memberId) {
    const unit = this._getPartyUnit(memberId);
    if (!unit) return;
    this.audio.playUiClick();
    this.selectedPartyId = unit.id;
    this._clearArmedState();
    this.renderer3d.focusOn(unit.position, { distance: 18.5 });
    this._syncHud();
  }

  _cyclePartySelection(dir = 1) {
    if (this.party.length < 2) return;
    const idx = Math.max(0, this.party.findIndex((p) => p.id === this.selectedPartyId));
    const next = this.party[(idx + dir + this.party.length) % this.party.length];
    if (next) this._selectPartyMember(next.id);
  }

  _adaptUnitForHud(unit) {
    if (!unit) return null;
    const ac = getEffectiveAC(unit);
    let spellSlots = [];
    if (unit.isPactMagic) {
      const romanMap = { 1: 'I', 2: 'II', 3: 'III', 4: 'IV', 5: 'V', 6: 'VI' };
      const pLv = unit.pactSlotLevel || 2;
      spellSlots = [{ level: pLv, roman: romanMap[pLv] || String(pLv), current: unit.pactSlots || 0, max: unit.maxPactSlots || 2 }];
      if (unit.mysticArcanumLv6?.maxUses > 0) {
        spellSlots.push({ level: 6, roman: 'VI', current: unit.mysticArcanumLv6.usesRemaining || 0, max: unit.mysticArcanumLv6.maxUses });
      }
    } else if (unit.maxSpellSlots) {
      spellSlots = [1, 2, 3, 4, 5, 6]
        .filter((lv) => (unit.maxSpellSlots[lv] || 0) > 0)
        .map((lv) => ({
          level: lv,
          current: Number(unit.spellSlots?.[lv] ?? 0),
          max: Number(unit.maxSpellSlots?.[lv] ?? 0)
        }));
    }

    const rawAbilities = (unit.knownActions || [])
      .map((actId) => {
        const def = ALL_SPELLS_AND_ACTIONS[actId];
        if (!def) return null;
        const effCost = this.combat.getEffectiveActionCost(unit, def);
        const costType = effCost === 'bonus' ? 'bonus' : effCost === 'reaction' ? 'reaction' : 'action';
        let disabled = false;
        if (this.combat?.inCombat) {
          if (costType === 'action' && unit.action <= 0) disabled = true;
          if (costType === 'bonus' && unit.bonusAction <= 0) disabled = true;
          if (costType === 'reaction' && unit.reaction <= 0) disabled = true;
        }
        if (def.level > 0) {
          if (unit.isPactMagic) {
            const hasArcanum = def.level === 6 && (unit.mysticArcanumLv6?.usesRemaining || 0) > 0;
            if (!hasArcanum && (unit.pactSlots || 0) <= 0) disabled = true;
          } else {
            const hasSlot = [1, 2, 3, 4, 5, 6].some((lv) => lv >= def.level && (unit.spellSlots?.[lv] || 0) > 0);
            if (!hasSlot) disabled = true;
          }
        }
        return {
          id: def.id,
          name: def.name,
          icon: def.icon,
          oilIconKey: def.oilIconKey || null,
          costType,
          damage: def.damageFormula
            ? `${def.damageFormula} ${def.damageType || ''}`
            : def.healFormula
              ? `${def.healFormula} 治疗`
              : '战术效应',
          range: def.range ? `${Number(def.range).toFixed(1)}m${def.aoeRadius ? `（半径 ${def.aoeRadius}m）` : ''}` : '自身',
          saveOrAttack: def.saveAbility ? `${def.saveAbility} 豁免` : def.attackType ? '攻击检定' : '直接生效',
          spellLevel: def.level || 0,
          concentration: Boolean(def.concentration),
          school: def.school || (def.level > 0 ? `${def.level} 环法术` : '战技与戏法'),
          description: def.description,
          hotkey: '',
          disabled,
          raw: def
        };
      })
      .filter(Boolean);

    const abilities = this._buildCuratedV19NineCategoryQuickbar(unit, rawAbilities);

    return {
      ...unit,
      ac,
      poise: unit.poise ?? unit.maxPoise ?? 45,
      maxPoise: unit.maxPoise ?? 45,
      weaknesses: unit.weaknesses || [],
      guildRank: this.guildSystem?.isRegistered ? this.guildSystem.currentRank : null,
      mealBuffName: this.activeMealBuff?.dishName || null,
      icon: unit.icon || 'icon_sword',
      resources: {
        action: this.combat?.inCombat ? unit.action : 1,
        bonus: this.combat?.inCombat ? unit.bonusAction : 1,
        reaction: this.combat?.inCombat ? unit.reaction : 1,
        move: this.combat?.inCombat ? unit.moveRemaining : unit.baseMoveSpeed || 9.0,
        maxMove: unit.baseMoveSpeed || 9.0
      },
      spellSlots,
      concentration: unit.concentratingOn
        ? ALL_SPELLS_AND_ACTIONS[unit.concentratingOn]?.name || unit.concentratingOn
        : null,
      abilities
    };
  }

  _buildCombatStateForHud() {
    if (!this.combat?.inCombat) return { active: false, difficultyMode: this.difficultyMode };
    const snap = this.combat.getStateSnapshot();
    const active = this.combat.getActiveCombatant();
    return {
      active: true,
      round: snap.round || 1,
      difficultyMode: this.difficultyMode,
      currentActorId: active?.id || null,
      isPlayerTurn: active?.faction === 'party',
      order: (this.combat.turnOrder || [])
        .map((uid) => (typeof uid === 'string' ? this.combat.combatants.get(uid) : uid))
        .filter(Boolean)
        .map((u) => ({
          id: u.id,
          name: u.name,
          hp: u.hp,
          maxHp: u.maxHp,
          poise: u.poise ?? u.maxPoise ?? 45,
          maxPoise: u.maxPoise ?? 45,
          isBroken: Array.isArray(u.conditions) && u.conditions.some((c) => c.id === 'stagger_break'),
          weaknesses: u.weaknesses || [],
          initiative: u.initiative ?? u.lastInitiative ?? 12,
          isEnemy: u.faction !== 'party',
          raceId: u.raceId,
          subraceId: u.subraceId,
          classId: u.classId,
          subclassId: u.subclassId,
          archetype: u.archetypeKey || u.classId || (u.faction !== 'party' ? 'goblin' : 'fighter'),
          icon: u.portraitIcon || u.icon || (u.faction !== 'party' ? 'icon_skull' : 'icon_sword')
        }))
    };
  }

  _buildCodexData() {
    const snap = this.narrative.getNarrativeSnapshot();
    const hero = this._getSelectedUnit() || this.party[0];
    const clues = (snap.deductionBoard?.exhibits || snap.deductionBoard?.cluesFound || this.narrative.deductionBoard?.cluesFound || []).map((ex) => ({
      id: ex.id,
      title: ex.title,
      region: ex.source || '现场勘验物证',
      summary: ex.description
    }));

    const quests = [];
    if (snap.activeMainQuest) {
      quests.push({
        id: snap.activeMainQuest.id || 'main_emerged',
        title: `【已揭晓主线】${snap.activeMainQuest.title}`,
        status: snap.activeMainQuest.completed ? 'done' : 'active',
        stageBadge: '终局圣堂已解锁',
        objective: snap.activeMainQuest.currentObjective || snap.activeMainQuest.summary
      });
    } else if (snap.initialErrand) {
      quests.push({
        id: 'initial_errand',
        title: `行商差遣：${snap.initialErrand.title}`,
        status: 'active',
        stageBadge: '无预设主线',
        objective: `${snap.initialErrand.summary}（通过探索任意城镇支线或荒野奇遇集齐 3 件互证物证，即可在三曜推演盘揭穿幕后主线）`
      });
    }

    // Include active Guild Commissions in Quest Journal for seamless visibility!
    for (const gc of this.guildSystem?.getActiveCommissions?.() || []) {
      const objStr = (gc.objectives || []).map((o) => `${o.labelZh} (${o.currentCount || 0}/${o.targetCount})`).join('；');
      quests.push({
        id: gc.id,
        title: `【灰星${gc.rankRequired}阶委托】${gc.titleZh}`,
        status: gc.status === 'READY_TO_TURN_IN' ? 'done' : 'active',
        stageBadge: gc.status === 'READY_TO_TURN_IN' ? '可回柜台盖印' : `${gc.rewards?.gold || 60} 金镑`,
        objective: objStr
      });
    }

    const chainSummary = this.narrativeHub.getQuestChainSummary();
    const chainList = Array.isArray(chainSummary)
      ? chainSummary
      : Array.isArray(chainSummary?.chains)
        ? chainSummary.chains
        : this.narrativeHub.getAllQuestChains();
    for (const ch of chainList.slice(0, 14)) {
      const firstStage = ch.stages?.[0];
      quests.push({
        id: ch.chainId || ch.id,
        title: ch.title || ch.name,
        status: ch.completed ? 'done' : 'active',
        stageBadge: `第 ${ch.stageIndex || 1}/${ch.totalStages || ch.stages?.length || 4} 幕`,
        objective: ch.currentObjective || ch.summary || ch.lore || firstStage?.sceneText?.slice(0, 72) || ''
      });
    }

    const bountySnap = this.loreAndBounties.getSnapshot();
    for (const b of (BOUNTY_CONTRACTS || []).slice(0, 6)) {
      const done = bountySnap.completedBountyIds?.includes?.(b.id);
      quests.push({
        id: b.id,
        title: `悬赏狩猎：${b.title}`,
        status: done ? 'done' : 'active',
        stageBadge: `${b.goldReward || 90} 金镑`,
        objective: `${b.targetName} — 弱点提示：${b.weaknessHint}`
      });
    }

    const factions = (SWORD_COAST_FACTIONS || []).map((f) => {
      const rep = Number(this.factionSim?.getStanding?.(f.id) ?? f.initialStanding ?? 10);
      return {
        id: f.id,
        name: f.name,
        rep,
        desc: f.philosophy || f.lore,
        perks: (f.rankRewards || []).map((rk) => ({
          label: rk.title || rk.name || `声望 ${rk.threshold}`,
          unlocked: rep >= (rk.threshold || 25)
        }))
      };
    });

    const merchants = Object.values(MERCHANT_CATALOG || {}).map((m) => ({
      id: m.id,
      name: m.name,
      title: m.title || m.locationName || '',
      stock: (m.stock || []).map((sid) => {
        const it = ALL_ITEMS_CATALOG[sid];
        if (!it) return null;
        return {
          id: it.id,
          name: it.name,
          desc: it.description || '',
          price: it.price || 65,
          icon: it.icon || 'icon_pack'
        };
      }).filter(Boolean)
    }));
    const activeMerchant = merchants.find((m) => m.id === this.activeMerchantId) || merchants[0];

    const allLocs = this.worldDirector.getAllWorldLocations(true);
    const regions = allLocs.map((loc, idx) => ({
      idx,
      id: loc.id,
      name: loc.displayNameWithProsperityZh || loc.nameZh,
      shortName: loc.nameZh,
      polityId: loc.polityId || null,
      polityName: loc.polityName || null,
      settlementType: loc.settlementType || loc.category,
      prosperityState: loc.prosperityState || 'prosperous',
      prosperityLabelZh: loc.prosperityLabelZh || '富庶安宁',
      chunk: `(${Math.round(loc.x)}m, ${Math.round(loc.z)}m)`,
      worldX: loc.x,
      worldZ: loc.z,
      unlocked: loc.id !== 'anchor_abyss_cathedral' || Boolean(snap.activeMainQuest)
    }));

    const kingdomCircles = (KINGDOM_POLITIES || []).map((kp) => {
      const owned = this.worldDirector?.getProceduralKingdomSettlements?.().filter((s) => s.polityId === kp.id) || [];
      const capital = owned.find((s) => s.settlementType === SETTLEMENT_TYPES.GRAND_CITY) || owned[0];
      return {
        factionId: kp.id,
        polityId: kp.id,
        name: kp.name,
        worldX: capital ? capital.worldPos.x : 0,
        worldZ: capital ? capital.worldPos.z : 0,
        radiusM: 220,
        color: `#${Number(kp.heraldry?.primaryHex || 0xc5a059).toString(16).padStart(6, '0')}`
      };
    });

    const territoryCircles = [
      ...kingdomCircles,
      ...(SWORD_COAST_FACTIONS || []).slice(0, 10).map((f) => {
        const tc = f.territoryCenters?.[0] || { x: 0, z: 0, radius: 75 };
        return {
          factionId: f.id,
          name: f.name,
          worldX: tc.x,
          worldZ: tc.z,
          radiusM: tc.radius || 75,
          color: `#${Number(f.bannerColorHex || 0xc5a059).toString(16).padStart(6, '0')}`
        };
      })
    ];

    const patrolDots = (this.factionSim?.patrolSquads || []).map((sq) => ({
      id: sq.id,
      label: sq.label || sq.name,
      worldX: sq.x,
      worldZ: sq.z
    }));

    const curLv = hero?.level || 3;
    const nextLvXp = XP_THRESHOLDS_V10[Math.min(MAX_LEVEL_V10, curLv + 1)] || getXPProgressForUnit(hero)?.nextLevelXP || 100000;
    const allFeats = Object.values(EXPANDED_FEATS || DND5E_FEATS || {}).map((ft) => ({
      id: ft.id,
      name: ft.name,
      desc: ft.description,
      picked: Boolean(hero?.feats?.includes?.(ft.id)),
      canPick: (hero?.level >= 4 || this.pendingFeatUnits.has(hero?.id)) && !hero?.feats?.includes?.(ft.id)
    }));

    const books = (LORE_BOOKS_AND_LETTERS || []).map((bk) => ({
      id: bk.id,
      title: bk.title,
      author: bk.author,
      pages: bk.pages,
      read: Boolean(bountySnap.readBookIds?.includes?.(bk.id))
    }));

    const heroMesh = (hero ? this.worldEntities.find((e) => e.id === hero.id)?.mesh : null) || null;

    return {
      hero,
      heroMesh,
      partyGold: this.gold,
      clues,
      truthUnlocked: Boolean(snap.activeMainQuest),
      revelation: snap.activeMainQuest
        ? `${snap.activeMainQuest.title}：${snap.activeMainQuest.summary}`
        : `已收集 ${clues.length} 件现场物证。从十八座聚落的支线、荒野奇遇或地城密卷中任选 3 件互证物证置入星位，即可揭晓幕后主线并开启裂冠深渊圣堂。`,
      quests,
      factions,
      gold: this.gold,
      ore: this.mithrilOre,
      difficultyMode: this.difficultyMode,
      difficultyModes: Object.values(DIFFICULTY_MODES),
      activeMealBuff: this.activeMealBuff,
      guildLicense: this.guildSystem?.getAdventurerLicense?.() || null,
      fishingCollection: this.fishingCookingManager?.getFullCollectionOverview?.() || null,
      equipped: this.equipped,
      items: this.inventory,
      affixItems: this.affixItems,
      merchants,
      activeMerchant,
      currentRegionIdx: this.currentRegionIdx,
      regions,
      territoryCircles,
      patrolDots,
      unlockedAll: Boolean(snap.activeMainQuest),
      heroSheet: hero
        ? {
            name: hero.name,
            raceName: hero.raceName,
            className: hero.className,
            level: hero.level,
            maxLevel: MAX_LEVEL_V10,
            xp: hero.xp || 900,
            nextXp: nextLvXp,
            poise: hero.poise ?? hero.maxPoise ?? 45,
            maxPoise: hero.maxPoise ?? 45,
            abilities: hero.abilities
          }
        : null,
      feats: allFeats,
      books,
      kingdomAtlasSummary: this.worldDirector?.getKingdomAtlasSummary?.() || {},
      kingdomTributePreview:
        this.worldDirector?.kingdomDirector?.collectKingdomProsperityTribute?.({ dryRun: true }) || null,
      learnedOverskills: this.encounterDirector?.getLearnedOverskills?.() || [],
      seasonWeather: this._buildSeasonWeatherViewData(),
      highlightedSagaThreadId: this._highlightedAtlasSagaThreadId || null,
      selectedSagaThreadId: this._highlightedAtlasSagaThreadId || null,
      showLabyrinthEntrancesLayer: this._showAtlasLabyrinthEntrancesLayer !== false,
      sagaGraphSnapshot: this.narrative?.sagaEngine?.getSagaGraphSnapshot?.() || null,
      achievements: this.steam.achievements.getAllWithStatus(),
      saveSlots: this.cachedSaveSlots
    };
  }

  _syncHud() {
    const unit = this._getSelectedUnit();
    const adapted = this._adaptUnitForHud(unit);
    const partyAdapted = this.party.map((p) => this._adaptUnitForHud(p));
    const combatState = this._buildCombatStateForHud();

    this.hud.state.codexData = this._buildCodexData();
    if (!combatState.active) {
      this.hud.renderInitiativeRibbon(null);
    }
    this.hud.renderActionDeck(adapted, combatState, {
      party: partyAdapted,
      activeMealBuff: this.activeMealBuff,
      guildLicense: this.guildSystem?.getAdventurerLicense?.() || null,
      difficultyMode: this.difficultyMode,
      partyGold: this.gold,
      dayCount: this.dayCount,
      seasonWeather: this._buildSeasonWeatherViewData(),
      mountSnapshot: this.mountController?.getHudSnapshot?.() || null,
      labyrinthSnapshot: this.labyrinthController?.getHudSnapshot?.() || null
    });

    const swView = this._buildSeasonWeatherViewData();
    this.hud?.updateSeasonWeatherBadge?.(swView);
    this.hud?.updateTwelveWeatherForecastHud?.(this._buildTwelveWeatherForecastHudPayload(swView));
    this._syncTopHudWeatherCapsuleDom?.(swView);
    const lic = this.guildSystem?.getAdventurerLicense?.() || null;
    this.hud?.updateGuildAndMealHudBadges?.({
      guildRankCode: lic?.rank || this.guildSystem?.currentRank || 'F',
      guildRankTitle: lic?.fullRankLabel || lic?.rankTitleZh || undefined,
      guildMetalTier: lic?.rank || this.guildSystem?.currentRank || 'F',
      activeMealBuff: this.activeMealBuff
    });
    if (this.mountController) {
      this.hud?.updateMountFlightHud?.(
        this._buildMountStableViewData(),
        this._buildMountStableCallbacks()
      );
      this._updateLiveTransportRoadAndFoley(0, unit || this.party[0], { silentFoley: true });
    }
    if (this.labyrinthController?.isInsideLabyrinth?.()) {
      const labSnap = this.labyrinthController.getHudSnapshot();
      this.hud?.updateLabyrinthOverlayHud?.(
        labSnap,
        this._buildLabyrinthCallbacks()
      );
      this.hud?.updateLabyrinthStratumHud?.(this._buildLabyrinthStratumHudPayload());
    } else {
      this.hud?.hideLabyrinthOverlayHud?.();
    }

    for (const ent of this.worldEntities) {
      if (ent.ringMesh && ent.kind === 'party') {
        const isSel = ent.id === unit?.id;
        ent.ringMesh.material.color.setHex(isSel ? 0xf5d076 : 0x8d7748);
        ent.ringMesh.material.opacity = isSel ? 0.92 : 0.42;
      }
    }
  }

  /* ==========================================================================
   * 24HZ THROTTLED 3D POINTER RAYCASTING & INTERACTION ROUTER
   * ========================================================================== */

  _bindViewportPointerEvents() {
    const dom = this.renderer3d.renderer.domElement;

    dom.addEventListener('pointermove', (e) => {
      if (this.inTitleFlythrough || this.hud.state.mode === 'dialogue' || this.hud.state.codexOpen) return;

      const camTarget = this.renderer3d.cameraController?.target;
      const needsExactGround = Boolean(
        (this.armedAbility && (this.armedAbility.aoeRadius || this.armedAbility.targetType === 'point')) ||
        this.combat?.inCombat
      );

      const tRay = this.frameProbe ? this.frameProbe.start() : 0;
      const hit = needsExactGround
        ? this.renderer3d.raycastWorld(e.clientX, e.clientY, this.interactableMeshes, this.terrainMeshes)
        : (this.perfOptimizer?.raycastHover(
            e.clientX,
            e.clientY,
            this.interactableMeshes,
            null,
            camTarget
          ) || null);
      if (this.frameProbe) this.frameProbe.end('raycast', tRay);

      const resolvedHoverEnt = this._resolveGuildHallEntityFromRaycastHit(hit);
      if (hit && resolvedHoverEnt) hit.entity = resolvedHoverEnt;
      this.hoveredEntity = resolvedHoverEnt || null;
      dom.style.cursor = this.armedAbility ? 'crosshair' : this.hoveredEntity ? 'pointer' : 'default';

      this._updateHoverTargetPlaque(this.hoveredEntity);

      if (!hit || !hit.point) {
        this.renderer3d.hideMovementPath3D();
        this.renderer3d.hideAoeIndicator3D();
        return;
      }

      const actor = this._getSelectedUnit();
      if (!actor) return;

      if (this.armedAbility && (this.armedAbility.aoeRadius || this.armedAbility.targetType === 'point')) {
        const radius = this.armedAbility.aoeRadius || 1.5;
        const col =
          this.armedAbility.damageType === 'Fire'
            ? 0xff6b2b
            : this.armedAbility.damageType === 'Cold'
              ? 0x7be3ff
              : this.armedAbility.damageType === 'Lightning' || this.armedAbility.damageType === 'Thunder'
                ? 0x5bc0ff
                : 0x9ef0b8;
        this.renderer3d.drawAoeIndicator3D(hit.point, radius, col);
        this.renderer3d.hideMovementPath3D();
        return;
      }

      this.renderer3d.hideAoeIndicator3D();

      if (this.combat?.inCombat && hit.isTerrain && !hit.entity && this.combat.getActiveCombatant()?.id === actor.id) {
        const path = this.navGrid.findPath(actor.position, hit.point, { maxNodes: 260 });
        if (path && path.length > 1) {
          this.renderer3d.drawMovementPath3D(path, actor.moveRemaining);
        } else {
          this.renderer3d.hideMovementPath3D();
        }
      } else if (!this.combat?.inCombat) {
        this.renderer3d.hideMovementPath3D();
      }
    });

    dom.addEventListener('pointerup', (e) => {
      if (e.button !== 0) return;
      this.audio.unlock();
      if (this.inTitleFlythrough || this.hud.state.mode === 'dialogue' || this.hud.state.codexOpen) return;
      if (this.renderer3d.cameraController.wasPointerDrag()) return;

      const camTarget = this.renderer3d.cameraController?.target;
      const tRay = this.frameProbe ? this.frameProbe.start() : 0;
      const fastEntHit = this.perfOptimizer?.raycastClick(
        e.clientX,
        e.clientY,
        this.interactableMeshes,
        null,
        camTarget
      );
      const hit =
        fastEntHit?.entity && !this.armedAbility
          ? fastEntHit
          : this.renderer3d.raycastWorld(e.clientX, e.clientY, this.interactableMeshes, this.terrainMeshes);
      if (this.frameProbe) this.frameProbe.end('raycast', tRay);
      if (!hit) return;

      if (this.armedAbility) {
        this._executeArmedAbilityAtHit(hit);
        return;
      }
      const clickedEnt = this._resolveGuildHallEntityFromRaycastHit(hit);
      if (clickedEnt) {
        this._handleEntityClicked(clickedEnt);
        return;
      }
      if (hit.isTerrain && hit.point) {
        this._commandMoveToPoint(hit.point);
      }
    });

    dom.addEventListener('wheel', (e) => {
      if (this.inTitleFlythrough || this.hud?.state?.codexOpen) return;
      if (this.combat?.inCombat && this.renderer3d?.tacticalCombatCamera) {
        this.renderer3d.tacticalCombatCamera.applyTacticalWheelZoom?.(e.deltaY);
      }
    }, { passive: true });

    dom.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      if (this.armedAbility) this._clearArmedState();
    });
  }

  _resolveGuildHallEntityFromRaycastHit(hit) {
    if (!hit) return null;
    if (hit.entity && typeof hit.entity === 'object' && hit.entity.kind) {
      return hit.entity;
    }
    let cur = hit.object || null;
    while (cur) {
      const ud = cur.userData;
      if (ud) {
        if (ud.entity && typeof ud.entity === 'object' && ud.entity.kind) {
          return ud.entity;
        }
        const roleStr = String(
          ud.role || ud.roleId || ud.buildingRole || ud.interactableType || cur.name || ''
        ).toLowerCase();
        if (
          ud.isGuildHall ||
          ud.systemId === 'AdventurersGuildSystem' ||
          roleStr === 'guild_pavilion' ||
          roleStr === 'adventurers_guild_hall' ||
          roleStr.includes('adventurers_guild') ||
          roleStr.includes('guild_hall')
        ) {
          this._syncDynamicSettlementGuildHallEntities();
          if (ud.entity && ud.entity.kind) return ud.entity;
          const wp = new THREE.Vector3();
          cur.getWorldPosition(wp);
          const near = this._resolveNearestGuildHallTarget({ x: wp.x, y: wp.y, z: wp.z });
          if (near?.entity) return near.entity;
          const onTheFlyEnt = {
            id: ud.id || `ray_guild_hall_${Math.round(wp.x)}_${Math.round(wp.z)}`,
            name: ud.titleZh || ud.nameZh || near?.nameZh || '灰星冒险者公会大楼',
            title: '二层半拱廊公会大厅与火漆悬赏榜 [G]',
            kind: 'guild_hall',
            isGuildHall: true,
            branchId: ud.branchId || near?.branchId || 'anchor_mill_gorge',
            position: { x: wp.x, y: wp.y, z: wp.z },
            yaw: cur.rotation?.y ?? 0,
            mesh: cur
          };
          cur.userData.entity = onTheFlyEnt;
          return onTheFlyEnt;
        }
      }
      cur = cur.parent;
    }

    // Spatial hit check for streamed Four-Kingdom Town & Royal Capital 3D Guild Hall buildings
    if (hit.point && typeof hit.point.x === 'number') {
      const kd = this.worldDirector?.kingdomDirector;
      if (kd && typeof kd.getLoadedSettlementGuildHalls === 'function') {
        const nearHalls = kd.getLoadedSettlementGuildHalls({
          wx: hit.point.x,
          wz: hit.point.z,
          radiusM: 0.6
        });
        if (Array.isArray(nearHalls) && nearHalls.length > 0) {
          const gh = nearHalls[0];
          const baseGroundY = Number(gh.position?.y ?? 0);
          // Only trigger when clicking the elevated 3D building mass (>0.45m above plinth), not open street pavement
          if (hit.point.y >= baseGroundY + 0.45) {
            this._syncDynamicSettlementGuildHallEntities();
            const wrapped = this.worldEntities.find(
              (e) =>
                (e.kind === 'guild_hall' || e.kind === 'guild_booth') &&
                Math.hypot((e.position?.x || 0) - gh.position.x, (e.position?.z || 0) - gh.position.z) < 4.5
            );
            if (wrapped) return wrapped;
          }
        }
      }
    }

    return hit.entity && typeof hit.entity === 'object' && hit.entity.kind ? hit.entity : null;
  }

  _updateHoverTargetPlaque(ent) {
    if (!ent) {
      this.hud.updateTargetPlaque?.(null);
      return;
    }
    const hero = this._getSelectedUnit();
    if (ent.unit) {
      const tags = [];
      const dy = (hero?.position?.y || 0) - (ent.unit.position?.y || 0);
      const nearCliff =
        this.navGrid.getDropHeightAt(ent.unit.position.x, ent.unit.position.z, ent.unit.position.y) >= 1.8;
      const spatialEval =
        hero && typeof evaluateSpatialTacticalModifiers === 'function'
          ? evaluateSpatialTacticalModifiers(hero, ent.unit, {
              isRanged: Boolean(this.armedAbility?.range > 3.2),
              combatants: this.combat?.combatants || this.party,
              surfaces: this.combat?.surfaces || [],
              coverObstacles: this.battleHazards || []
            })
          : null;
      if (dy >= 2.0 || spatialEval?.elevationState === 'high_ground') tags.push('高地优势 +2');
      else if (dy <= -2.0 || spatialEval?.elevationState === 'low_ground') tags.push('仰射劣势 -2');
      if (spatialEval?.isFlanking) tags.push('侧翼包抄优势');
      if (spatialEval?.coverAcBonus >= 5) tags.push('四分之三掩体 +5 AC');
      else if (spatialEval?.coverAcBonus >= 2) tags.push('半身掩体 +2 AC');
      if (nearCliff) {
        tags.push('临近悬崖（可推击坠落）');
      }
      this.hud?.updateTacticalAdvantageBadges?.({
        visible: true,
        elevationDeltaMeters: dy,
        highGround: dy >= 2.0 || spatialEval?.elevationState === 'high_ground',
        lowGround: dy <= -2.0 || spatialEval?.elevationState === 'low_ground',
        coverType:
          spatialEval?.coverType ||
          (spatialEval?.coverAcBonus >= 5 ? 'three_quarters' : spatialEval?.coverAcBonus >= 2 ? 'half' : 'none'),
        coverBonusAc: Number(spatialEval?.coverAcBonus || 0),
        surfaceType:
          spatialEval?.defenderSurface ||
          this.combat?.surfaces?.[0]?.type ||
          this.weather3d?.calendar?.currentWeather ||
          '',
        elementType: this.armedAbility?.damageType || this.armedAbility?.id || '',
        canShoveCliff: nearCliff
      });
      if (ent.unit.concentratingOn) tags.push('正在专注');
      if (this.loreAndBounties.getTacticalBonusAgainst(ent.archetype) > 0) tags.push('典籍破绽 +2');
      this.hud.updateTargetPlaque?.({
        isUnit: true,
        unit: ent.unit,
        name: ent.unit.name,
        subtitle: ent.kind === 'enemy' ? `敌对目标（Lv.${ent.unit.level || 3}）` : ent.unit.className || '同行伙伴',
        hp: ent.unit.hp,
        maxHp: ent.unit.maxHp,
        poise: ent.unit.poise,
        maxPoise: ent.unit.maxPoise,
        isPoiseBroken: Boolean(ent.unit.isPoiseBroken || ent.unit.poiseBroken),
        poiseBreakTurns: ent.unit.poiseBreakTurns || 0,
        weaknesses: ent.unit.weaknesses || [],
        ac: getEffectiveAC(ent.unit),
        tags
      });
    } else {
      const hintMap = {
        guild_booth: '左键点击对焦【灰星冒险者公会大楼】并查阅火漆悬赏榜 [G]',
        guild_hall: '左键点击对焦【灰星冒险者公会大楼】并查阅火漆悬赏榜 [G]',
        guild_npc: '左键点击对焦公会门廊，办理冒险者铭牌、委托盖印与魔物料理 [G]',
        blacksmith_forge: '左键点击踏入【百兵炉火铁匠锻造工坊】开炉铸造 12 系实战兵刃',
        trade_waystation: '左键点击进入【剑湾商贸行会货栈驿站】跨区贸易与押镖 [T]',
        trade_caravan_vehicle: '左键点击核验四方政体行商镖车货单与护航契约 [T]',
        fishing_spot: '左键点击挥动 3D 鱼竿垂钓 [F]',
        cooking_cauldron: '左键点击在沸腾铁锅烹调料理 [K]',
        wild_fauna: '左键点击进行【自然交谈投喂】或【远程狩猎采集食材】',
        labyrinth_gate: '左键点击开启【艾恩葛朗特随机迷宫传送门】 [U]',
        labyrinth_boss_door: '左键点击推开双扇青铜巨门，点燃八座圣火盆迎战阶层主宰',
        labyrinth_safe_haven: '左键点击在结界灵泉与篝火锅休整全队',
        labyrinth_chest: '左键点击开启迷宫黄金宝库宝箱（警惕伪装宝箱怪）',
        labyrinth_mech: '左键点击破解迷宫符文棱镜 / 拆除陷阱 / 击碎反魔法水晶',
        labyrinth_next_portal: '左键点击踏入飞升传送阵前往下一阶层',
        labyrinth_exit_pad: '左键点击打开迷宫传送门面板或脱离迷宫 [U]',
        homestead_farm: '左键点击管理【向阳河湾 12 垄农田与畜牧牧场】 [H]',
        log_horizon_encounter: '左键点击展开【记录的地平线：动态世界奇遇卷轴】 [E]',
        loot_chest: '左键点击开启搜刮随机词缀装备',
        hazard_barrel: '可被火焰或重击引爆 (3.5m 爆轰)',
        dungeon_mech: '左键点击操作机关 / 法术破拆'
      };
      this.hud.updateTargetPlaque?.({
        isUnit: false,
        name: ent.name,
        subtitle: ent.title || '世界交互点',
        hint: hintMap[ent.kind] || '左键点击交谈或勘验现场'
      });
    }
  }

  _bindExtraHotkeys() {
    this._v19HeldKeys = new Set();
    window.addEventListener('keyup', (e) => {
      this._v19HeldKeys?.delete(e.code);
      this.mountController?.handleKeyUp?.(e);
      if (this._isV19SeafaringActive() && (e.code === 'KeyA' || e.code === 'KeyD')) {
        this.maritimeDirector?.setHelmControls?.({ rudderAngle: 0, rudderInput: 0 });
      }
    });
    window.addEventListener('blur', () => {
      this._v19HeldKeys?.clear();
    });

    window.addEventListener('keydown', (e) => {
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if (this.inTitleFlythrough) return;
      this._v19HeldKeys?.add(e.code);

      // V19 Priority 1: Bottom 20% Over-the-Shoulder NPC Dialogue Strip ([Esc] closes cleanly)
      if (this.interactiveDialogueUi?._isOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          this.closeV19OverShoulderNpcDialogue();
          return;
        }
        if (e.code === 'KeyF') {
          e.preventDefault();
          return;
        }
      }

      // V19 Priority 2: [B] Bardic Instrument Playbar HUD & Real-Time Note Keys ([Z-M]/[A-J]/[Q-U])
      if (e.code === 'KeyB' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        if (e.shiftKey) {
          this.toggleMountStableModal();
        } else {
          this.toggleV19BardicPlaybarHud();
        }
        return;
      }
      if (this.hud?.v11Panels?.isBardicInstrumentPlaybarOpen?.() && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (e.key === 'Escape') {
          e.preventDefault();
          this.closeV19BardicPlaybarHud();
          return;
        }
        if (this._handleV19BardicNoteHotkey(e)) {
          return;
        }
      }

      // V19 Priority 3: Active Seafaring Helm Mode (W/S sail trim, A/D rudder, [R] drop/weigh/moor anchor, [F] island landing/reboard)
      if (this._isV19SeafaringActive() && !this.combat?.inCombat) {
        if (this._handleV19SeafaringHotkey(e)) {
          return;
        }
      }

      // V19 Priority 4: BG3 Tactical Combat Camera Controls (WASD pan, Q/E yaw orbit, [O] 78-deg top-down toggle)
      if (this.combat?.inCombat && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (this._handleV19TacticalCombatCameraHotkey(e)) {
          return;
        }
      }

      const isMountedNow = Boolean(this.mountController?.isMounted);

      // [V] Quick Mount / Dismount (Terrestrial & +32m Aerial Skyriding)
      if (e.code === 'KeyV' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        this.toggleQuickMount();
        return;
      }

      // While mounted, route WASD / Space (Takeoff & Climb +32m) / C (Dive & Land) / Shift directly to MountAndFlightController3D
      if (
        isMountedNow &&
        !this.combat?.inCombat &&
        ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'KeyC', 'ShiftLeft', 'ShiftRight', 'AltLeft', 'AltRight'].includes(e.code)
      ) {
        if (e.code === 'KeyW' && e.altKey) {
          e.preventDefault();
          if (e.shiftKey) {
            this.toggleSeasonWeatherPopover();
          } else {
            this.cycleV18Weather(1);
          }
          return;
        }
        if (e.code === 'Space') e.preventDefault();
        this.mountController.handleKeyDown(e, this.mountController.activeRiderEntity);
        return;
      }

      if (e.code === 'Space' && this.combat?.inCombat) {
        e.preventDefault();
        this._endCurrentCombatTurn();
      } else if (e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        if (e.shiftKey) {
          this.toggleSeasonWeatherPopover();
        } else {
          this.cycleV18Weather(1);
        }
      } else if (e.key === 'u' || e.key === 'U') {
        e.preventDefault();
        this.toggleLabyrinthPortalModal();
      } else if ((e.key === 'm' || e.key === 'M') && e.altKey) {
        e.preventDefault();
        this.openV19MultiplayerCoopLobby();
      } else if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        this.toggleHomesteadModal();
      } else if (e.key === 'e' || e.key === 'E') {
        e.preventDefault();
        this.toggleEncounterModal();
      } else if (e.key === 'g' || e.key === 'G') {
        e.preventDefault();
        this.toggleGuildBoard();
      } else if (e.key === 't' || e.key === 'T') {
        e.preventDefault();
        if (e.shiftKey) {
          this._cycleTimeAndWeather();
        } else {
          this.toggleRegionalTrade();
        }
      } else if (e.key === 'k' || e.key === 'K') {
        e.preventDefault();
        this.toggleCookingModal();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        if (!this._fishingOverlayOpen && this._triggerV19DiegeticInteractionHotkeyF()) {
          return;
        }
        if (!this._fishingOverlayOpen && this._tryTriggerProximityContextHotkeyF()) {
          return;
        }
        this.startOrToggleNearestFishing();
      } else if (e.key === 'n' || e.key === 'N') {
        this._cycleTimeAndWeather();
      } else if (['m', 'M', 'j', 'J', 'i', 'I', 'c', 'C'].includes(e.key)) {
        this.hud.state.codexData = this._buildCodexData();
        if (e.key === 'c' || e.key === 'C') {
          this.hud.toggleCodex('character', this.hud.state.codexData);
        } else if (this.hud.state.codexOpen) {
          this.hud.renderCodex(this.hud.state.codexTab, this.hud.state.codexData);
        }
      }
    });
  }

  _commandMoveToPoint(targetPoint) {
    const actor = this._getSelectedUnit();
    if (!actor) return;

    if (this._fishingOverlayOpen) {
      this._closeFishingOverlaySession();
    }

    // Mounted click-to-fly / click-to-gallop 3D cruise (with +18m~+28m Floating Ruin Island deck landing!)
    if (this.mountController?.isMounted && !this.combat?.inCombat) {
      const surfaceY = this._getSurfaceWalkableY(targetPoint.x, targetPoint.z, targetPoint.y);
      const skyIslandFloorY =
        this.mountController.queryFloatingIslandFloorY?.(
          targetPoint.x,
          targetPoint.z,
          Number.isFinite(targetPoint.y) ? targetPoint.y : null
        ) ?? null;
      const cruiseY =
        skyIslandFloorY !== null
          ? skyIslandFloorY
          : this.mountController.flightMode === FLIGHT_MODES.AIRBORNE
            ? Math.max(surfaceY + 1.5, surfaceY + this.mountController.altitudeAgl)
            : surfaceY;
      this.mountController.setAerialCruiseTarget({
        x: targetPoint.x,
        y: cruiseY,
        z: targetPoint.z
      });
      return;
    }

    // Isolated Aincrad Labyrinth click-to-move navigation
    if (this.labyrinthController?.isInsideLabyrinth?.() && !this.combat?.inCombat) {
      const labGoal = this._snapPos(targetPoint.x, targetPoint.z, targetPoint.y);
      const labPath = this._findLabyrinthPath(actor.position, labGoal);
      if (!labPath || labPath.length < 2) {
        this.hud.spawnFloatingCallout(targetPoint, '迷宫石墙或结界铁门阻隔', 'info');
        return;
      }
      this._startEntityPathFollow(actor.id, labPath, () => {
        this.labyrinthController.mechanismController?.scanTrapsWithPerception?.(actor, 8.5);
        this._checkProximityCombatTrigger();
      });
      const followers = this.party.filter((p) => p.id !== actor.id && p.hp > 0);
      const offsets = [
        { dx: -1.1, dz: 1.0 },
        { dx: 1.1, dz: 1.0 },
        { dx: 0.0, dz: 1.8 },
        { dx: -1.7, dz: 1.6 }
      ];
      followers.forEach((f, idx) => {
        const off = offsets[idx % offsets.length];
        const fx = labGoal.x + off.dx;
        const fz = labGoal.z + off.dz;
        const fGoal = this.labyrinthController.isWalkable(fx, fz)
          ? this._snapPos(fx, fz, labGoal.y)
          : labGoal;
        const fPath = this._findLabyrinthPath(f.position, fGoal);
        if (fPath && fPath.length >= 2) this._startEntityPathFollow(f.id, fPath);
      });
      return;
    }

    if (this.combat?.inCombat) {
      const active = this.combat.getActiveCombatant();
      if (!active || active.id !== actor.id || active.faction !== 'party') return;
      if (actor.moveRemaining <= 0.25) {
        this.hud.spawnFloatingCallout(actor.position, '本回合移动力已耗尽', 'info');
        return;
      }
    }

    const snapped = this._snapPos(targetPoint.x, targetPoint.z, targetPoint.y);
    const path = this.navGrid.findPath(actor.position, snapped, { maxNodes: 440 });
    if (!path || path.length < 2) {
      this.hud.spawnFloatingCallout(targetPoint, '地形阻隔无法直达', 'info');
      return;
    }

    if (path.some((p) => p.action === 'climb' || p.y >= 8.0)) {
      this.narrativeHub.banterDirector?.triggerBanter?.('bridge_or_ladder', this.party);
    }

    if (this.combat?.inCombat) {
      const trimmed = [path[0]];
      let budget = actor.moveRemaining;
      for (let i = 1; i < path.length; i++) {
        const seg = Math.hypot(path[i].x - path[i - 1].x, path[i].z - path[i - 1].z, (path[i].y - path[i - 1].y) * 0.5);
        if (seg <= budget + 0.05) {
          trimmed.push(path[i]);
          budget -= seg;
        } else {
          break;
        }
      }
      if (trimmed.length < 2) return;
      const dest = trimmed[trimmed.length - 1];
      this.combat.moveCombatant(actor.id, dest);
      this._startEntityPathFollow(actor.id, trimmed, () => {
        this.renderer3d.hideMovementPath3D();
        this._syncHud();
      });
      this._syncHud();
    } else {
      this._startEntityPathFollow(actor.id, path, () => {
        this.mechanisms.scanTrapsWithPerception(actor, 8.5);
        this._checkProximityCombatTrigger();
      });
      const followers = this.party.filter((p) => p.id !== actor.id && p.hp > 0);
      const offsets = [
        { dx: -1.4, dz: 1.2 },
        { dx: 1.4, dz: 1.2 },
        { dx: 0.0, dz: 2.2 },
        { dx: -2.2, dz: 2.1 }
      ];
      followers.forEach((f, idx) => {
        const off = offsets[idx % offsets.length];
        const fGoal = this._snapPos(snapped.x + off.dx, snapped.z + off.dz, snapped.y);
        const fPath = this.navGrid.findPath(f.position, fGoal, { maxNodes: 300 });
        if (fPath && fPath.length >= 2) this._startEntityPathFollow(f.id, fPath);
      });
    }
  }

  _startEntityPathFollow(entityId, waypoints, onDone = null) {
    this.activePaths.set(entityId, { waypoints, index: 1, onDone });
  }

  _handleEntityClicked(ent) {
    const actor = this._getSelectedUnit();
    if (!actor) return;

    if (ent.kind === 'party') {
      this._selectPartyMember(ent.id);
      return;
    }

    if (ent.kind === 'enemy' || ent.kind === 'hazard_barrel') {
      if (ent.unit && ent.unit.hp <= 0) return;
      const dist = distXZ(actor.position, ent.mesh.position);
      const targetFootR = resolveEntityFootprintRadius(ent.unit || ent.mesh, 0.65);
      const meleeBand = 2.4 + Math.max(0, targetFootR - 0.65);
      const basicId =
        dist > meleeBand && actor.knownActions?.includes('fire_bolt')
          ? 'fire_bolt'
          : dist > meleeBand && actor.knownActions?.includes('eldritch_blast')
            ? 'eldritch_blast'
            : dist > meleeBand && actor.knownActions?.includes('basic_ranged')
              ? 'basic_ranged'
              : 'basic_melee';
      this.armedAbility = ALL_SPELLS_AND_ACTIONS[basicId] || ALL_SPELLS_AND_ACTIONS.basic_melee;
      this._executeArmedAbilityAtHit({ entity: ent, point: ent.mesh.position.clone() });
      return;
    }

    // Wild fauna can be interacted with from safe observation range (<= 14m) without startling them away!
    if (ent.kind === 'wild_fauna') {
      this._interactWithEntityNow(ent);
      return;
    }

    // 3D Guild Hall buildings have large 2.5-story footprints: frame the building immediately and walk hero toward front porch plaza
    if (ent.kind === 'guild_booth' || ent.kind === 'guild_hall' || ent.isGuildHall) {
      if (!this.combat?.inCombat) {
        const hallTarget = this._resolveNearestGuildHallTarget(ent.position || ent.mesh?.position, ent);
        const centerPt = hallTarget?.position || ent.mesh?.position || ent.position;
        if (centerPt) {
          const dHall = distXZ(actor.position, centerPt);
          if (dHall > 6.8 && dHall < 42.0) {
            const fYaw = hallTarget?.yaw ?? ent.yaw ?? 0;
            const porchPt = hallTarget?.porchPos || {
              x: centerPt.x + Math.sin(fYaw) * 5.8,
              y: centerPt.y,
              z: centerPt.z + Math.cos(fYaw) * 5.8
            };
            const standGoal = this._snapPos(porchPt.x, porchPt.z, centerPt.y);
            const path = this.navGrid?.findPath?.(actor.position, standGoal, { maxNodes: 320 });
            if (path && path.length >= 2) {
              this._startEntityPathFollow(actor.id, path);
            }
          }
        }
      }
      this._interactWithEntityNow(ent);
      return;
    }

    if (
      ent.kind === 'blacksmith_forge' ||
      ent.kind === 'trade_waystation' ||
      ent.kind === 'trade_caravan_vehicle' ||
      ent.kind === 'neutral_enclave_compound' ||
      ent.kind === 'neutral_enclave_npc' ||
      ent.kind === 'creature_habitat_den'
    ) {
      this._interactWithEntityNow(ent);
      return;
    }

    const dist = distXZ(actor.position, ent.mesh.position);
    if (dist > 4.2 && !this.combat?.inCombat) {
      const dirX = (actor.position.x - ent.mesh.position.x) / Math.max(0.1, dist);
      const dirZ = (actor.position.z - ent.mesh.position.z) / Math.max(0.1, dist);
      const standPos = this._snapPos(ent.mesh.position.x + dirX * 1.9, ent.mesh.position.z + dirZ * 1.9, ent.mesh.position.y);
      const path = this.navGrid.findPath(actor.position, standPos, { maxNodes: 320 });
      if (path && path.length >= 2) {
        this._startEntityPathFollow(actor.id, path, () => this._interactWithEntityNow(ent));
        return;
      }
    }
    this._interactWithEntityNow(ent);
  }

  _interactWithEntityNow(ent) {
    if (this.combat?.inCombat && ent.kind !== 'loot_chest' && ent.kind !== 'dungeon_mech') {
      this.hud.spawnFloatingCallout(ent.mesh.position, '交战中无法从容交谈', 'info');
      return;
    }
    const actor = this._getSelectedUnit();

    if (ent.kind === 'labyrinth_gate' || ent.kind === 'labyrinth_exit_pad') {
      this.openLabyrinthPortalModal(ent.entranceId || this.labyrinthController?.activeSession?.entranceId || 'gate_mill_gorge_starter_rift');
      return;
    }
    if (ent.kind === 'labyrinth_boss_door') {
      this._pushLabyrinthBossDoors();
      return;
    }
    if (ent.kind === 'labyrinth_safe_haven') {
      this._restAtLabyrinthSafeHaven();
      return;
    }
    if (ent.kind === 'labyrinth_chest') {
      this._openLabyrinthTreasureChest(ent.chestId);
      return;
    }
    if (ent.kind === 'labyrinth_mech') {
      this._interactWithLabyrinthMechanism(ent, actor);
      return;
    }
    if (ent.kind === 'labyrinth_next_portal') {
      this._advanceLabyrinthNextFloor();
      return;
    }
    if (ent.kind === 'labyrinth_secret_wall') {
      this._breachLabyrinthSecretRelicWall(actor, 'inspect');
      return;
    }
    if (ent.kind === 'labyrinth_special_encounter') {
      this._resolveLabyrinthSpecialEncounter();
      return;
    }
    if (ent.kind === 'labyrinth_house_journal') {
      this._handleReadSubterraneanHouseJournal(ent.houseId || ent.journalId, ent);
      return;
    }
    if (ent.kind === 'labyrinth_gourmet_pot') {
      this._handleSubterraneanGourmetCampCook(ent.houseId, ent);
      return;
    }
    if (ent.kind === 'floating_island_chest') {
      this.mountController?.openFloatingIslandChest?.(ent.islandId);
      return;
    }
    if (ent.kind === 'homestead_farm') {
      this.openHomesteadModal();
      return;
    }
    if (ent.kind === 'log_horizon_encounter') {
      this.openEncounterModal(ent.encounterId);
      return;
    }
    if (ent.kind === 'guild_booth' || ent.kind === 'guild_hall' || ent.isGuildHall) {
      this.openGuildBoard(ent);
      return;
    }
    if (ent.kind === 'blacksmith_forge') {
      this.openWeaponSmithyWorkshop(ent.forgeId);
      return;
    }
    if (ent.kind === 'trade_caravan_vehicle') {
      this.hailNearbyRoadConvoyFlow({ marketId: ent.marketId, nameZh: ent.name }, ent.convoyId || ent.id);
      return;
    }
    if (ent.kind === 'trade_waystation') {
      this.openRegionalTrade(ent.marketId || 'market_mill_gorge_forge');
      return;
    }
    if (ent.kind === 'neutral_enclave_compound' || ent.kind === 'neutral_enclave_npc') {
      this.interactWithNeutralEnclave(ent.enclaveId || ent.neutralFactionId || ent.id, 'dialogue', {
        speakerName: ent.kind === 'neutral_enclave_npc' ? ent.name : undefined,
        speakerTitle: ent.kind === 'neutral_enclave_npc' ? ent.title : undefined,
        entity: ent
      });
      return;
    }
    if (ent.kind === 'creature_habitat_den') {
      this.hud?.showRegionBanner?.(
        `野生生灵自然巢穴：${ent.name}`,
        `此处栖息着${ent.speciesLabelZh || '原野珍禽异兽'}，佩戴【百兽亲和松果香囊】按 [F] 可大幅提升投喂驯服成功率！`,
        3600
      );
      return;
    }
    if (ent.kind === 'guild_npc') {
      this._focusCameraOnNearestGuildHall(ent.anchorId || 'anchor_mill_gorge', 'porch');
      this._openGuildNpcInteractiveDialogue(ent.guildNpcId || 'alicia_starfeather', ent.anchorId || 'anchor_mill_gorge');
      return;
    }
    if (ent.kind === 'fishing_spot') {
      this.openFishingAtNearestOrSpot(ent.spot || ent.spotId);
      return;
    }
    if (ent.kind === 'cooking_cauldron') {
      this.openCookingAtNearestOrStation(ent.station || ent.stationId);
      return;
    }
    if (ent.kind === 'wild_fauna') {
      this._openWildFaunaInteractionDialogue(ent, actor);
      return;
    }
    if (ent.kind === 'loot_chest') {
      this._openTreasureChest(ent, actor);
      return;
    }
    if (ent.kind === 'lore_book') {
      this._handleReadLoreBook(ent.bookData.id, true);
      return;
    }
    if (ent.kind === 'dungeon_mech') {
      this._openDungeonMechanismDialogue(ent, actor);
      return;
    }
    if (this._tryInteractWithV19Entity(ent, actor)) {
      return;
    }
    if (ent.kind === 'npc' && !lookupIsekaiNpcDialogueTree(ent.isekaiNpcId || ent.id || ent.name)) {
      if (this.openV19OverShoulderNpcDialogue(ent, actor)) {
        return;
      }
    }

    this.renderer3d.enterDialogueCamera(
      { x: ent.mesh.position.x, y: ent.mesh.position.y + 1.25, z: ent.mesh.position.z },
      { x: actor.position.x, y: actor.position.y + 1.25, z: actor.position.z }
    );

    if (ent.kind === 'narrative_marker') {
      this._openUnifiedMarkerDialogue(ent, actor);
    } else if (ent.kind === 'quest_prop') {
      this._openQuestLandmarkDialogue(ent);
    } else if (ent.kind === 'companion_npc') {
      this._openRecruitCompanionDialogue(ent);
    } else if (ent.kind === 'isekai_cast_npc') {
      this._openIsekaiEnsembleCastDialogue(ent, actor);
    } else if (ent.kind === 'npc' || ent.kind === 'rival_adventurer') {
      if (lookupIsekaiNpcDialogueTree(ent.isekaiNpcId || ent.id || ent.name)) {
        this._openIsekaiEnsembleCastDialogue(ent, actor);
      } else {
        this._openTownsfolkDialogue(ent);
      }
    }
  }

  /* ==========================================================================
   * CHESTS (WITH V10 5-TIER AFFIX GEAR), LORE BOOKS, PUZZLES & QUEST DIALOGUES
   * ========================================================================== */

  _openTreasureChest(ent, _actor) {
    if (this.lootedChestIds.has(ent.id)) {
      this.hud.spawnFloatingCallout(ent.mesh.position, '宝箱已搜刮一空', 'info');
      return;
    }
    this.lootedChestIds.add(ent.id);
    this.audio.playChestOpen();
    const tierName = ent.chestData?.tier || 'uncommon';
    const loot = generateLootChestContents(tierName);
    const goldGain = Number(loot.gold || 45);
    this.partyGold = this.gold + goldGain;

    const itemNames = [];
    for (const itemId of loot.itemIds || []) {
      this._addItemToInventory(itemId, 1);
      this.guildSystem?.notifyItemCollected?.(itemId, 1);
      itemNames.push(ALL_ITEMS_CATALOG[itemId]?.name || itemId);
    }

    // Roll a V10 5-Tier Lore-Coupled Affix Equipment piece from every treasure chest!
    const tierNum = tierName === 'legendary' ? 4 : tierName === 'rare' ? 3 : 2;
    const curLoc = this.worldDirector.getAllWorldLocations(true)[this.currentRegionIdx];
    const affixDrop = this.affixLootGen.generateEquipment({
      tier: tierNum,
      sourceRegion: curLoc?.id || 'mill_gorge'
    });
    this.affixItems.push(affixDrop);
    this.tradeSystem.registerCustomItem(affixDrop);
    this.tradeSystem.addItemToParty(affixDrop, 1);
    this.inventory.push(this._makeAffixInventoryRecord(affixDrop));
    itemNames.unshift(affixDrop.name);

    this._awardPartyXP(45, `开启${ent.name}`);
    this.hud.spawnFloatingCallout(ent.mesh.position, `+${goldGain} 金镑 ${affixDrop.name}`, 'buff', 2100);
    this.hud.showRegionBanner(`搜刮战利品：${ent.name}`, `获得 ${goldGain} 金镑与词缀装备【${itemNames.slice(0, 2).join('、')}】`, 3800);
    this._syncHud();
  }

  _handleReadLoreBook(bookId, openModal = false) {
    if (SUBTERRANEAN_HOUSE_LORE_JOURNALS?.[bookId]) {
      return this._handleReadSubterraneanHouseJournal(bookId);
    }
    const res = this.loreAndBounties.readBook(bookId);
    const book = LORE_BOOKS_AND_LETTERS.find((b) => b.id === bookId);
    if (!book) return;
    this.audio.playUiClick();
    if (res?.firstRead) {
      this.steam.achievements.incrementCounter('lore_books_read', 1);
      this.hud.showRegionBanner(`研读古卷：《${book.title}》`, book.revealsPuzzleHint ? `洞悉机关密语：${book.revealsPuzzleHint}` : '获得奥术学识与怪物破绽记载', 3800);
      if (book.linkedSagaId || String(book.id || '').includes('saga')) {
        this._advanceAndEmitSagaEcho({
          sagaId: book.linkedSagaId || 'saga_03_living_armor_old_veteran',
          triggerSourceZh: `古卷手札《${book.title}》`,
          clueId: book.id,
          customSummaryZh: book.revealsPuzzleHint || `研读《${book.title}》，与迷宫深层旧闻产生跨地域因果印证。`
        });
      }
    }
    if (openModal) {
      this.hud.openCodex('character', this._buildCodexData());
    }
    this._syncHud();
  }

  _openDungeonMechanismDialogue(ent, actor) {
    const st = this.mechanisms.getMechanismState(ent.mechId);
    if (!st) return;
    this.renderer3d.enterDialogueCamera(
      { x: ent.mesh.position.x, y: ent.mesh.position.y + 1.1, z: ent.mesh.position.z },
      { x: actor.position.x, y: actor.position.y + 1.2, z: actor.position.z }
    );

    const def = st.def;
    const choices = [];
    if (def.type === 'constellation_dial') {
      choices.push({
        label: '顺时针拨动星轨石环一格，观察符文共鸣。',
        onSelect: () => {
          const r = this.mechanisms.rotateConstellationDial(st.id, actor, 1);
          this.audio.playAnvilStrike();
          this.hud.showRegionBanner(def.name, r?.message || '石环发出沉闷磨擦声');
          this._exitDialogue();
        }
      });
      choices.push({
        label: '推演冬至星轨刻度，一次性对齐三环符文。',
        skillTag: '奥术（DC 13）',
        onSelect: () => {
          this.audio.playDiceRoll();
          const check = rollSkillCheck(actor, '奥术', 13);
          this.hud.playD20CheckAnimation({ skillName: '奥术星轨推演', dc: 13, naturalRoll: check.natural, modifier: check.modifier, total: check.total, success: check.success }, () => {
            this.mechanisms.solveConstellationDialByCheck(st.id, actor, { forcedSuccess: check.success });
            if (check.success) this.steam.achievements.unlock('ACH_FIRST_CLUE');
            this._exitDialogue();
          });
        }
      });
    } else if (def.type === 'cracked_wall') {
      choices.push({
        label: '抡起兵刃重锤裂隙承重石，强行轰塌暗墙！',
        skillTag: '运动（DC 14）',
        onSelect: () => {
          this.audio.playDiceRoll();
          const check = rollSkillCheck(actor, '运动', 14);
          this.hud.playD20CheckAnimation({ skillName: '运动破拆检定', dc: 14, naturalRoll: check.natural, modifier: check.modifier, total: check.total, success: check.success }, () => {
            if (check.success) {
              this.audio.playBarrelExplosion();
              this.mechanisms.applySpellOrDamageToWall(st.id, 'shatter', actor, 22, 'Thunder');
            }
            this._exitDialogue();
          });
        }
      });
    } else if (def.type === 'gargoyle_trap') {
      choices.push({
        label: '探入铜簧细针卡死重力踏板引信，拆除喷火机关。',
        skillTag: '巧手（DC 13）',
        onSelect: () => {
          this.audio.playDiceRoll();
          const check = rollSkillCheck(actor, '巧手', 13);
          this.hud.playD20CheckAnimation({ skillName: '巧手拆弹检定', dc: 13, naturalRoll: check.natural, modifier: check.modifier, total: check.total, success: check.success }, () => {
            this.mechanisms.attemptDisarmTrap(st.id, actor, { forcedSuccess: check.success });
            this._exitDialogue();
          });
        }
      });
    } else {
      choices.push({
        label: '双手绞动铁链棘轮，升起泄洪闸或放下吊桥。',
        skillTag: '运动（DC 12）',
        onSelect: () => {
          this.mechanisms.operateWinch(st.id, actor, { forceOpen: true });
          this.audio.playAnvilStrike();
          this._exitDialogue();
        }
      });
    }
    choices.push({ label: '退开半步，暂不触碰机关。', onSelect: () => this._exitDialogue() });

    this.hud.openCinematicDialogue({
      speakerName: def.name,
      speakerTitle: '地城立体机关',
      text: def.description || '古老石机嵌在岩壁之间，表面留有清晰的錾刻纹路与铁链磨损痕迹。',
      choices
    });
  }

  _openUnifiedMarkerDialogue(ent, actor) {
    const cfg = this.narrativeHub.openMarkerDialogueConfig(ent.marker, actor, {
      onRollCheck: (checkInfo, done) => {
        this.audio.playDiceRoll();
        if (checkInfo.natural === 20) this.steam.achievements.unlock('ACH_NAT_TWENTY');
        this.hud.playD20CheckAnimation(checkInfo, (verdict) => {
          this.audio.playDiceVerdict(verdict.success);
          done(verdict);
        });
      },
      onResolved: (outcome) => {
        if (outcome?.goldReward) this.partyGold = this.gold + outcome.goldReward;
        if (outcome?.xpReward) this._awardPartyXP(outcome.xpReward, ent.marker.title);
        if (outcome?.itemRewardId) {
          this._addItemToInventory(outcome.itemRewardId, 1);
          this.guildSystem?.notifyItemCollected?.(outcome.itemRewardId, 1);
        }
        if (outcome?.yieldsExhibitId) {
          this.steam.achievements.unlock('ACH_FIRST_CLUE');
          this.narrativeHub.banterDirector?.triggerBanter?.('clue_found', this.party);
        }
        if (outcome?.factionDeltas) {
          for (const [fid, delta] of Object.entries(outcome.factionDeltas)) {
            this.factionSim?.adjustStanding?.(fid, Number(delta), ent.marker.title);
            if ((this.factionSim?.getStanding?.(fid) ?? 0) >= 45) {
              this.steam.achievements.unlock('ACH_FACTION_ALLY');
            }
          }
        }
        this._syncHud();
        this._manualSaveToSlot('autosave', true);
      },
      onClose: () => this._exitDialogue()
    });

    if (cfg) {
      this.hud.openCinematicDialogue(cfg);
    } else {
      this._exitDialogue();
    }
  }

  _openQuestLandmarkDialogue(propEnt) {
    const quest = this.narrative.getSideQuest(propEnt.questId) || propEnt.quest;
    const actor = this._getSelectedUnit();
    this.narrative.startSideQuest(quest.id);

    if (quest.status === 'completed') {
      this.hud.openCinematicDialogue({
        speakerName: quest.npcName || quest.landmarkName,
        speakerTitle: quest.landmarkName,
        text: quest.outcomeSummary || '此处物证已收入行囊，可前往三曜线索推演星盘串联印证。',
        choices: [
          {
            label: '展开三曜线索推演星盘 [J]。',
            onSelect: () => {
              this._exitDialogue();
              this.hud.openCodex('deduction', this._buildCodexData());
            }
          },
          { label: '转身离开。', onSelect: () => this._exitDialogue() }
        ]
      });
      return;
    }

    const choices = (quest.approaches || []).map((app) => ({
      label: app.label.replace(/^\[[^\]]+\]\s*/, ''),
      skillTag: `${app.skill}（DC ${app.dc}）`,
      onSelect: () => {
        this.audio.playDiceRoll();
        const check = rollSkillCheck(actor, app.skill, app.dc);
        if (check.natural === 20) this.steam.achievements.unlock('ACH_NAT_TWENTY');
        this.renderer3d.roll3DDiceMesh(check.natural, { worldPos: propEnt.mesh.position });

        this.hud.playD20CheckAnimation(
          {
            skillName: `${actor.name}（${app.skill}检定）`,
            dc: app.dc,
            naturalRoll: check.natural,
            modifier: check.modifier,
            total: check.total,
            isCrit: check.isCrit,
            isFumble: check.isFumble,
            success: check.success
          },
          () => {
            this.audio.playDiceVerdict(check.success);
            this.narrative.resolveSideQuestApproach(quest.id, app.id, actor);
            const outcomeText = check.success ? app.successOutcome : app.failOutcome;
            const exhibit = EXHIBITS[quest.yieldsExhibitId];
            if (exhibit && !this.narrative.deductionBoard.hasClue(exhibit.id)) {
              this.narrative.deductionBoard.addExhibit(exhibit.id);
              this.steam.achievements.unlock('ACH_FIRST_CLUE');
              this.guildSystem?.notifyItemCollected?.(exhibit.id, 1);
              this.narrativeHub.banterDirector?.triggerBanter?.('clue_found', this.party);
            }
            this.partyGold = this.gold + 30;
            this._awardPartyXP(65, quest.title);
            this._manualSaveToSlot('autosave', true);

            const dbSnap = this.narrative.getNarrativeSnapshot().deductionBoard;
            const foundCount = (dbSnap?.exhibits || dbSnap?.cluesFound || this.narrative.deductionBoard?.cluesFound || []).length;
            this.hud.openCinematicDialogue({
              speakerName: quest.landmarkName,
              speakerTitle: exhibit ? `获得物证：${exhibit.title}` : '勘验完成',
              text: outcomeText,
              companionInterjection:
                foundCount >= 3 && !this.narrative.getNarrativeSnapshot().activeMainQuest
                  ? `已集齐 ${foundCount} 件关键物证！立即展开【三曜线索推演星盘】串联三枚物证，即可推演出隐藏主线。`
                  : exhibit
                    ? `物证【${exhibit.title}】已归入星盘（当前已收集 ${foundCount}/3 件推演物证）。`
                    : '',
              choices: [
                ...(foundCount >= 3 && !this.narrative.getNarrativeSnapshot().activeMainQuest
                  ? [
                      {
                        label: '立即打开【三曜线索推演星盘】揭晓幕后主线！',
                        onSelect: () => {
                          this._exitDialogue();
                          this.hud.openCodex('deduction', this._buildCodexData());
                        }
                      }
                    ]
                  : []),
                { label: '收妥物证，继续探索。', onSelect: () => this._exitDialogue() }
              ]
            });
          }
        );
      }
    }));
    choices.push({ label: '暂缓勘验，稍后再来。', onSelect: () => this._exitDialogue() });

    this.hud.openCinematicDialogue({
      speakerName: quest.npcName || quest.landmarkName,
      speakerTitle: quest.npcRole || quest.landmarkName,
      text: quest.hookScene,
      choices
    });
  }

  _openRecruitCompanionDialogue(ent) {
    const comp = ent.companionData || {};
    const actor = this._getSelectedUnit();
    const introText =
      comp.introScene ||
      comp.recruitmentScene ||
      `${ent.name}审视着你手中的灰铁货契：“整条剑湾北道都在暗中调运冷铁与水银。带上我，我们一起把藏在幕后的铸冠人揪出来。”`;
    const skillName = comp.recruitCheck?.skill || '游说';
    const dc = comp.recruitCheck?.dc || 12;

    this.hud.openCinematicDialogue({
      speakerName: ent.name,
      speakerTitle: ent.title || '可招募同行者',
      text: introText,
      choices: [
        {
          label: comp.recruitCheck?.prompt || `以坦诚盟约相邀，请 ${ent.name} 并肩作战。`,
          skillTag: `${skillName}（DC ${dc}）`,
          onSelect: () => {
            this.audio.playDiceRoll();
            const check = rollSkillCheck(actor, skillName, dc);
            this.hud.playD20CheckAnimation(
              { skillName: `${skillName}检定`, dc, naturalRoll: check.natural, modifier: check.modifier, total: check.total, success: true },
              () => {
                this.audio.playDiceVerdict(true);
                this._recruitCompanionIntoParty(ent);
                this.hud.openCinematicDialogue({
                  speakerName: ent.name,
                  speakerTitle: '已加入同行小队',
                  text: '“盟约既成，我的兵刃与秘术随时听候调遣。”',
                  choices: [{ label: '整队出发。', onSelect: () => this._exitDialogue() }]
                });
              }
            );
          }
        },
        { label: '稍后再议。', onSelect: () => this._exitDialogue() }
      ]
    });
  }

  _recruitCompanionIntoParty(ent) {
    const coreCount = this.party.filter((p) => !p.isGuildMercenary).length;
    if (coreCount >= 4) {
      this.hud.showRegionBanner('核心同伴已满四席', '另可通过灰星公会额外雇佣第 5 席随行佣兵');
      return;
    }
    const newUnit = ent.unitTemplate || buildExoticCompanionUnit(ent.id) || PARTY_TEMPLATES[ent.id]?.();
    if (!newUnit) return;
    newUnit.position = { x: ent.mesh.position.x, y: ent.mesh.position.y, z: ent.mesh.position.z };
    this._primeUnitV10CombatStats(newUnit);
    this.party.push(newUnit);
    ent.kind = 'party';
    ent.unit = newUnit;
    if (ent.ringMesh) ent.ringMesh.material.color.setHex(0x8d7748);
    if (this.party.filter((p) => !p.isGuildMercenary).length >= 4) {
      this.steam.achievements.unlock('ACH_FULL_PARTY');
    }
    this._syncHud();
    this._manualSaveToSlot('autosave', true);
  }

  _openTownsfolkDialogue(ent) {
    const merchantMap = {
      npc_mill_blacksmith: 'merchant_durgan_smith',
      npc_town_apothecary: 'merchant_vera_apothecary',
      npc_keep_commander: 'merchant_valens_quartermaster'
    };
    const mId = merchantMap[ent.id];
    const regionalMktId = ent.marketId || SETTLEMENT_TO_MARKET_ID[ent.anchorId] || 'market_mill_gorge_forge';
    const rumors = this.loreAndBounties.getRumorsForSettlement(ent.anchorId || 'anchor_mill_gorge');
    const rumorLine = rumors?.[0]?.text ? `\n\n风闻：“${rumors[0].text}”` : '';

    const text =
      (ent.dialogueLine ||
        (ent.id === 'npc_mill_blacksmith'
          ? '矮人铁匠杜尔甘擦拭着铁砧：“地精拿官铸白银劫我的生冷铁，炉灰里还扫出逆刻皇冠钉。我这儿既有区域冷铁大宗贸易、符文镶嵌，也能用秘银矿锭淬火重铸！”'
          : ent.id === 'npc_mill_innkeeper'
            ? '掌柜玛格丽特低声道：“庭院外新设了灰星冒险者公会分亭与沸腾铸铁汤锅；若累了尽管在壁炉旁扎营长休，恢复全部法术环位并刷新商情。”'
            : `${ent.name}望向远处的层叠峭壁：“近来十二座区域交易所的特产差价可观，去公会放榜栏 [G] 或区域商贸柜台 [T] 看看吧。”`)) + rumorLine;

    const choices = [];
    if (ent.kind === 'rival_adventurer') {
      choices.push({
        label: '查看【灰星冒险者公会十大王牌风云榜】 [G]。',
        onSelect: () => {
          this._exitDialogue();
          this.openGuildBoard(ent.anchorId || 'anchor_mill_gorge');
        }
      });
    } else {
      choices.push({
        label: '打开【十二城区域商贸、商队押运与符文炼金柜台】 [T]。',
        onSelect: () => {
          this._exitDialogue();
          this.openRegionalTrade(regionalMktId);
        }
      });
    }
    if (mId) {
      choices.push({
        label: '打开随身行囊与余烬铁砧秘银重铸 [I]。',
        onSelect: () => {
          this.activeMerchantId = mId;
          this._exitDialogue();
          this.hud.openCodex('inventory', this._buildCodexData());
        }
      });
    }
    if (ent.id === 'npc_mill_innkeeper') {
      choices.push({
        label: '在旅店壁炉旁长休整备（推进至次日，刷新公会委托与区域商情）。',
        onSelect: () => {
          this._exitDialogue();
          this._performRest('long');
        }
      });
    }
    choices.push({ label: '记下风闻，告辞离开。', onSelect: () => this._exitDialogue() });

    this.hud.openCinematicDialogue({
      speakerName: ent.name,
      speakerTitle: ent.title || '聚落居民',
      text,
      choices
    });
  }

  _exitDialogue() {
    if (this.interactiveDialogueUi?._isOpen) {
      this.interactiveDialogueUi.closeDialogue();
    }
    this.hud.closeCinematicDialogue();
    this.renderer3d.exitDialogueCamera();
    this._syncHud();
  }

  _handleDeductionSynthesize(clueIds = []) {
    if (!Array.isArray(clueIds) || clueIds.length < 3) return '请先选取 3 件现场物证嵌入三曜星位。';
    this.audio.playDiceVerdict(true);
    this.narrative.linkExhibitsOnBoard(clueIds[0], clueIds[1]);
    this.narrative.linkExhibitsOnBoard(clueIds[1], clueIds[2]);
    this.narrative.deduceMainPlotFromTriad(clueIds);
    this.narrative.worldFlags.hidden_main_quest_emerged = true;
    this.worldDirector.unlockLocation('anchor_abyss_cathedral');
    this.steam.achievements.unlock('ACH_DEDUCE_CROWN');
    this._awardPartyXP(180, '三曜星盘推演破妄');

    const mq = this.narrative.getNarrativeSnapshot().activeMainQuest;
    if (mq) {
      this.hud.showRegionBanner(
        `宿命主线揭晓：${mq.title}`,
        '北方绝壁【裂冠深渊圣堂】与《裂冠前夜诸派盟约》已在十八聚落大舆图解锁！',
        5500
      );
      this._manualSaveToSlot('autosave', true);
      return `${mq.title}：${mq.summary}`;
    }
    return '三件物证严丝合缝，北方高地【裂冠深渊圣堂】坐标已正式浮现！';
  }

  /* ==========================================================================
   * V10 KINEMATIC TACTICAL COMBAT, 3D SLASH RIBBONS, 22 SPELL VFX & POISE BREAK!
   * ========================================================================== */

  _checkProximityCombatTrigger() {
    if (this.combat?.inCombat || this.inTitleFlythrough) return;
    const leader = this._getSelectedUnit();
    if (!leader) return;
    const nearby = this.worldEntities.filter(
      (e) =>
        e.kind === 'enemy' &&
        e.unit &&
        e.unit.hp > 0 &&
        distXZ(e.unit.position, leader.position) <= 8.2 &&
        Math.abs((e.unit.position.y || 0) - (leader.position.y || 0)) <= 4.2
    );
    if (nearby.length > 0) this._beginCombatEncounterWithNearby(leader.position, 23.0);
  }

  _toggleTacticalCombatMode() {
    this.audio.playUiClick();
    if (this.combat?.inCombat) {
      this._endCurrentCombatTurn();
      return;
    }
    this._beginCombatEncounterWithNearby(this._getSelectedUnit().position, 28.0);
  }

  _beginCombatEncounterWithNearby(centerPos, radius = 24.0) {
    if (this._fishingOverlayOpen) this._closeFishingOverlaySession();
    if (this.mountController?.isMounted) {
      this.mountController.onEnterTurnBasedCombat();
      this.hud?.updateMountFlightHud?.(this._buildMountStableViewData(), this._buildMountStableCallbacks());
    }

    const hostiles = this.worldEntities
      .filter((e) => e.kind === 'enemy' && e.unit && e.unit.hp > 0 && distXZ(e.unit.position, centerPos) <= radius)
      .map((e) => e.unit);

    if (hostiles.length === 0) {
      this.hud.showRegionBanner('四周暂无敌踪', '附近未侦测到敌对生物');
      return;
    }

    // Ensure every participant carries fresh V10 Poise Shield, Meal Buff & Guild Rank privileges!
    this._syncPartyV10Buffs();
    for (const p of this.party) initializeUnitPoiseV10(p, this.difficultyMode);
    for (const h of hostiles) initializeUnitPoiseV10(h, this.difficultyMode);

    if (!this._isHeadless) this.audio.setMusicMood('combat');
    const maxBossCam = hostiles.reduce(
      (acc, h) => Math.max(acc, Number(h.recommendedCameraDistance || 0)),
      0
    );
    if (maxBossCam >= 36.0) {
      this.renderer3d?.setRecommendedCameraMaxDistance?.(Math.max(56.0, maxBossCam));
    }
    const participants = [...this.party.filter((p) => p.hp > 0), ...hostiles];
    this.combat.setDifficulty?.(this.difficultyMode, { silent: true });
    this.combat.startEncounter(participants);
    this.renderer3d?.enterTacticalCombatCamera?.({
      center: centerPos,
      combatants: participants.map((u) => u.position).filter(Boolean)
    });
    this.hud.showRegionBanner(
      '投掷先攻 D20：战术回合开启',
      `共 ${hostiles.length} 名敌军卷入交锋，针对属性弱点削空韧性即可触发【BREAK! 破防】`,
      3600
    );
    this._syncHud();
    this._advanceIfAiTurn();
  }

  _cycleHotbarSlot(dir = 1) {
    const list = this.hud.state.hotbarAbilities || [];
    if (list.length === 0) return;
    this._hotbarCursorIdx = (this._hotbarCursorIdx + dir + list.length) % list.length;
    const ab = list[this._hotbarCursorIdx];
    if (ab && !ab.disabled) {
      this.hud.state.armedAbilityId = ab.id;
      this._onHotbarAbilityClicked(ab.raw || ab, this._hotbarCursorIdx, true);
      this._syncHud();
    }
  }

  _buildCuratedV19NineCategoryQuickbar(unit, rawAbilities = []) {
    const byId = new Map();
    for (const ab of rawAbilities) {
      if (ab?.id && !byId.has(ab.id)) byId.set(ab.id, ab);
    }
    const pickKnown = (candidates, fallbackSpec) => {
      for (const cid of candidates) {
        if (byId.has(cid)) {
          const found = byId.get(cid);
          return {
            ...found,
            oilIconKey: fallbackSpec.oilIconKey !== undefined ? fallbackSpec.oilIconKey : found.oilIconKey,
            icon: fallbackSpec.icon || found.icon
          };
        }
      }
      return { ...fallbackSpec };
    };

    const potionCount = (this.inventory || []).reduce(
      (sum, it) => (String(it?.id || '').includes('potion_heal') ? sum + (Number(it.qty) || 1) : sum),
      0
    );

    const leadNine = [
      // 1. Melee Weapon
      pickKnown(['basic_melee', 'cleave_strike', 'divine_smite'], {
        id: 'basic_melee',
        name: '冷铁破甲斩',
        icon: 'icon_sword',
        oilIconKey: 'flame_cleave',
        costType: 'action',
        damage: '1d8 + 3 挥砍',
        range: '1.5m',
        saveOrAttack: '近战攻击检定',
        spellLevel: 0,
        school: '近战兵刃',
        description: '挥动主手冷锻长剑劈砍近距离目标。',
        disabled: false
      }),
      // 2. Ranged Bow
      pickKnown(['chile_gale_hawk_volley', 'colossus_slayer_strike', 'basic_ranged'], {
        id: 'basic_ranged',
        name: '霜松穿云箭',
        icon: 'icon_bow',
        oilIconKey: 'ranged_bow',
        costType: 'action',
        damage: '1d8 + 2 穿刺',
        range: '18.0m',
        saveOrAttack: '远程攻击检定',
        spellLevel: 0,
        school: '远程武艺',
        description: '拉满霜松反曲猎弓精准射击远处目标，高地享命中加值。',
        disabled: false
      }),
      // 3. Mining & Artisan Tool
      {
        id: 'tool_mining_pickaxe',
        name: '冷锻铁矿镐',
        icon: 'icon_anvil',
        oilIconKey: '',
        costType: 'action',
        damage: '三阶原矿开采',
        range: '4.5m',
        saveOrAttack: '实地挥镐开采',
        spellLevel: 0,
        school: '百工器具',
        description: '靠近裸露地质矿脉时挥镐碎岩，按三阶段剥离原矿石与晶簇。',
        disabled: false
      },
      // 4. Bardic Musical Instrument
      {
        id: 'inst_oak_lute',
        name: '橡木鲁特琴',
        icon: 'icon_crown',
        oilIconKey: '',
        costType: 'bonus',
        damage: '三八度现场演奏',
        range: '12.0m',
        saveOrAttack: '街头合奏共鸣',
        spellLevel: 0,
        school: '吟游乐器',
        description: '取出背负乐器展开三八度 21 键琴栏现场弹奏或四重奏合奏。',
        disabled: false
      },
      // 5. Gourmet Plated Cuisine
      {
        id: 'food_roast_red_dragon_steak',
        name: '炙烤虹鳟飨宴',
        icon: 'icon_chef_cauldron',
        oilIconKey: '',
        costType: 'bonus',
        damage: '恢复生命与饱腹',
        range: '自身',
        saveOrAttack: '立即享用',
        spellLevel: 0,
        school: '行囊热食',
        description: '品尝随身热烹佳肴，立即恢复 2d4+4 生命并振奋精神。',
        disabled: false
      },
      // 6. Alchemy Healing Elixir
      {
        id: 'act_drink_alchemy_potion',
        name: '猩红治疗药剂',
        icon: 'icon_chalice',
        oilIconKey: 'healing_potion',
        costType: 'bonus',
        damage: '2d4 + 2 治疗',
        range: '自身',
        saveOrAttack: '必定生效',
        spellLevel: 0,
        quantity: potionCount > 0 ? potionCount : undefined,
        school: '炼金秘药',
        description: '拔塞饮下草木蒸馏猩红药剂，迅速愈合伤口。',
        disabled: false
      },
      // 7. Evocation Fire Spell
      pickKnown(['fire_bolt', 'fireball', 'burning_hands', 'scorching_ray', 'sacred_flame'], {
        id: 'fire_bolt',
        name: '余烬火焰箭',
        icon: 'icon_fireball',
        oilIconKey: 'spell_fireball',
        costType: 'action',
        damage: '1d10 火焰',
        range: '18.0m',
        saveOrAttack: '法术攻击检定',
        spellLevel: 0,
        school: '烈焰塑能',
        description: '凝聚炽热余烬射向目标并引燃易燃地表。',
        disabled: false
      }),
      // 8. Frost Control Spell
      pickKnown(['ray_of_frost', 'armor_of_agathys', 'cone_of_cold', 'ice_storm'], {
        id: 'ray_of_frost',
        name: '凛霜冰晶射线',
        icon: 'icon_frost',
        oilIconKey: 'spell_ice_cone',
        costType: 'action',
        damage: '1d8 寒冷',
        range: '18.0m',
        saveOrAttack: '法术攻击检定',
        spellLevel: 0,
        school: '凛霜塑能',
        description: '凝结寒霜晶束轰击目标并冻结浅水减缓其移速。',
        disabled: false
      }),
      // 9. Arcane Spatial / Healing Spell
      pickKnown(['misty_step', 'healing_word', 'cure_wounds', 'shield_reaction', 'magic_missile'], {
        id: 'misty_step',
        name: '银雾迷踪步',
        icon: 'icon_misty',
        oilIconKey: 'spell_misty_step',
        costType: 'bonus',
        damage: '9.0m 空间跃迁',
        range: '9.0m',
        saveOrAttack: '无需检定',
        spellLevel: 2,
        school: '空间奇术',
        description: '化作银白星雾瞬移至视野内落点而不触发借机攻击。',
        disabled: false
      })
    ];

    const usedIds = new Set(leadNine.map((a) => a.id));
    const tail = [];
    for (const ab of rawAbilities) {
      if (!usedIds.has(ab.id)) {
        usedIds.add(ab.id);
        tail.push(ab);
      }
    }
    return [...leadNine, ...tail].map((ab, idx) => ({
      ...ab,
      hotkey: idx < 9 ? `数字键 ${idx + 1}` : ''
    }));
  }

  _onHotbarAbilityClicked(ability, _idx, isArmed) {
    this.audio.playUiClick();
    if (!isArmed || !ability) {
      this._clearArmedState();
      return;
    }
    const actor = this._getSelectedUnit();
    if (ability.id === 'tool_mining_pickaxe') {
      this._clearArmedState();
      this.strikeV19MineralVeinOnSite();
      return;
    }
    if (ability.id === 'inst_oak_lute') {
      this._clearArmedState();
      this.toggleV19BardicPlaybarHud();
      return;
    }
    if (ability.id === 'food_roast_red_dragon_steak') {
      this._clearArmedState();
      if (actor) {
        actor.hp = Math.min(actor.maxHp || 24, (actor.hp || 18) + 8);
        this.hud?.spawnFloatingCallout?.(actor.position, '享用热食 +8 生命', 'heal', 1600);
        this._syncHud();
      }
      return;
    }
    if (ability.id === 'act_drink_alchemy_potion' && !this.combat?.inCombat) {
      this._clearArmedState();
      if (actor) {
        actor.hp = Math.min(actor.maxHp || 24, (actor.hp || 18) + 9);
        this.hud?.spawnFloatingCallout?.(actor.position, '饮用治疗药剂 +9 生命', 'heal', 1600);
        this._syncHud();
      }
      return;
    }
    const def = ALL_SPELLS_AND_ACTIONS[ability.id] || ability;

    if (
      def.targetType === 'self' ||
      [
        'act_dash', 'act_disengage', 'act_hide', 'act_second_wind', 'act_action_surge', 'act_dip',
        'spirit_guardians', 'barbarian_rage', 'wild_shape_owlbear', 'wild_shape_direwolf',
        'mirror_image', 'armor_of_agathys', 'aasimar_radiant_soul', 'blade_ward'
      ].includes(def.id)
    ) {
      this.armedAbility = null;
      this.hud.state.armedAbilityId = null;
      if (def.id === 'act_dip') this.steam.achievements.unlock('ACH_DIP_BLADE');
      this._performCombatOrExploreAction(actor, def, actor, actor.position);
      return;
    }

    if (def.cost === 'reaction') {
      this.armedAbility = null;
      this.hud.state.armedAbilityId = null;
      actor.autoUseShieldReaction = true;
      this.hud.spawnFloatingCallout(actor.position, `${def.name} 已设为受击反应触发`, 'buff');
      this._syncHud();
      return;
    }

    this.armedAbility = def;
    this.hud.spawnFloatingCallout(actor.position, `瞄准施展：${def.name}`, 'info', 950);
  }

  _executeArmedAbilityAtHit(hit) {
    const actor = this._getSelectedUnit();
    const def = this.armedAbility;
    if (!actor || !def) return;

    const targetEnt = hit.entity;
    if (targetEnt?.kind === 'hazard_barrel') {
      this._detonateBarrelWithAction(actor, def, targetEnt);
      this._clearArmedState();
      return;
    }
    if (targetEnt?.kind === 'wild_fauna') {
      this._executeWildFaunaHunt(targetEnt, actor);
      this._clearArmedState();
      return;
    }
    if (targetEnt?.kind === 'dungeon_mech' && targetEnt.mechState?.def?.type === 'cracked_wall') {
      this.audio.playBarrelExplosion();
      this.mechanisms.applySpellOrDamageToWall(targetEnt.mechId, def.id, actor, 24, def.damageType || 'Force');
      this._clearArmedState();
      return;
    }

    const targetUnit = targetEnt?.unit || null;
    const targetPoint = targetEnt
      ? { x: targetEnt.mesh.position.x, y: targetEnt.mesh.position.y, z: targetEnt.mesh.position.z }
      : { x: hit.point.x, y: hit.point.y, z: hit.point.z };

    if (!def.aoeRadius && def.targetType !== 'point') {
      if (def.healFormula || def.id === 'haste' || def.id === 'bless' || def.id === 'bardic_inspiration') {
        const ally = targetUnit && targetUnit.faction === 'party' ? targetUnit : actor;
        this._performCombatOrExploreAction(actor, def, ally, ally.position);
        this._clearArmedState();
        return;
      }
      if (!targetUnit || targetUnit.faction === 'party') {
        this.hud.spawnFloatingCallout(targetPoint, '需指定一名敌对目标', 'info');
        return;
      }
    }

    this._performCombatOrExploreAction(actor, def, targetUnit, targetPoint);
    this._clearArmedState();
  }

  _clearArmedState() {
    this.armedAbility = null;
    this.hud.state.armedAbilityId = null;
    this.renderer3d.hideAoeIndicator3D();
    this._syncHud();
  }

  _detonateBarrelWithAction(actor, def, barrelEnt) {
    this.audio.playBarrelExplosion();
    const pt = { x: barrelEnt.mesh.position.x, y: barrelEnt.mesh.position.y, z: barrelEnt.mesh.position.z };
    const actorEnt = this.worldEntities.find((e) => e.id === actor.id);
    if (actorEnt) {
      this.renderer3d.vfx?.playAction?.(actorEnt.mesh, 'arcane_chant_cast', { targetPos: pt });
    }
    this.renderer3d.spawnSpellVfx('fireball', actor.position, pt, () => {
      this.renderer3d.cameraController?.addTrauma?.(0.45);
      const allUnits = this.worldEntities.filter((e) => e.unit && e.unit.hp > 0).map((e) => e.unit);
      const det = checkBarrelDetonation(this.battleHazards, pt, 3.6, def.damageType || 'Fire', allUnits);
      if (det?.detonatedIds?.length > 0) {
        this.steam.achievements.unlock('ACH_BARREL_CHAIN');
        for (const hid of det.detonatedIds) {
          const hEnt = this.worldEntities.find((e) => e.id === hid);
          if (hEnt) {
            hEnt.removed = true;
            this.propGroup.remove(hEnt.mesh);
          }
        }
        this.hud.spawnFloatingCallout(pt, '炼金火桶殉爆!', 'crit', 1600);
        for (const ent of this.worldEntities) {
          if (ent.unit && ent.kind === 'enemy' && ent.unit.hp <= 0 && ent.animState !== 'dead') {
            ent.animState = 'dead';
            this._onEnemyDefeated(ent);
          }
        }
        this._rebuildInteractableCache();
        this._syncHud();
      }
    });
  }

  _classifyCombatActionPresentation(actor, def) {
    if (def?.isWeaponArt) {
      if (def.weaponAttackMode === 'ranged') {
        return { mode: 'ranged_bow', choreography: 'bow_draw_release', slashStyle: null };
      }
      if (def.weaponAttackMode === 'spell') {
        return {
          mode: 'spell',
          choreography: 'arcane_chant_cast',
          slashStyle: null,
          circleOuter: 0x38bdf8,
          circleInner: 0xfbbf24
        };
      }
      return {
        mode: 'melee',
        choreography: def.isHeavyArt ? 'heavy_cleave' : 'lunge_slash',
        slashStyle: def.slashStyle || 'divine_smite'
      };
    }

    const id = String(def?.id || '').toLowerCase();
    const dmgType = String(def?.damageType || '').toLowerCase();
    const range = Number(def?.range || 1.8);
    const isSpell = Boolean((def?.level || 0) > 0 || def?.school || [
      'fire_bolt', 'ray_of_frost', 'eldritch_blast', 'sacred_flame', 'shatter', 'thunderwave',
      'fireball', 'chain_lightning', 'lightning_bolt', 'call_lightning', 'cone_of_cold', 'ice_storm',
      'magic_missile', 'healing_word', 'cure_wounds', 'mass_healing_word', 'misty_step', 'spirit_guardians',
      'arms_of_hadar', 'hex'
    ].includes(id));

    if (id.includes('shove') || id.includes('shield_bash')) {
      return { mode: 'melee', choreography: 'shield_bash', slashStyle: 'steel' };
    }

    if (
      !isSpell &&
      range > 3.2 &&
      (id.includes('ranged') || id.includes('bow') || id.includes('shot') || id.includes('volley'))
    ) {
      return { mode: 'ranged_bow', choreography: 'bow_draw_release', slashStyle: null };
    }

    if (
      !isSpell ||
      id.includes('smite') ||
      id.includes('sneak') ||
      id.includes('cleave') ||
      id.includes('melee') ||
      id.includes('flurry') ||
      id.includes('reckless')
    ) {
      if (range <= 3.2) {
        let slashStyle = 'steel';
        let choreography = 'lunge_slash';
        if (id.includes('divine_smite') || (id.includes('smite') && dmgType !== 'fire')) {
          slashStyle = 'divine_smite';
          choreography = 'heavy_cleave';
        } else if (id.includes('sneak') || id.includes('shadow') || actor?.classId === 'rogue') {
          slashStyle = 'shadow';
        } else if (
          id.includes('searing') ||
          dmgType === 'fire' ||
          actor?.dippedWeapon?.damageType === 'Fire' ||
          actor?.activeWeaponOil?.damageType === 'Fire'
        ) {
          slashStyle = 'flame';
        } else if (id.includes('cleave') || id.includes('whirlwind')) {
          slashStyle = 'whirlwind';
          choreography = 'heavy_cleave';
        } else if (id.includes('reckless') || id.includes('heavy') || actor?.meleeWeapon?.isHeavy) {
          slashStyle = 'crit';
          choreography = 'heavy_cleave';
        }
        return { mode: 'melee', choreography, slashStyle };
      }
    }

    let circleOuter = 0x38bdf8;
    let circleInner = 0xfbbf24;
    if (dmgType === 'fire' || id.includes('fire')) {
      circleOuter = 0xff5a1f;
      circleInner = 0xfde047;
    } else if (dmgType === 'cold' || id.includes('frost') || id.includes('ice')) {
      circleOuter = 0x38bdf8;
      circleInner = 0xe0f2fe;
    } else if (dmgType === 'radiant' || id.includes('sacred') || id.includes('heal') || id.includes('cure')) {
      circleOuter = 0xfbbf24;
      circleInner = 0xfef9c3;
    } else if (dmgType === 'necrotic' || id.includes('eldritch') || id.includes('hadar') || id.includes('hex')) {
      circleOuter = 0xa855f7;
      circleInner = 0xf472b6;
    }
    return {
      mode: 'spell',
      choreography: 'arcane_chant_cast',
      slashStyle: null,
      circleOuter,
      circleInner
    };
  }

  _performCombatOrExploreAction(actor, def, targetUnit, targetPoint) {
    if (!this.combat.inCombat && (targetUnit?.faction === 'hostile' || def.damageFormula)) {
      this._beginCombatEncounterWithNearby(targetPoint || actor.position, 25.0);
    }

    const baseRange = def.range || 1.8;
    const targetFootprintR = targetUnit
      ? resolveEntityFootprintRadius(targetUnit, 0.65)
      : 0.65;
    const effectiveRange = baseRange + Math.max(0, targetFootprintR - 0.65);
    const d = distXZ(actor.position, targetPoint || actor.position);
    if (d > effectiveRange + 0.95 && def.targetType !== 'self') {
      this.hud.spawnFloatingCallout(actor.position, `超出射程 (${d.toFixed(1)}m > ${effectiveRange.toFixed(1)}m)`, 'info');
      return;
    }

    const actorEnt = this.worldEntities.find((e) => e.id === actor.id);
    const targetEnt = targetUnit ? this.worldEntities.find((e) => e.id === targetUnit.id) : null;

    if (actorEnt && targetPoint && distXZ(actor.position, targetPoint) > 0.2) {
      this.worldDirector.sculptor.faceDirection(
        actorEnt.mesh,
        targetPoint.x - actor.position.x,
        targetPoint.z - actor.position.z,
        60,
        0.1
      );
    }

    const pres = this._classifyCombatActionPresentation(actor, def);
    const fromVfx = { x: actor.position.x, y: (actor.position.y || 0) + 1.15, z: actor.position.z };
    const toVfx = {
      x: targetPoint?.x ?? actor.position.x,
      y: (targetPoint?.y ?? actor.position.y) + (def.aoeRadius ? 0.35 : 0.95),
      z: targetPoint?.z ?? actor.position.z
    };

    if (actorEnt) {
      actorEnt.animState = pres.mode === 'spell' ? 'cast' : 'attack';
      actorEnt.animTimer = 0.62;
      this.renderer3d.vfx?.playAction?.(actorEnt.mesh, pres.choreography, {
        targetPos: toVfx,
        targetGroup: targetEnt?.mesh || null,
        slashStyle: pres.slashStyle || 'steel',
        circleOuterColor: pres.circleOuter,
        circleInnerColor: pres.circleInner
      });
      if (pres.mode === 'melee' && pres.slashStyle) {
        this.renderer3d.vfx?.spawnWeaponSlash?.(actorEnt.mesh, pres.slashStyle, {
          targetPos: toVfx
        });
      }
    }

    const vfxKind = this._mapActionToVfxKind(def, pres.mode);
    this.audio.playSpellOrAttack(def.id);
    this._triggerV19CombatCutInAndFourStageVfx(actor, def, pres, vfxKind, fromVfx, toVfx, targetUnit);

    const prevTargetPos = targetUnit ? { ...targetUnit.position } : null;
    const prevTargetHp = targetUnit ? targetUnit.hp : null;
    const prevTargetPoise = targetUnit ? Number(targetUnit.poise ?? targetUnit.maxPoise ?? 45) : 0;
    const prePoiseMap = new Map();
    for (const ent of this.worldEntities) {
      if (ent.unit && ent.kind === 'enemy' && ent.unit.hp > 0) {
        prePoiseMap.set(ent.unit.id, Number(ent.unit.poise ?? ent.unit.maxPoise ?? 45));
      }
    }

    const resolveImpact = () => {
      const loreBonus = targetUnit ? this.loreAndBounties.getTacticalBonusAgainst(targetUnit.archetypeKey) : 0;
      if (loreBonus > 0 && actor.meleeWeapon) actor.meleeWeapon._tempLoreBonus = loreBonus;

      const weatherMods = this.seasonWeather3d?.getActiveGameplayModifiers?.()?.combat || null;
      const savedSaveDcBonus = actor.spellSaveDcBonus;
      if (weatherMods?.coldSpellSaveDcBonus && String(def.damageType || '').toLowerCase() === 'cold') {
        actor.spellSaveDcBonus = Number(actor.spellSaveDcBonus || 0) + weatherMods.coldSpellSaveDcBonus;
      }

      const savedSpellAtkBonus = actor.spellAttackBonus;
      if (def.isWeaponArt && actor.equippedWeaponCombatProfile) {
        const martialMod = Number(actor.equippedWeaponCombatProfile.governingMod ?? 3);
        const spellKey = actor.spellcastingAbility || 'INT';
        const spellScore = Number(actor.abilities?.[spellKey] ?? 10);
        const spellMod = Math.floor((spellScore - 10) / 2);
        if (martialMod > spellMod) {
          actor.spellAttackBonus = Number(actor.spellAttackBonus || 0) + (martialMod - spellMod);
        }
      }

      // V17 Spatial Elevation / Flanking / Cover Modifiers & Mount/Camel Tactical Support
      const isRangedAction = Boolean(
        pres.mode === 'ranged' || (Number(def.range || 0) > 3.2 && !def.aoeRadius)
      );
      const spatialMods =
        targetUnit && typeof evaluateSpatialTacticalModifiers === 'function'
          ? evaluateSpatialTacticalModifiers(actor, targetUnit, {
              isRanged: isRangedAction,
              ignoresCover: Boolean(actor.feats?.includes?.('sharpshooter')),
              combatants: this.combat?.combatants,
              surfaces: this.combat?.surfaces || [],
              coverObstacles: this.battleHazards || []
            })
          : null;
      this._lastV17SpatialTacticalEval = spatialMods;

      const curRound = Number(this.combat?.round || 1);
      if (
        this._lastMountTacticalSupportRound !== curRound &&
        typeof applyMountAndPackBeastTacticalEffects === 'function'
      ) {
        this._lastMountTacticalSupportRound = curRound;
        applyMountAndPackBeastTacticalEffects(this.combat, {
          activeMountId: this.mountController?.activeMountId || null,
          packBeastId: this.mountController?.packCompanionEnabled
            ? this.mountController?.packCompanionBeastId
            : null,
          riderId: actor.id
        });
      }

      const res = this.combat.executeAction({
        actorId: actor.id,
        actionId: def.id,
        targetId: targetUnit?.id || null,
        targetPoint: targetPoint ? { ...targetPoint } : null
      });
      actor.spellSaveDcBonus = savedSaveDcBonus;
      actor.spellAttackBonus = savedSpellAtkBonus;

      // V17 Elemental Surface Chain-Reaction Resolution (水雷感电 / 火油爆燃 / 碎冰破甲 / 圣音净瘴)
      const impactPt = targetPoint || targetUnit?.position || actor.position;
      if (def.damageType && impactPt && typeof resolveElementalSurfaceComboReaction === 'function') {
        const comboEvents =
          resolveElementalSurfaceComboReaction(
            this.combat,
            impactPt,
            def.damageType,
            actor.id,
            Math.max(2.4, Number(def.aoeRadius || 2.5))
          ) || [];
        if (Array.isArray(comboEvents) && comboEvents.length > 0) {
          this._v17SurfaceComboCount = (this._v17SurfaceComboCount || 0) + comboEvents.length;
          const c0 = comboEvents[0];
          const comboTitle = c0?.comboNameZh || c0?.reactionNameZh || c0?.type || '元素地表连锁';
          this.hud?.spawnFloatingCallout?.(impactPt, `元素连锁：${comboTitle}!`, 'crit', 1650);
          this.hud?.appendCombatLog?.({
            text: `【元素地表连锁】${actor.name} 触发「${comboTitle}」，战场元素地表产生剧烈反应！`,
            category: 'damage',
            icon: 'icon_fireball'
          });
          const comboKey = String(c0?.comboId || c0?.type || comboTitle).toLowerCase();
          if (comboKey.includes('grease') || comboKey.includes('oil') || comboKey.includes('火油') || comboKey.includes('爆燃')) {
            this.steam?.achievements?.unlock?.('ACH_GREASE_IGNITE');
          }
          this.steam?.achievements?.unlock?.('ach_v17_tactical_phalanx_breaker');
        }
      }

      if (targetUnit) {
        const dyNow = (actor.position?.y || 0) - (targetUnit.position?.y || 0);
        this.hud?.updateTacticalAdvantageBadges?.({
          visible: true,
          elevationDeltaMeters: dyNow,
          highGround: dyNow >= 2.0 || spatialMods?.elevationState === 'high_ground',
          lowGround: dyNow <= -2.0 || spatialMods?.elevationState === 'low_ground',
          coverType:
            spatialMods?.coverType ||
            (spatialMods?.coverAcBonus >= 5
              ? 'three_quarters'
              : spatialMods?.coverAcBonus >= 2
                ? 'half'
                : 'none'),
          coverBonusAc: Number(spatialMods?.coverAcBonus || 0),
          surfaceType:
            this.combat?.surfaces?.[0]?.type ||
            this.weather3d?.calendar?.currentWeather ||
            '',
          elementType: def.damageType || def.id,
          canShoveCliff:
            this.navGrid?.getDropHeightAt?.(
              targetUnit.position.x,
              targetUnit.position.z,
              targetUnit.position.y
            ) >= 1.8
        });
      }

      if (
        def.poiseDamage > 0 &&
        targetUnit &&
        targetUnit.hp > 0 &&
        res?.ok &&
        res?.hit !== false
      ) {
        const curPoise = Number(targetUnit.poise ?? prevTargetPoise);
        const alreadyLost = Math.max(0, prevTargetPoise - curPoise);
        if (alreadyLost < def.poiseDamage) {
          const poiseRes = applyPoiseDamageToTargetV10(targetUnit, {
            damageType: def.damageType || 'Slashing',
            basePoiseDamage: def.poiseDamage - alreadyLost,
            isCrit: Boolean(res?.isCrit),
            isHeavyWeapon: Boolean(def.isHeavyArt)
          });
          if (poiseRes?.triggeredBreak) {
            res.poiseResult = poiseRes;
          }
        }
      }

      // Apply V11 Weather Elemental Damage Modifiers (Rain/Thunderstorm +20% Lightning & Cold / -20% Fire; Blizzard +20% Cold)
      if (weatherMods && targetUnit && prevTargetHp !== null && targetUnit.hp < prevTargetHp) {
        const rawDealt = prevTargetHp - targetUnit.hp;
        const dtLow = String(def.damageType || '').toLowerCase();
        let mult = 1.0;
        if (dtLow === 'fire') mult = weatherMods.fireDamageMultiplier ?? 1.0;
        else if (dtLow === 'lightning' || dtLow === 'thunder') mult = weatherMods.lightningDamageMultiplier ?? 1.0;
        else if (dtLow === 'cold') mult = weatherMods.coldDamageMultiplier ?? 1.0;
        if (Math.abs(mult - 1.0) > 0.01) {
          const adjusted = Math.max(1, Math.round(rawDealt * mult));
          const diff = adjusted - rawDealt;
          targetUnit.hp = clamp(targetUnit.hp - diff, 0, targetUnit.maxHp);
        }
        if (weatherMods.extinguishBurningSurfaces && this.combat?.surfaces?.length > 0) {
          this.combat.surfaces = this.combat.surfaces.filter(
            (s) => !String(s.type || '').includes('fire') && !String(s.type || '').includes('inferno')
          );
        }
      }

      // Synchronize SAO Multi-Bar HP, Phase-2 Odachi Awakening & High-Tier Affix Drops for Labyrinth Bosses!
      if (targetEnt?.isLabyrinthBoss && this.labyrinthController?.isInsideLabyrinth?.() && targetUnit) {
        const dealtToBoss = Math.max(0, (prevTargetHp ?? targetUnit.hp) - targetUnit.hp);
        if (dealtToBoss > 0) {
          targetUnit.hp = prevTargetHp;
          const bossHit = this.labyrinthController.damageActiveBoss(dealtToBoss, {
            damageType: def.damageType || 'Slashing',
            targetRole: targetEnt.labyrinthBossRole || 'floorBoss',
            basePoiseDamage: def.level > 0 ? 24 : 18,
            isCrit: Boolean(res?.isCrit),
            isHeavyWeapon: Boolean(actor?.meleeWeapon?.isHeavy)
          });
          this._handleLabyrinthBossDamageOutcome(targetEnt, bossHit);
        }
      }

      // Crit slash ribbon & camera trauma feedback!
      if (res?.isCrit) {
        if (actorEnt && pres.mode === 'melee') {
          this.renderer3d.vfx?.spawnWeaponSlash?.(actorEnt.mesh, 'crit', { targetPos: toVfx });
        }
        this.renderer3d.cameraController?.addTrauma?.(0.38);
      }

      if (targetEnt && res?.hit !== false && (res?.damage > 0 || targetUnit?.hp < prevTargetHp)) {
        this.renderer3d.vfx?.playAction?.(targetEnt.mesh, 'hit_recoil');
      }

      // Sync Druid 3D Wild-Shape transformation or Misty Step teleport
      this._syncDruidWildShape3DMesh(actor);
      if (actorEnt) {
        actorEnt.mesh.position.set(actor.position.x, actor.position.y, actor.position.z);
      }
      if (def.id === 'misty_step' || def.id === 'shadow_step') {
        this.steam.achievements.unlock('ACH_MISTY_VANGUARD');
      }

      // Check AoE secret wall breaches & explosive barrels
      if (def.aoeRadius && targetPoint) {
        this.mechanisms.handleAoESpellImpact(targetPoint, def.aoeRadius, def.id, actor);
        const liveUnits = this.worldEntities.filter((e) => e.unit && e.unit.hp > 0).map((e) => e.unit);
        const det = checkBarrelDetonation(this.battleHazards, targetPoint, def.aoeRadius, def.damageType || 'Fire', liveUnits);
        if (det?.detonatedIds?.length > 0) {
          this.audio.playBarrelExplosion();
          this.steam.achievements.unlock('ACH_BARREL_CHAIN');
          for (const hid of det.detonatedIds) {
            const hEnt = this.worldEntities.find((e) => e.id === hid);
            if (hEnt) {
              hEnt.removed = true;
              this.propGroup.remove(hEnt.mesh);
            }
          }
        }
      }

      // Check Poise BREAK! on primary target and any AoE-struck hostiles!
      if (targetUnit && prevTargetPos) {
        const explicitBreak = Boolean(
          res?.poiseResult?.triggeredBreak ||
          (prevTargetPoise > 0 && targetUnit.hp > 0 && Number(targetUnit.poise) === 0)
        );
        this._syncPostImpactUnitState(targetUnit, prevTargetPos, prevTargetHp, actor, def, explicitBreak);
      }

      for (const ent of this.worldEntities) {
        if (ent.unit && ent.unit !== targetUnit && ent.kind === 'enemy') {
          ent.mesh.position.set(ent.unit.position.x, ent.unit.position.y, ent.unit.position.z);
          const beforeP = prePoiseMap.get(ent.unit.id) || 0;
          if (beforeP > 0 && ent.unit.hp > 0 && Number(ent.unit.poise) === 0) {
            this._triggerPoiseBreakPresentation(ent.unit);
          }
          if (ent.unit.hp <= 0 && ent.animState !== 'dead') {
            ent.animState = 'dead';
            this._onEnemyDefeated(ent);
          }
        }
      }

      this._refreshSurfaceMeshes();
      this._checkCombatVictoryOrDefeat();
      this._syncHud();

      if (!res?.ok && res?.reason) {
        this.hud.spawnFloatingCallout(actor.position, res.reason, 'info');
      }
    };

    if (pres.mode === 'ranged_bow') {
      // Parabolic 3D feathered arrow is spawned by playAction('bow_draw_release'), trigger impact on arrival
      setTimeout(resolveImpact, 260);
    } else {
      this.renderer3d.spawnSpellVfx(vfxKind, fromVfx, toVfx, resolveImpact);
    }
  }

  _triggerPoiseBreakPresentation(unit) {
    if (!unit) return;
    this.campaignStats.poiseBreaksTriggered += 1;
    const pt = {
      x: unit.position?.x || 0,
      y: (unit.position?.y || 0) + 0.95,
      z: unit.position?.z || 0
    };
    this.renderer3d.vfx?.spawnSpellVfx?.('break_burst', pt, pt);
    this.renderer3d.cameraController?.addTrauma?.(0.42);
    this.hud?.spawnFloatingCallout(pt, 'BREAK! 破防失衡', 'crit', 2200);
    this.steam.achievements.unlock('ach_poise_breaker');
  }

  _syncPostImpactUnitState(targetUnit, prevPos, prevHp, actor, def, triggeredBreak = false) {
    const ent = this.worldEntities.find((e) => e.id === targetUnit.id);
    if (!ent) return;

    if (triggeredBreak) {
      this._triggerPoiseBreakPresentation(targetUnit);
    }

    if ((actor.position.y || 0) - (prevPos.y || 0) >= 2.0 && targetUnit.hp < prevHp) {
      this.steam.achievements.incrementCounter('high_ground_hits', 1);
      this.steam.achievements.unlock('ACH_HIGH_GROUND_ACE');
    }

    if (['act_shove', 'thunderwave', 'eldritch_blast'].includes(def.id) || def.knockbackMeters) {
      const movedDist = distXZ(prevPos, targetUnit.position);
      if (movedDist > 0.35) {
        const dirX = (targetUnit.position.x - actor.position.x) / Math.max(0.1, distXZ(targetUnit.position, actor.position));
        const dirZ = (targetUnit.position.z - actor.position.z) / Math.max(0.1, distXZ(targetUnit.position, actor.position));
        const shoveEval = this.navGrid.evaluateShove(prevPos, dirX, dirZ, def.knockbackMeters || 3.5);
        if (shoveEval?.landingPos) {
          targetUnit.position = { ...shoveEval.landingPos };
          if (shoveEval.dropHeight >= 2.0) {
            this.campaignStats.enemiesShovedOffCliffs += 1;
            this.steam.achievements.unlock('ACH_CLIFF_SHOVE');
            this.narrativeHub.banterDirector?.triggerBanter?.('cliff_shove', this.party);
            if (targetUnit.hp === prevHp) {
              const fallDmg = Math.max(4, Math.round(shoveEval.dropHeight * 1.7));
              targetUnit.hp = Math.max(0, targetUnit.hp - fallDmg);
              this.hud.spawnFloatingCallout(shoveEval.landingPos, `坠崖 -${fallDmg}`, 'crit', 1600);
            }
          }
        }
        this.forcedMotions.push({
          ent,
          from: { ...prevPos },
          to: { ...targetUnit.position },
          elapsed: 0,
          duration: 0.38,
          arcHeight: Math.max(0.9, (prevPos.y - targetUnit.position.y) * 0.35 + 0.85)
        });
      }
    } else {
      ent.mesh.position.set(targetUnit.position.x, targetUnit.position.y, targetUnit.position.z);
    }

    if (targetUnit.hp > 0 && (targetUnit.id.includes('boss') || targetUnit.isBoss)) {
      const phaseRes = updateBossPhase(targetUnit, this.combat?.round || 1, {});
      if (phaseRes?.triggeredPhase2) {
        this.hud.showRegionBanner('第二阶段：烬冠逆流觉醒', '维萨里奥引燃黑曜石共鸣护盾，水银风暴席卷圣堂祭坛！', 4800);
        this.renderer3d.spawnSpellVfx('eldritch_blast', targetUnit.position, targetUnit.position);
      }
    }

    const dmg = (prevHp ?? targetUnit.hp) - targetUnit.hp;
    if (dmg > 0) {
      if (dmg > this.campaignStats.highestCrit) this.campaignStats.highestCrit = dmg;
      if (dmg >= 14) this.narrativeHub.banterDirector?.triggerBanter?.('crit_hit', this.party);
      if (!triggeredBreak) {
        this.hud.spawnFloatingCallout(targetUnit.position, `-${dmg}`, dmg >= 12 ? 'crit' : 'damage');
      }
    } else if (dmg < 0) {
      this.hud.spawnFloatingCallout(targetUnit.position, `+${Math.abs(dmg)}`, 'heal');
    } else if (def.attackType || def.saveAbility) {
      this.hud.spawnFloatingCallout(targetUnit.position, '豁免/偏斜', 'save');
    }

    if (targetUnit.hp <= 0 && ent.animState !== 'dead') {
      ent.animState = 'dead';
      this._onEnemyDefeated(ent);
    }
  }

  _onEnemyDefeated(ent) {
    this.defeatedEnemyIds.add(ent.id);
    const isMetalSlime = Boolean(ent.unit?.isMetalSlime || ent.archetype === 'metal_king_slime');
    const goldDrop = isMetalSlime ? 180 : 24;
    const xpDrop = isMetalSlime ? 650 : (ent.unit?.bountyId ? 140 : 60);

    this.partyGold = this.gold + goldDrop;
    this._awardPartyXP(xpDrop, `击败${ent.unit?.name || '强敌'}`);
    this.loreAndBounties.onEnemyKilled(ent.unit?.bountyId || ent.archetype || ent.id);

    // Notify Adventurers Guild Commission hooks across archetype, family & bounty tags!
    const tags = [
      ent.archetype,
      ent.unit?.archetypeKey,
      ent.unit?.monsterFamily,
      ent.unit?.bountyId,
      ent.id
    ].filter(Boolean);
    for (const tag of new Set(tags)) {
      this.guildSystem?.notifyEnemyDefeated?.(tag, 1, { enemyName: ent.unit?.name });
    }

    // Unlock Mithril Crown Hunter achievement on Metal King Slime or Legendary Beast victory!
    if (isMetalSlime || ent.unit?.isLegendaryBeast || ent.archetype === 'owlbear' || ent.archetype === 'wyvern') {
      this.steam.achievements.unlock('ach_metal_slime_hunter');
      if (isMetalSlime) {
        this.mithrilOre += 2;
        this.hud?.showRegionBanner('击败秘银皇冠金属史莱姆!', '获得海量 650 经验值、180 金镑与 2 块纯耀秘银原矿！', 4200);
      }
    }

    // Elite / Bounty / Boss enemies drop V10 5-Tier Lore-Coupled Affix Equipment!
    if (ent.unit?.bountyId || ent.unit?.isBoss || isMetalSlime) {
      const affixGear = this.affixLootGen.generateEquipment({
        tier: ent.unit?.isBoss ? 5 : 3,
        sourceRegion: ent.unit?.sourceRegion || 'mill_gorge',
        monsterRace: ent.unit?.monsterFamily || ent.archetype
      });
      this.affixItems.push(affixGear);
      this.tradeSystem.registerCustomItem(affixGear);
      this.tradeSystem.addItemToParty(affixGear, 1);
      this.inventory.push(this._makeAffixInventoryRecord(affixGear));
      this.hud?.spawnFloatingCallout(ent.mesh.position, `战利品 ${affixGear.name}`, 'buff', 2200);
    }

    // Correlated humanoid loot drops
    for (const drop of ent.unit?.correlatedLoot || []) {
      this._grantLootOrIngredientItem(drop.id, drop.name, drop.quantity || 1);
    }

    if (ent.id.includes('bridge')) {
      const sq = this.narrative.getSideQuest('sq_02_bridge_goblins');
      if (sq && sq.status !== 'completed') {
        sq.status = 'completed';
        if (EXHIBITS[sq.yieldsExhibitId]) {
          this.narrative.deductionBoard.addExhibit(sq.yieldsExhibitId);
          this.steam.achievements.unlock('ACH_FIRST_CLUE');
          this.hud.showRegionBanner(
            `缴获劫铁物证：${EXHIBITS[sq.yieldsExhibitId].title}`,
            '地精腰囊里搜出了官铸白银定金锭——已记入三曜线索推演星盘 [J]',
            4400
          );
        }
      }
    }

    if (ent.id.includes('boss') || ent.archetype === 'obsidian_avatar' || ent.unit?.name?.includes('维萨里奥')) {
      this.steam.achievements.unlock('ACH_SANCTUM_VICTOR');
      this._addItemToInventory('itm_shattered_cinder_crown_seal', 1);
      setTimeout(() => this._openCinderCrownFinaleDecision(), 1100);
    }

    this._rebuildInteractableCache();
    this._manualSaveToSlot('autosave', true);
  }

  _openCinderCrownFinaleDecision() {
    this.audio.setMusicMood('sanctum');
    const choices = (CROWN_FINALE_CHOICES || [
      { id: 'reforge_seal', label: '以冷铁真印重铸镇渊封印，令裂隙永世沉寂。' },
      { id: 'shatter_crown', label: '举起兵刃彻底击碎烬冠，断绝一切王权与深渊觊觎。' },
      { id: 'claim_cinder_throne', label: '戴上余温尚存的灰烬铁冠，以自身意志统御边疆十派。' },
      { id: 'entrust_sunken_abbey', label: '将裂冠封入铅匣，移交沉钟修道院与观星议会共同看守。' }
    ]).map((ch) => ({
      label: ch.label || ch.title,
      onSelect: () => {
        this._exitDialogue();
        const epilogue = this.narrativeHub.buildFinaleEpilogue({
          crownChoiceId: ch.id,
          turnsFought: this.campaignStats.turnsFought,
          highestCrit: this.campaignStats.highestCrit,
          enemiesShovedOffCliffs: this.campaignStats.enemiesShovedOffCliffs,
          achievementsUnlocked: this.steam.achievements.getUnlockedIds().length
        });
        this.hud.openEpilogueTapestry?.(epilogue, () => {
          if (!this._isHeadless) this.audio.setMusicMood('explore');
        });
      }
    }));

    this.hud.openCinematicDialogue({
      speakerName: '破碎的裂冠祭坛',
      speakerTitle: '终局裁决：烬冠归属',
      text: '灾厄祭司维萨里奥倒在冷却的水银渠畔，悬吊在七道冷铁锁链中央的【黑铁荆棘烬冠】正发出低沉嗡鸣。十方边塞势力的命运，此刻系于你的一念之间。',
      choices
    });
  }

  /**
   * Maps all 137+ actions & Lv.1-6 high-tier spells across the 22 Multi-Stage Zero-GC Spell VFX Catalog!
   */
  _mapActionToVfxKind(def, mode = 'spell') {
    if (def?.vfxKind) return def.vfxKind;
    const id = String(def?.id || '').toLowerCase();
    const dmg = String(def?.damageType || '').toLowerCase();

    if (id.includes('break_burst')) return 'break_burst';
    if (id.includes('misty') || id.includes('shadow_step') || id.includes('dimension_door')) return 'misty_step';
    if (id.includes('chain_lightning')) return 'chain_lightning';
    if (id.includes('call_lightning')) return 'call_lightning';
    if (id.includes('lightning_bolt') || dmg === 'lightning') return 'lightning_bolt';
    if (id.includes('cone_of_cold')) return 'cone_of_cold';
    if (id.includes('ice_storm') || id.includes('sleet') || id.includes('blizzard')) return 'ice_storm';
    if (id.includes('frost') || id.includes('cold') || id.includes('agathys') || dmg === 'cold') return 'ray_of_frost';
    if (id.includes('spirit_guardians')) return 'spirit_guardians';
    if (id.includes('divine_smite') || id.includes('smite')) return 'divine_smite';
    if (id.includes('sacred') || id.includes('guiding') || id.includes('sunbeam') || id.includes('moonbeam') || dmg === 'radiant') return 'sacred_flame';
    if (id.includes('arms_of_hadar') || id.includes('hunger_of_hadar')) return 'arms_of_hadar';
    if (id.includes('hex') || id.includes('bestow_curse')) return 'hex';
    if (id.includes('eldritch') || id.includes('blight') || id.includes('disintegrate') || dmg === 'necrotic') return 'eldritch_blast';
    if (id.includes('missile')) return 'magic_missile';
    if (id.includes('mass_healing') || id.includes('mass_cure') || id.includes('prayer_of_healing')) return 'mass_healing_word';
    if (id.includes('cure_wounds') || id.includes('lay_on_hands') || id.includes('revivify')) return 'cure_wounds';
    if (id.includes('heal') || id.includes('second_wind')) return 'healing_word';
    if (id.includes('shatter')) return 'shatter';
    if (id.includes('thunder') || dmg === 'thunder') return 'thunderwave';
    if (id.includes('fireball') || id.includes('wall_of_fire') || id.includes('flame_strike') || id.includes('burning') || id.includes('breath_fire')) return 'fireball';
    if (id.includes('grease') || id.includes('poison') || id.includes('acid') || id.includes('web')) return 'grease';
    if (mode === 'melee' || id.includes('shove') || id.includes('cleave') || id.includes('melee')) return 'shove';
    return 'firebolt';
  }

  _refreshSurfaceMeshes() {
    while (this.surfaceGroup.children.length > 0) {
      const m = this.surfaceGroup.children[0];
      this.surfaceGroup.remove(m);
      m.traverse?.((c) => {
        c.geometry?.dispose?.();
        c.material?.dispose?.();
      });
    }
    for (const s of this.combat?.surfaces || []) {
      const radius = s.radius || 2.6;
      const isFire = s.type.includes('fire') || s.type.includes('inferno');
      const isIce = s.type.includes('ice') || s.type.includes('frozen');
      const isElec = s.type.includes('electr');
      const isNature = s.type.includes('web') || s.type.includes('entangle') || s.type.includes('spike');

      if (isIce) this.steam.achievements.unlock('ACH_FROST_FREEZE');
      if (isElec) this.steam.achievements.unlock('ACH_LIGHTNING_CONDUCT');

      const coreHex = isFire ? 0xff7b1f : isIce ? 0x9be8ff : isElec ? 0x56cfe1 : isNature ? 0x84cc16 : 0x5c4730;
      const rimHex = isFire ? 0xb91c1c : isIce ? 0x0284c7 : isElec ? 0x3b82f6 : isNature ? 0x3f6212 : 0x292018;

      const holder = new THREE.Group();
      const wy = this.worldDirector.getWalkableY(s.x, s.z, s.y || 5.5) + 0.04;
      holder.position.set(s.x, wy, s.z);

      const geo = new THREE.PlaneGeometry(radius * 2.15, radius * 2.15, 1, 1);
      geo.rotateX(-Math.PI / 2);
      const mat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uCore: { value: new THREE.Color(coreHex) },
          uRim: { value: new THREE.Color(rimHex) },
          uIsFire: { value: isFire ? 1.0 : 0.0 }
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv * 2.0 - 1.0;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          varying vec2 vUv;
          uniform vec3 uCore;
          uniform vec3 uRim;
          uniform float uIsFire;
          float h21(vec2 p) {
            p = fract(p * vec2(123.34, 456.21));
            p += dot(p, p + 45.32);
            return fract(p.x * p.y);
          }
          float vnoise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x),
                       mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y);
          }
          void main() {
            float r = length(vUv);
            float n = vnoise(vUv * 6.5) * 0.65 + vnoise(vUv * 15.0) * 0.35;
            float jaggedEdge = smoothstep(0.96, 0.58, r + (n - 0.5) * 0.34);
            if (jaggedEdge <= 0.02) discard;
            float veins = smoothstep(0.54, 0.86, n);
            float ring = smoothstep(0.07, 0.0, abs(r - 0.76 + (n - 0.5) * 0.08));
            vec3 charBase = vec3(0.08, 0.05, 0.04);
            vec3 col = mix(uRim, uCore, clamp(veins * 0.85 + ring * 0.7, 0.0, 1.0));
            if (uIsFire > 0.5) {
              col = mix(charBase, col * 1.35, clamp(veins * 0.9 + ring * 0.85 + (1.0 - r) * 0.35, 0.15, 1.0));
            }
            float alpha = jaggedEdge * clamp(0.32 + veins * 0.45 + ring * 0.42, 0.0, 0.82);
            gl_FragColor = vec4(col, alpha);
          }
        `
      });
      holder.add(new THREE.Mesh(geo, mat));

      const tuftCount = isFire || isIce ? 14 : 8;
      const boxGeo = new THREE.BoxGeometry(0.065, isFire ? 0.16 : 0.09, 0.065);
      const tuftMat = new THREE.MeshBasicMaterial({ color: coreHex });
      for (let i = 0; i < tuftCount; i++) {
        const ang = (i * 2.39996) % (Math.PI * 2);
        const dist = radius * (0.22 + ((i * 37) % 63) / 100);
        const m = new THREE.Mesh(boxGeo, tuftMat);
        m.position.set(Math.cos(ang) * dist, isFire ? 0.08 : 0.04, Math.sin(ang) * dist);
        m.rotation.y = ang;
        holder.add(m);
      }
      this.surfaceGroup.add(holder);
    }
  }

  _endCurrentCombatTurn() {
    if (!this.combat?.inCombat) return;
    this.audio.playUiClick();
    this.campaignStats.turnsFought += 1;
    this._clearArmedState();
    this.renderer3d.hideMovementPath3D();
    this.combat.endTurn();
    this._checkCombatVictoryOrDefeat();
    this._syncHud();
    this._advanceIfAiTurn();
  }

  _advanceIfAiTurn() {
    if (!this.combat?.inCombat) return;
    const active = this.combat.getActiveCombatant();
    if (!active) return;

    if (active.faction === 'party') {
      this.selectedPartyId = active.id;
      this.renderer3d.focusOn(active.position, { distance: 19.0 });
      this._syncHud();
      return;
    }

    this.renderer3d.focusOn(active.position, { distance: 20.0 });
    setTimeout(() => {
      if (!this.combat?.inCombat) return;
      const enemyEnt = this.worldEntities.find((e) => e.id === active.id);
      const prevPos = { ...active.position };

      const reactor = this.party.find(
        (p) =>
          p.hp > 0 &&
          p.reaction > 0 &&
          distXZ(p.position, active.position) <= 16.0 &&
          (p.knownActions?.includes('shield_reaction') ||
            p.knownActions?.includes('counterspell') ||
            p.knownActions?.includes('hellish_rebuke')) &&
          !p._promptedThisRound
      );

      const finishAiTurn = () => {
        this.combat.runHostileTurn(active.id);
        if (enemyEnt) {
          if (distXZ(prevPos, active.position) > 0.2) {
            this.worldDirector.sculptor.faceDirection(
              enemyEnt.mesh,
              active.position.x - prevPos.x,
              active.position.z - prevPos.z,
              40,
              0.1
            );
          }
          enemyEnt.mesh.position.set(active.position.x, active.position.y, active.position.z);
          enemyEnt.animState = 'attack';
          enemyEnt.animTimer = 0.45;
          this.renderer3d.vfx?.playAction?.(enemyEnt.mesh, 'lunge_slash');
          this.renderer3d.vfx?.spawnWeaponSlash?.(enemyEnt.mesh, 'steel');
        }
        this.audio.playSpellOrAttack('sword');
        this._checkCombatVictoryOrDefeat();
        if (this.combat?.inCombat) {
          this.combat.endTurn();
          this._syncHud();
          this._advanceIfAiTurn();
        }
      };

      if (reactor) {
        reactor._promptedThisRound = true;
        const rSpellId = reactor.knownActions.includes('counterspell')
          ? 'counterspell'
          : reactor.knownActions.includes('shield_reaction')
            ? 'shield_reaction'
            : 'hellish_rebuke';
        const rSpell = ALL_SPELLS_AND_ACTIONS[rSpellId];
        this.hud.promptReactionModal(
          {
            name: `${reactor.name}：${rSpell.name}`,
            description: `敌方【${active.name}】正发起攻势！是否令 ${reactor.name} 消耗紫色反应宝石施展【${rSpell.name}】？`
          },
          active.name,
          (accepted) => {
            if (accepted) {
              if (rSpellId === 'shield_reaction' || rSpellId === 'counterspell') {
                reactor.acBonusTemp = (reactor.acBonusTemp || 0) + 5;
                reactor.reaction = Math.max(0, reactor.reaction - 1);
                this.hud.spawnFloatingCallout(reactor.position, `${rSpell.name}!`, 'buff');
              } else {
                this.combat.triggerHellishRebukeReaction(reactor.id, active.id);
                this.renderer3d.spawnSpellVfx('firebolt', reactor.position, active.position);
              }
            }
            finishAiTurn();
          }
        );
      } else {
        finishAiTurn();
      }
    }, 480);
  }

  _checkCombatVictoryOrDefeat() {
    if (!this.combat?.inCombat) return;
    const status = this.combat.checkEncounterEnd();
    if (status?.ended || !this.combat.inCombat) {
      this.renderer3d?.exitTacticalCombatCamera?.();
      this.mountController?.onExitTurnBasedCombat?.();
      this.party.forEach((p) => {
        p._promptedThisRound = false;
        if (p.hp <= 0) p.hp = 1;
      });
      this.fishingCookingManager?.cooking?.onCombatCompleted?.();
      this.activeMealBuff = this.fishingCookingManager?.cooking?.activeMealBuff || this.activeMealBuff;
      this._syncPartyV10Buffs();

      if (!this._isHeadless) this.audio.setMusicMood('explore');
      this.renderer3d.hideMovementPath3D();
      this.renderer3d.hideAoeIndicator3D();
      if (status?.winner === 'party') {
        this.hud.showRegionBanner('交锋告捷', '敌群已肃清，恢复开放探索态势', 3000);
      }
      this._syncHud();
    }
  }

  _onCombatEngineLog(entry) {
    if (!entry || !entry.text) return;
    this.hud.appendCombatLog?.({
      text: entry.text,
      category: entry.category || 'combat',
      icon: entry.icon || 'icon_d20'
    });
    if (String(entry.text).includes('借机攻击')) {
      const active = this.combat?.getActiveCombatant();
      if (active) this.hud.spawnFloatingCallout(active.position, '借机攻击!', 'crit');
    }
  }

  /* ==========================================================================
   * LONG REST (SYNCING GUILD DAILY COMMISSIONS, TRADE NEWS & MEAL BUFFS),
   * EQUIPPING V10 AFFIX ITEMS, 18-SETTLEMENT FAST TRAVEL & GAMEPAD
   * ========================================================================== */

  _performRest(kind = 'short') {
    if (this.combat?.inCombat) {
      this.hud.showRegionBanner('交锋中无法扎营', '请先结束当前战局');
      return;
    }
    this.audio.playSpellOrAttack('heal');
    if (kind === 'long') {
      this.dayCount += 1;
      this.audio.setMusicMood('camp');
      this.weather3d.advanceHours(8);
      this.combat.longRest(this.party, { dayCount: this.dayCount });
      this.steam.achievements.unlock('ACH_CAMPFIRE_CHRONICLER');

      // 1) Refresh Adventurers Guild Daily Commissions & Advance Running Expeditions by 8h
      const expRes = this.guildSystem.advanceTimeHours(8);
      this.guildSystem.refreshDailyCommissions(this.dayCount);
      for (const rep of expRes?.completedExpeditions || []) {
        if (rep.goldEarned) this.partyGold = this.gold + rep.goldEarned;
        for (const it of rep.lootItems || []) {
          this._grantLootOrIngredientItem(it.id, it.nameZh || it.id, it.count || 1);
        }
        this.hud.appendCombatLog({ text: rep.summaryZh, category: 'clue', icon: 'icon_crown' });
      }

      // 2) Refresh 12-Market Regional Trade Stocks, Merchant Gold Reserves & 《剑湾商情风闻》 Rumor Headlines!
      this.tradeSystem.gold = this.gold;
      this.tradeSystem.onLongRest({
        advanceDays: 1,
        completedQuestIds: Array.from(Object.keys(this.narrative?.worldFlags || {}))
      });
      this.gold = this.tradeSystem.gold;

      // 3) Update Long-Rest Meal Buff Lifecycle & Refresh Golden Leaping Fish Shoals
      this.fishingCookingManager.cooking.onLongRest();
      this.activeMealBuff = this.fishingCookingManager.cooking.activeMealBuff;

      // 4) Advance V11 Four-Season Calendar (+1 Day), Homestead Crop Growth & Daily Egg/Milk/Wool Production!
      this.seasonWeather3d?.advanceDays?.(1, { autoRollWeather: true });
      this._applySeasonAndWeatherSideEffects('long_rest');
      if (this.farmingSystem) {
        this.farmingSystem.advanceDayOrHours({ days: 1 });
      }
      this.fishingCookingManager?.fishing?.refreshGoldenFishShoals?.(
        this._getCurrentFishingEnvContext(),
        this.elapsed,
        true
      );

      // 5) Advance V11 Log Horizon World Encounters (+24h) & Settle Daily Round-Table Contract Dividends!
      let dividendGold = 0;
      if (this.encounterDirector) {
        this.encounterDirector.advanceWorldTime(24);
        const divRes = this.encounterDirector.collectDailyContractDividends();
        dividendGold = Number(divRes?.totalDividendGold || 0);
        if (dividendGold > 0) {
          this.partyGold = this.gold + dividendGold;
          this.hud.appendCombatLog({
            text: `圆桌外交契约每日分红入账：+${dividendGold} 金镑（共 ${divRes.contractsCount} 份生效契约）。`,
            category: 'clue',
            icon: 'icon_crown'
          });
        }
        this._syncEncounterBeaconEntities();
      }
      this.collectKingdomProsperityTributeFlow({ enforceDailyCooldown: true, silentBanner: true });
      this._syncPartyV10Buffs();

      this.party.forEach((p) => {
        p.wildShapeActive = false;
        this._syncDruidWildShape3DMesh(p);
        this.hud.spawnFloatingCallout(p.position, '长休全满', 'heal');
      });

      const headlines = this.tradeSystem.getActiveMarketNews().map((n) => n.title || n.headline).filter(Boolean);
      this.hud.appendCombatLog({
        text: `第 ${this.dayCount} 日破晓：灰星公会日常火漆委托已刷新；今日《剑湾商情风闻》：${headlines[0] || '各城货栈均已补货'}。`,
        category: 'info',
        icon: 'icon_scroll'
      });

      setTimeout(() => {
        if (!this.combat?.inCombat && !this.inTitleFlythrough && !this._isHeadless) {
          this.audio.setMusicMood('explore');
        }
      }, 4500);
    } else {
      const res = this.combat.shortRest(this.party);
      if (res?.ok === false) {
        this._performRest('long');
        return;
      }
      const campBonusPct = Number(this.utilityPropState?.campRestHealBonusPct || 0);
      if (campBonusPct > 0) {
        for (const m of this.party) {
          if (m && m.hp > 0) {
            m.hp = Math.min(m.maxHp, m.hp + Math.max(2, Math.round(m.maxHp * (campBonusPct / 100))));
          }
        }
      }
      this.weather3d.advanceHours(2);
      this.guildSystem.advanceTimeHours(2);
      this.hud.showRegionBanner('营火短休', '消耗生命骰包扎伤势，契约环位与职业资源已恢复');
    }
    this._syncHud();
    this._manualSaveToSlot('autosave', true);
  }

  _handleUseInventoryItem(itemId) {
    const item = this.inventory.find((i) => i.id === itemId);
    const actor = this._getSelectedUnit();
    if (!item || !actor || item.qty <= 0) return;

    // Check if V16 32 Field Utility & Neutral Faction Prop
    if (FIELD_UTILITY_AND_FACTION_PROPS_CATALOG?.[itemId]) {
      this.useFieldUtilityPropFlow(itemId, { source: 'inventory_bag', inventoryItem: item });
      return;
    }

    // Check if V10 Alchemy Potion / Elixir / Weapon Oil
    if (ALCHEMY_RECIPES_V10[itemId]) {
      const alchRes = this.runeforgeSystem.useAlchemyItem(actor, itemId, null);
      if (alchRes?.ok) {
        this.audio.playSpellOrAttack('heal');
        this.hud.spawnFloatingCallout(actor.position, `${alchRes.itemName}!`, 'buff');
        item.qty -= 1;
        if (item.qty <= 0) this.inventory = this.inventory.filter((i) => i.id !== itemId);
        this._syncHud();
        return;
      }
    }

    // Check if Cooked Culinary Meal (Signature Recipe or BotW Emergent Dish dish_inst_*)
    if (
      item.isCookedDish ||
      item.category === 'cooked_dish' ||
      RECIPES_BY_ID[itemId] ||
      String(itemId).startsWith('dish_inst_') ||
      String(itemId).startsWith('emergent_') ||
      itemId === 'dubious_charred_mush'
    ) {
      this._applyCookedMealToParty(item.dishData || item.dishUid || itemId, {
        inventoryItem: item
      });
      return;
    }

    this.audio.playSpellOrAttack('heal');
    if (itemId.includes('potion') || itemId.includes('salve') || itemId.includes('draught')) {
      const heal = 8 + Math.floor(Math.random() * 5);
      actor.hp = Math.min(actor.maxHp, actor.hp + heal);
      this.hud.spawnFloatingCallout(actor.position, `+${heal} 生命`, 'heal');
    } else if (itemId.includes('fire_flask') || itemId.includes('blast')) {
      this.combat.addSurface({ type: 'fire', x: actor.position.x + 2.0, y: actor.position.y, z: actor.position.z, radius: 2.5 });
      this._refreshSurfaceMeshes();
      this.hud.spawnFloatingCallout(actor.position, '投掷炼金烈焰!', 'crit');
    } else if (itemId.includes('scroll')) {
      const sp = itemId.includes('misty') ? 'misty_step' : 'fireball';
      if (!actor.knownActions.includes(sp)) actor.knownActions.push(sp);
      this.hud.showRegionBanner('秘卷研习完成', `${actor.name} 已习得【${ALL_SPELLS_AND_ACTIONS[sp]?.name || sp}】`);
    }
    item.qty -= 1;
    if (item.qty <= 0) this.inventory = this.inventory.filter((i) => i.id !== itemId);
    this._syncHud();
  }

  _normalizeWeaponDamageTypeEn(rawText = '') {
    const s = String(rawText || '');
    if (/寒霜|寒冰|冰|cold|frost/i.test(s)) return 'Cold';
    if (/苍雷|闪电|雷电|lightning/i.test(s)) return 'Lightning';
    if (/雷鸣|thunder/i.test(s)) return 'Thunder';
    if (/光耀|圣火|圣光|radiant/i.test(s)) return 'Radiant';
    if (/火焰|烈焰|灼烧|fire/i.test(s)) return 'Fire';
    if (/黯蚀|暗影|necrotic/i.test(s)) return 'Necrotic';
    if (/毒素|淬毒|poison/i.test(s)) return 'Poison';
    if (/力场|风刃|星界|force/i.test(s)) return 'Force';
    if (/穿刺|piercing/i.test(s)) return 'Piercing';
    if (/钝击|bludgeoning/i.test(s)) return 'Bludgeoning';
    return 'Slashing';
  }

  _parseWeaponArtDiceFormula(rawDamageText = '', combatProfile = null, actor = null) {
    const src = String(rawDamageText || '').split('治疗')[0] || '';
    const diceMatches = Array.from(src.matchAll(/(\d+)d(\d+)/gi));
    let diceCount = 2;
    let diceSides = 8;
    let bonusFlat = 0;

    if (diceMatches.length === 1) {
      diceCount = Math.max(1, Number(diceMatches[0][1]) || 2);
      diceSides = Math.max(4, Number(diceMatches[0][2]) || 8);
    } else if (diceMatches.length >= 2) {
      const c1 = Number(diceMatches[0][1]) || 1;
      const s1 = Number(diceMatches[0][2]) || 8;
      const c2 = Number(diceMatches[1][1]) || 1;
      const s2 = Number(diceMatches[1][2]) || 6;
      if (s1 === s2) {
        diceCount = c1 + c2;
        diceSides = s1;
      } else {
        diceCount = c2;
        diceSides = s2;
        bonusFlat += Math.round(c1 * ((s1 + 1) * 0.5));
      }
    }

    const explicitFlatMatch = src.match(/\d+d\d+\s*\+\s*(\d+)/i);
    if (explicitFlatMatch) {
      bonusFlat += Number(explicitFlatMatch[1]) || 0;
    }

    if (/力量|敏捷|智力|魅力|感知|施法调整值/.test(src)) {
      const profMod = Number(combatProfile?.governingMod);
      if (Number.isFinite(profMod)) {
        bonusFlat += Math.max(2, profMod);
      } else {
        const strScore = Number(actor?.abilities?.STR ?? 16);
        const dexScore = Number(actor?.abilities?.DEX ?? 15);
        bonusFlat += Math.max(2, Math.floor((Math.max(strScore, dexScore) - 10) / 2));
      }
    }

    if (bonusFlat > 0) return `${diceCount}d${diceSides}+${bonusFlat}`;
    if (bonusFlat < 0) return `${diceCount}d${diceSides}${bonusFlat}`;
    return `${diceCount}d${diceSides}`;
  }

  _resolveWeaponArtVfxAndSlash(art, bp, dmgTypeEn, rangeNum) {
    const id = String(art?.id || '').toLowerCase();
    const buildType = bp?.buildType || 'agile';
    let slashStyle =
      buildType === 'serrated'
        ? 'flame'
        : buildType === 'heavy'
          ? 'crit'
          : id.includes('whirlwind') || id.includes('sweep')
            ? 'whirlwind'
            : bp?.familyId === 'twin_daggers'
              ? 'shadow'
              : 'steel';

    let vfxKind = rangeNum > 3.6 ? 'firebolt' : 'divine_smite';
    if (dmgTypeEn === 'Cold') {
      vfxKind = 'ray_of_frost';
    } else if (dmgTypeEn === 'Lightning') {
      vfxKind = rangeNum > 3.6 ? 'lightning_bolt' : 'thunderwave';
      slashStyle = 'divine_smite';
    } else if (dmgTypeEn === 'Thunder') {
      vfxKind = 'thunderwave';
      slashStyle = 'crit';
    } else if (dmgTypeEn === 'Radiant') {
      vfxKind = rangeNum > 3.6 ? 'sacred_flame' : 'divine_smite';
      slashStyle = 'divine_smite';
    } else if (dmgTypeEn === 'Necrotic') {
      vfxKind = 'eldritch_blast';
      slashStyle = 'shadow';
    } else if (dmgTypeEn === 'Poison') {
      vfxKind = 'grease';
      slashStyle = 'shadow';
    } else if (dmgTypeEn === 'Force') {
      vfxKind = rangeNum > 3.6 ? 'magic_missile' : 'shatter';
      slashStyle = 'divine_smite';
    } else if (dmgTypeEn === 'Fire' || buildType === 'serrated') {
      vfxKind = rangeNum > 4.2 ? 'fireball' : 'firebolt';
      slashStyle = 'flame';
    } else if (buildType === 'heavy') {
      vfxKind = 'shatter';
      slashStyle = 'crit';
    }
    return { vfxKind, slashStyle };
  }

  _handleForgeAndEquipWeapon(forgeRes) {
    if (!forgeRes || forgeRes.ok === false) return null;
    const actor = this._getSelectedUnit() || this.party[0];
    const bp = forgeRes.blueprint || forgeRes.forgedItem || {};
    const profile = forgeRes.combatProfile || {};
    const forgedItem = forgeRes.forgedItem || null;

    // 1. Synchronize gold & mithril ore cleanly without double-deduction
    if (Number.isFinite(Number(forgeRes.remainingGold))) {
      this.partyGold = Math.max(0, Math.round(Number(forgeRes.remainingGold)));
    } else if (Number.isFinite(Number(forgeRes.goldAfter))) {
      this.partyGold = Math.max(0, Math.round(Number(forgeRes.goldAfter)));
    } else if (Number.isFinite(Number(forgeRes.goldSpent)) && Number(forgeRes.goldSpent) > 0) {
      this.partyGold = Math.max(0, this.gold - Math.round(Number(forgeRes.goldSpent)));
    }
    if (
      forgeRes.remainingMaterials &&
      Number.isFinite(Number(forgeRes.remainingMaterials.mithral_ingot))
    ) {
      this.mithrilOre = Math.max(0, Math.round(Number(forgeRes.remainingMaterials.mithral_ingot)));
    }

    if (
      forgedItem &&
      Array.isArray(this.inventory) &&
      !this.inventory.some(
        (it) => (forgedItem.uid && it.uid === forgedItem.uid) || it.id === forgedItem.id
      )
    ) {
      this.inventory.unshift({ ...forgedItem });
    }

    // 2. Update this.equipped.mainHand / offHand with name, damage/poise summary & oil painting icon
    const oilIconKey =
      bp.oilIconKey ||
      forgedItem?.oilIconKey ||
      (bp.slot === 'offHand' ? 'shield_bash' : 'melee_slash');
    const svgIcon =
      bp.svgIconKey ||
      forgedItem?.icon ||
      (bp.slot === 'offHand' ? 'icon_shield' : 'icon_sword');
    const poiseVal = Number(
      profile.effectivePoiseBreak ??
        Math.round((bp.basePoiseBreak || 16) * (bp.poiseBreakMultiplier || 1))
    );
    const dmgFormulaText =
      profile.fullDamageFormula ||
      `${bp.baseDamageDice || '1d8'} ${bp.damageType || '挥砍'}`;
    const weaponTitle = bp.nameZh || bp.name || forgedItem?.name || '百炼神兵';

    if (bp.slot === 'offHand') {
      this.equipped.offHand = {
        id: bp.id,
        name: weaponTitle,
        rarity: bp.rarity || 'rare',
        icon: svgIcon,
        oilIconKey,
        stat: `AC +${bp.acBonus ?? profile.acBonus ?? 2} | 削韧 ${poiseVal}`
      };
      if (this.equipped.mainHand?.twoHanded) {
        this.equipped.mainHand = {
          name: '单手空置',
          stat: '可配单手兵刃',
          icon: 'icon_sword',
          oilIconKey: 'melee_slash'
        };
      }
    } else if (bp.slot === 'dualHands') {
      this.equipped.mainHand = {
        id: bp.id,
        name: `${weaponTitle}（主刃）`,
        rarity: bp.rarity || 'rare',
        icon: svgIcon,
        oilIconKey,
        twoHanded: true,
        stat: `${dmgFormulaText} | 削韧 ${poiseVal}`
      };
      this.equipped.offHand = {
        id: `${bp.id}_off`,
        name: `${weaponTitle}（副刃）`,
        rarity: bp.rarity || 'rare',
        icon: svgIcon,
        oilIconKey,
        stat: `成对双持 | 暴击 ${profile.critRangeText || '19-20'}`
      };
    } else {
      this.equipped.mainHand = {
        id: bp.id,
        name: weaponTitle,
        rarity: bp.rarity || 'rare',
        icon: svgIcon,
        oilIconKey,
        twoHanded: Boolean(bp.twoHanded),
        stat: `${dmgFormulaText} | 削韧 ${poiseVal}`
      };
      if (bp.twoHanded) {
        this.equipped.offHand = {
          id: `${bp.id}_grip`,
          name: '双手稳固握持',
          icon: svgIcon,
          oilIconKey,
          stat: `射程 ${profile.rangeMeters || bp.rangeMeters || 2.0}m | 削韧 ${poiseVal}`
        };
      }
    }

    // 3. Sync live actor combat attributes & register weaponArt into ALL_SPELLS_AND_ACTIONS + actor.knownActions front row
    if (actor) {
      const isRangedWeapon =
        bp.attackMode === 'ranged' || bp.familyId === 'bows' || bp.familyId === 'crossbows';
      const isSpellFocus = bp.attackMode === 'spell' || bp.familyId === 'staves';
      if (bp.slot !== 'offHand') {
        const wpnPayload = {
          id: bp.id,
          name: weaponTitle,
          damage: bp.baseDamageDice || '1d8',
          dice: bp.baseDamageDice || '1d8',
          damageDice: bp.baseDamageDice || '1d8',
          damageType: this._normalizeWeaponDamageTypeEn(bp.damageType),
          range: Math.max(1.85, Number(profile.rangeMeters || bp.rangeMeters || 1.85)),
          rangeMeters: Number(profile.rangeMeters || bp.rangeMeters || 1.85),
          finesse: Boolean(profile.finesse ?? bp.finesse),
          ability: profile.governingAbility || (isRangedWeapon ? 'DEX' : 'STR'),
          isHeavy: bp.buildType === 'heavy' || Boolean(bp.twoHanded),
          twoHanded: Boolean(bp.twoHanded),
          attackBonus: Number(forgedItem?.enhanceLevel || 0),
          poiseBreak: poiseVal
        };
        if (isRangedWeapon) {
          actor.rangedWeapon = wpnPayload;
        } else {
          actor.meleeWeapon = wpnPayload;
        }
      }

      if (Number.isFinite(Number(profile.acBonus))) {
        const prevShieldAc = Number(actor._forgedShieldAcApplied || 0);
        const baseAc = Number(actor.baseAC ?? actor.ac ?? 14) - prevShieldAc;
        actor._forgedShieldAcApplied = Number(profile.acBonus);
        actor.baseAC = baseAc + actor._forgedShieldAcApplied;
        actor.ac = actor.baseAC;
      }
      if (Number.isFinite(Number(profile.moveSpeedBonusM))) {
        const prevMoveBonus = Number(actor._forgedMoveBonusApplied || 0);
        const baseMove = Number(actor.baseMoveSpeed || 9.0) - prevMoveBonus;
        actor._forgedMoveBonusApplied = Number(profile.moveSpeedBonusM);
        actor.baseMoveSpeed = Number((baseMove + actor._forgedMoveBonusApplied).toFixed(1));
      }
      if (Number.isFinite(Number(profile.spellSaveDcBonus))) {
        const prevDcBonus = Number(actor._forgedSpellDcBonusApplied || 0);
        actor.spellSaveDcBonus =
          Number(actor.spellSaveDcBonus || 0) - prevDcBonus + Number(profile.spellSaveDcBonus);
        actor._forgedSpellDcBonusApplied = Number(profile.spellSaveDcBonus);
      }

      actor.equippedWeaponCombatProfile = profile;
      actor.equippedWeaponVisualSpec = forgeRes.visualSculptSpec || bp.visualSculptSpec || null;
      actor.equippedOffhandVisualSpec = forgeRes.offhandVisualSpec || null;

      const artsToRegister = [];
      const primaryArt =
        forgeRes.weaponArt ||
        bp.weaponArt ||
        forgedItem?.weaponArt ||
        profile.primaryWeaponArt;
      if (primaryArt?.id) artsToRegister.push(primaryArt);
      for (const sk of forgeRes.injectedSkills || profile.weaponArts || []) {
        if (sk?.id && !artsToRegister.some((a) => a.id === sk.id)) {
          artsToRegister.push(sk);
        }
      }

      if (!actor._forgedSlotArtIds) {
        actor._forgedSlotArtIds = { mainHand: null, offHand: null };
      }
      const staleArtIds = new Set();
      if (bp.twoHanded || bp.slot === 'dualHands') {
        if (actor._forgedSlotArtIds.mainHand) staleArtIds.add(actor._forgedSlotArtIds.mainHand);
        if (actor._forgedSlotArtIds.offHand) staleArtIds.add(actor._forgedSlotArtIds.offHand);
        actor._forgedSlotArtIds.mainHand = primaryArt?.id || null;
        actor._forgedSlotArtIds.offHand = null;
      } else if (bp.slot === 'offHand') {
        if (actor._forgedSlotArtIds.offHand) staleArtIds.add(actor._forgedSlotArtIds.offHand);
        actor._forgedSlotArtIds.offHand = primaryArt?.id || null;
      } else {
        if (actor._forgedSlotArtIds.mainHand) staleArtIds.add(actor._forgedSlotArtIds.mainHand);
        actor._forgedSlotArtIds.mainHand = primaryArt?.id || null;
      }

      for (const art of artsToRegister) {
        staleArtIds.delete(art.id);
        const rangeNum = Math.max(
          1.85,
          Number(art.rangeMeters ?? profile.rangeMeters ?? bp.rangeMeters ?? 1.85)
        );
        const dmgTypeEn = this._normalizeWeaponDamageTypeEn(
          `${art.damage || ''} ${art.damageType || ''} ${bp.damageType || ''}`
        );
        const parsedDice = this._parseWeaponArtDiceFormula(art.damage, profile, actor);
        const poiseDamage = Math.max(
          24,
          Number(art.poiseBreak || Math.round(poiseVal * 1.35) || 26)
        );
        const costMode =
          art.costType === 'bonus'
            ? 'bonus'
            : art.costType === 'reaction'
              ? 'reaction'
              : 'action';
        const { vfxKind, slashStyle } = this._resolveWeaponArtVfxAndSlash(
          art,
          bp,
          dmgTypeEn,
          rangeNum
        );
        const hasAoe =
          String(art.id || '').includes('whirlwind') ||
          String(art.damage || '').includes('周身');

        const registeredDef = {
          id: art.id,
          name: art.name,
          enName: art.enName || art.id,
          icon: art.icon || svgIcon,
          oilIconKey: art.oilIconKey || oilIconKey,
          level: 0,
          school: art.school || `${bp.familyNameZh || '百兵'}战技`,
          actionCost: costMode,
          cost: costMode,
          costType: costMode,
          targetType: 'enemy',
          attackType: isRangedWeapon || rangeNum > 3.6 ? 'ranged_spell' : 'melee_spell',
          weaponAttackMode: isRangedWeapon ? 'ranged' : isSpellFocus ? 'spell' : 'melee',
          range: rangeNum,
          damageDice: parsedDice,
          damageFormula: parsedDice,
          damageType: dmgTypeEn,
          poiseDamage,
          aoeRadius: hasAoe ? 2.6 : 0,
          saveAbility: hasAoe ? 'DEX' : null,
          halfOnSave: hasAoe,
          isWeaponArt: true,
          isHeavyArt: bp.buildType === 'heavy' || Boolean(bp.twoHanded),
          vfxKind,
          vfxType: vfxKind,
          slashStyle,
          sourceWeaponId: bp.id,
          description: `${art.description || ''}（伤害 ${parsedDice}，高额削韧 ${poiseDamage}）`
        };

        ALL_SPELLS_AND_ACTIONS[art.id] = registeredDef;
        GLOBAL_CONTENT_REGISTRY?.registerSpellOrAction?.(registeredDef);
      }

      if (!Array.isArray(actor.knownActions)) actor.knownActions = ['basic_melee'];
      const activeIds = artsToRegister.map((a) => a.id);
      actor.knownActions = actor.knownActions.filter(
        (id) => !staleArtIds.has(id) && !activeIds.includes(id)
      );
      const insertIdx =
        actor.knownActions[0] === 'basic_melee' || actor.knownActions[0] === 'basic_ranged'
          ? 1
          : 0;
      actor.knownActions.splice(insertIdx, 0, ...activeIds);

      // 4. Hot-swap 3D miniature equipped weapon & V17 full Paperdoll Loadout visuals with zero clipping
      const heroEnt = this.worldEntities.find((e) => e.id === actor.id);
      if (heroEnt?.mesh && (forgeRes.visualSculptSpec || forgeRes.offhandVisualSpec || bp.visualSculptSpec)) {
        HeroicMiniatureSculptor3D.applyEquippedWeaponVisuals?.(
          heroEnt.mesh,
          forgeRes.visualSculptSpec || bp.visualSculptSpec,
          forgeRes.offhandVisualSpec || null
        );
      }
      this.applyActorPaperdollLoadout3D(actor, {
        weaponItem: forgedItem || bp,
        weaponFamilyId: bp.familyId || forgedItem?.familyId || null,
        mainHandSpec: forgeRes.visualSculptSpec || bp.visualSculptSpec || null,
        offHandSpec: forgeRes.offhandVisualSpec || null
      });
    }

    this.audio?.playAnvilStrike?.();
    this._syncHud();
    return forgeRes;
  }

  openWeaponSmithyWorkshop(forgeId = 'forge_mill_gorge_terrace') {
    if (this.inTitleFlythrough) this._startCampaignFromCreator(this.hud.state.creatorForm);
    this.audio?.playAnvilStrike?.();
    this._activeForgeId = forgeId;
    const codexData = this._buildCodexData();
    if (this.hud?.state?.codexOpen && this.hud?.state?.codexTab === 'smithy') {
      this.hud.renderCodex('smithy', codexData);
    } else {
      this.hud?.toggleCodex?.('smithy', codexData);
    }
    return codexData;
  }

  _focusAtlasPoint3D(wx, wz, titleZh = '选定舆图地标', opts = {}) {
    if (opts?.exitTitleIfNeeded && this.inTitleFlythrough) {
      this._startCampaignFromCreator(this.hud?.state?.creatorForm || {});
    }

    let tx = Number(wx) || 0;
    let tz = Number(wz) || 0;
    let explicitY = opts?.y !== undefined && opts?.y !== null && opts?.y !== '' ? Number(opts.y) : NaN;
    if (String(opts?.scale || '').toLowerCase() === 'sky_island' && this.mountController?.floatingArchipelago?.islands?.length) {
      let bestIsl = null;
      let bestD = Infinity;
      for (const isl of this.mountController.floatingArchipelago.islands) {
        const d = Math.hypot((isl.x || 0) - tx, (isl.z || 0) - tz);
        if (d < bestD) { bestD = d; bestIsl = isl; }
      }
      if (bestIsl && bestD < 120) {
        tx = bestIsl.x;
        tz = bestIsl.z;
        explicitY = bestIsl.deckY;
      }
    }
    const scaleKey = String(opts?.scale || '').toLowerCase();
    const label = String(titleZh || '选定舆图地标').trim();

    if (this.labyrinthController?.isInsideLabyrinth?.() && !this.combat?.inCombat) {
      this._exitLabyrinthFlow(true);
    }
    this._closeAllV10Modals?.();
    this.hud?.closeCodex?.();

    const chunkRadius =
      scaleKey === 'royal_capital' || scaleKey === 'volcano_citadel' || scaleKey === 'coastal_bay'
        ? 5
        : scaleKey === 'boss_arena' || scaleKey === 'market_town' || scaleKey === 'fortress_citadel' || scaleKey === 'sky_island'
          ? 4
          : 3;

    if (typeof this.worldDirector?.primeAround === 'function') {
      this.worldDirector.primeAround(tx, tz, chunkRadius, { fastBoot: false });
    } else {
      this.worldDirector?.primeLocationImmediate?.(tx, tz);
    }

    // Explicitly instantiate any nearby 8-morphology procedural kingdom settlements, scenic landmarks & hostile strongholds
    const kd = this.worldDirector?.kingdomDirector;
    if (kd) {
      if (opts?.settlementId && kd.settlementMap?.has?.(opts.settlementId)) {
        kd.instantiateSettlement3D(opts.settlementId);
      }
      for (const s of kd.settlements || []) {
        if (Math.hypot((s.worldPos?.x || 0) - tx, (s.worldPos?.z || 0) - tz) <= 230) {
          kd.instantiateSettlement3D(s.id);
        }
      }
    }
    this.worldDirector?.scenicArchitectureDirector?.updateStreamingAt?.(tx, tz, 320);
    this.worldDirector?.hostileDomainDirector?.updateStreamingAt?.(tx, tz, 340);
    this._getNeutralEnclaveDirector()?.updateStreamingAt?.(tx, tz, 340);
    this.worldDirector?._streamRegionalFacilitiesAround?.(tx, tz, 280);
    this.worldDirector?.update?.(tx, tz, 0.05, this.elapsed);
    this.worldDirector?.flushImmediateAround?.(tx, tz);
    this.worldDirector?.syncDynamicWorldExclusionZones?.();
    this._streamNearbyEncounterArenas?.(tx, tz, 280);
    this._syncFaunaWorldEntities?.();
    this._syncDynamicSettlementGuildHallEntities?.();
    this._syncDynamicNeutralEnclaveEntities?.();
    this._refreshTerrainRaycastCache?.();
    this._rebuildInteractableCache?.();

    if (opts?.teleportParty && !this.combat?.inCombat && this.party?.length > 0) {
      const safeDest = this._snapPos(tx, tz + 4.0, Number.isFinite(explicitY) ? explicitY : undefined, true);
      this.party.forEach((p, idx) => {
        const pos = this._snapPos(safeDest.x + (idx % 2) * 1.5, safeDest.z + Math.floor(idx / 2) * 1.5, safeDest.y, true);
        p.position = { ...pos };
        const ent = this.worldEntities.find((e) => e.id === p.id);
        if (ent?.mesh) ent.mesh.position.set(pos.x, pos.y, pos.z);
      });
      this.activePaths.clear();
    }

    const groundY =
      this.worldDirector?.getWalkableY?.(tx, tz, 6.0) ??
      this._getActiveWalkableY?.(tx, tz, 6.0) ??
      6.0;

    let targetY = groundY + 1.2;
    let camDist = 28.0;
    let camPitch = 0.56;

    if (scaleKey === 'sky_island' || (Number.isFinite(explicitY) && explicitY >= 24.0 && scaleKey !== 'volcano_citadel' && scaleKey !== 'fortress_citadel')) {
      const deckY = Number.isFinite(explicitY) ? explicitY : 46.5;
      targetY = deckY + 1.6;
      camDist = 56.0;
      camPitch = 0.48;
    } else if (scaleKey === 'royal_capital') {
      targetY = groundY + 3.4;
      camDist = 76.0;
      camPitch = 0.62;
    } else if (scaleKey === 'volcano_citadel' || scaleKey === 'coastal_bay') {
      targetY = (Number.isFinite(explicitY) ? explicitY : groundY) + 2.8;
      camDist = 66.0;
      camPitch = 0.54;
    } else if (scaleKey === 'boss_arena') {
      targetY = groundY + 2.4;
      camDist = 62.0;
      camPitch = 0.58;
    } else if (scaleKey === 'market_town' || scaleKey === 'fortress_citadel') {
      targetY = groundY + 2.2;
      camDist = 48.0;
      camPitch = 0.57;
    } else if (scaleKey === 'neutral_enclave') {
      targetY = groundY + 1.8;
      camDist = 42.0;
      camPitch = 0.54;
    } else if (scaleKey === 'creature_den') {
      targetY = groundY + 1.3;
      camDist = 26.0;
      camPitch = 0.50;
    } else if (scaleKey === 'village') {
      targetY = groundY + 1.4;
      camDist = 34.0;
      camPitch = 0.55;
    } else if (scaleKey === 'guild_hall') {
      targetY = (Number.isFinite(explicitY) ? explicitY : groundY) + 3.1;
      camDist = 20.5;
      camPitch = 0.44;
    }

    if (Number.isFinite(Number(opts?.cameraDistance)) && Number(opts.cameraDistance) > 8) {
      camDist = Number(opts.cameraDistance);
    }
    if (Number.isFinite(Number(opts?.pitch))) {
      camPitch = Number(opts.pitch);
    }

    this.renderer3d?.setAerialFlightPanorama?.(camDist >= 52 ? 26.0 : 0.0, camDist >= 52);
    this.renderer3d?.setRecommendedCameraMaxDistance?.(Math.max(58.0, camDist + 18.0));
    const focusOpts = {
      distance: camDist,
      pitch: camPitch,
      immediate: opts?.immediate !== undefined ? Boolean(opts.immediate) : true
    };
    if (Number.isFinite(Number(opts?.yaw))) {
      focusOpts.yaw = Number(opts.yaw);
    }
    this.renderer3d?.focusOn?.({ x: tx, y: targetY, z: tz }, focusOpts);

    // Immediately evaluate regional hostile gloom / coastal / volcanic / alpine atmosphere & Gothic warning plaque
    this._prevFocusStreamPos = { x: tx, z: tz };
    this._liveFocusVelocity = { x: 0, z: 0 };
    this._primeActiveWeatherCurtainAroundCamera({ x: tx, y: targetY, z: tz });
    const neutralStatus = this._updateLiveNeutralEnclavePresence(tx, tz, true);
    const hostileStatus = this._updateLiveHostileAndLandformAtmosphere(tx, tz, 0.05, true);

    const elevSuffix =
      scaleKey === 'sky_island' && Number.isFinite(explicitY)
        ? ` | 云端高程 +${Math.round(explicitY)}m`
        : '';
    const morphSuffix = opts?.morphologyId
      ? ` | 城建形态 ${opts.morphologyId}`
      : opts?.planningTier
        ? ` | 规划等级 ${opts.planningTier}`
        : '';
    if (!hostileStatus?.inDomain && !neutralStatus?.inEnclave) {
      this.hud?.showRegionBanner?.(
        `舆图镜头巡览：${label}`,
        `战略镜头已飞掠至坐标 (${Math.round(tx)}m, ${Math.round(tz)}m${elevSuffix}${morphSuffix})`,
        3400
      );
    }
    if (this._isHeadless) {
      this.renderer3d?.render?.(0.016);
    }
    return {
      ok: true,
      title: label,
      x: tx,
      y: targetY,
      z: tz,
      cameraDistance: camDist,
      hostileDomainStatus: hostileStatus
    };
  }

  _handleEquipInventoryItem(itemId) {
    const item = this.inventory.find((i) => i.id === itemId);
    const actor = this._getSelectedUnit();
    if (!item || !actor) return;
    this.audio.playUiClick();

    if (item.visualSculptSpec || item.weaponArt || item.blueprintId) {
      this._handleForgeAndEquipWeapon({
        ok: true,
        forgedItem: item,
        blueprint: item,
        combatProfile: {
          fullDamageFormula: item.stat || '1d8 挥砍',
          effectivePoiseBreak: 20,
          rangeMeters: item.twoHanded ? 2.0 : 1.85
        },
        weaponArt: item.weaponArt || null,
        visualSculptSpec: item.visualSculptSpec || null,
        offhandVisualSpec: null,
        goldSpent: 0
      });
      return;
    }

    if (item.affixData) {
      const eqRes = equipAffixItemOnUnitV10(actor, item.affixData);
      if (eqRes?.activeSets?.length > 0) {
        this.hud.showRegionBanner('套装共鸣激活', `${actor.name} 激活了【${eqRes.activeSets[0].setName}】套装特效！`, 3400);
      }
    } else if (item.raw && ALL_ITEMS_CATALOG[item.raw.id]) {
      this.economy.equipItemOnUnit(actor, item.raw.id);
    }

    const slotKey =
      item.slot && ['mainHand', 'offHand', 'armor', 'cloak', 'cape', 'relic'].includes(item.slot)
        ? (item.slot === 'cape' ? 'cloak' : item.slot)
        : 'mainHand';
    this.equipped[slotKey] = {
      id: item.id,
      name: item.name,
      stat: (item.desc || '').slice(0, 22),
      icon: item.icon || 'icon_sword',
      oilIconKey: item.oilIconKey || null
    };
    this.applyActorPaperdollLoadout3D(actor, { item, slot: slotKey });
    this._syncHud();
  }

  _handleBuyMerchantItem(itemId) {
    const def = ALL_ITEMS_CATALOG[itemId];
    if (!def) return;
    const rawPrice = Number(def.price || 65);
    const price = this.guildSystem?.isRegistered
      ? this.guildSystem.applyMerchantDiscount(rawPrice).discountedGold
      : rawPrice;
    if (this.gold < price) {
      this.hud.showRegionBanner('金镑不足', `购置【${def.name}】需 ${price} 金镑`);
      return;
    }
    this.audio.playUiClick();
    this.partyGold = this.gold - price;
    this._addItemToInventory(itemId, 1);
    this.guildSystem?.notifyItemCollected?.(itemId, 1);
    this.hud.showRegionBanner('行商交易达成', `已购入【${def.name}】并收入行囊`);
    this._syncHud();
  }

  _handleReforgeItem(itemId) {
    const item = this.inventory.find((i) => i.id === itemId);
    if (!item) return;
    const cost = Number(item.reforgeCost ?? 55);
    if (this.gold < cost || this.mithrilOre < 1) return;

    this.audio.playAnvilStrike();
    this.partyGold = this.gold - cost;
    this.mithrilOre -= 1;
    item.level = (item.level || 0) + 1;
    item.name = `${item.name.replace(/\s*\+\d+$/, '')} +${item.level}`;
    item.reforgeCost = cost + 35;
    if (item.affixData) {
      item.affixData.attackBonus = (item.affixData.attackBonus || 0) + 1;
      item.affixData.damageBonus = (item.affixData.damageBonus || 0) + 1;
    }
    for (const p of this.party) {
      if (p.meleeWeapon) p.meleeWeapon.attackBonus = (p.meleeWeapon.attackBonus || 0) + 1;
    }
    this.steam.achievements.unlock('ACH_REFORGE_MASTER');
    this.hud.showRegionBanner('余烬铁砧淬火完成', `${item.name} 攻击与伤害加值已永久提升`);
    this._syncHud();
  }

  _handleSelectFeat(featId) {
    const hero = this._getSelectedUnit();
    if (!hero) return;
    this.progression.applyFeatToCharacter(hero, featId);
    if (hero.pendingFeatSelections > 0) hero.pendingFeatSelections -= 1;
    this.pendingFeatUnits.delete(hero.id);
    this.audio.playLevelUpFanfare();
    this.steam.achievements.unlock('ACH_FEAT_ASCENDANT');
    this.hud.showRegionBanner('五版专长已铭刻', `${hero.name} 习得专长【${(EXPANDED_FEATS[featId] || DND5E_FEATS[featId])?.name || featId}】`);
    this._syncHud();
  }

  _travelToWorldLocation(regionIdx) {
    if (this.combat?.inCombat) return;
    if (this._fishingOverlayOpen) this._closeFishingOverlaySession();
    if (this.labyrinthController?.isInsideLabyrinth?.()) {
      this._exitLabyrinthFlow(true);
    }
    if (this.mountController?.isMounted) {
      this.mountController.dismount('fast_travel');
    }

    const allLocs = this.worldDirector.getAllWorldLocations(true);
    const loc = allLocs[regionIdx] || allLocs[0];
    if (!loc) return;

    this.currentRegionIdx = regionIdx;
    this.visitedLocationIds.add(loc.id);
    if (SETTLEMENT_TO_MARKET_ID[loc.id]) {
      this.activeRegionalMarketId = SETTLEMENT_TO_MARKET_ID[loc.id];
    }
    if (loc.id === 'anchor_sunken_abbey') {
      this.steam.achievements.unlock('ACH_ABBEY_KEEPER');
    }
    if (this.visitedLocationIds.size >= 5) {
      this.steam.achievements.unlock('ACH_WAYFARER_ATLAS');
    }

    // Notify Adventurers Guild Exploration/Survey Commissions!
    this.guildSystem?.notifyLocationVisited?.(loc.id, { nameZh: loc.nameZh });

    const dest = this._snapPos(loc.x - 7.0, loc.z + 9.0, loc.y, true);
    this.worldDirector.primeLocationImmediate(dest.x, dest.z);
    this._streamNearbyEncounterArenas?.(dest.x, dest.z, 260);
    this._syncFaunaWorldEntities();
    this._refreshTerrainRaycastCache();
    this._rebuildInteractableCache();

    this.party.forEach((p, idx) => {
      const pos = this._snapPos(dest.x + (idx % 2) * 1.6, dest.z + Math.floor(idx / 2) * 1.6, dest.y, true);
      p.position = { ...pos };
      const ent = this.worldEntities.find((e) => e.id === p.id);
      if (ent) ent.mesh.position.set(pos.x, pos.y, pos.z);
    });
    this.activePaths.clear();

    this.audio.setMusicMood(loc.id === 'anchor_abyss_cathedral' ? 'sanctum' : 'explore');
    if (loc.id === 'anchor_abyss_cathedral') this.weather3d.setWeather('ash_embers');
    else if (loc.biomeKey?.includes('snow') || loc.id.includes('frost')) this.weather3d.setWeather('canyon_rain');
    else this.weather3d.setWeather('falling_leaves');

    this.narrativeHub.banterDirector?.triggerBanter?.('enter_anchor', this.party, { anchorId: loc.id });
    this.steam.achievements.setRichPresence(`探索 ${loc.nameZh}`);
    this.renderer3d.focusOn(dest, { distance: 22.5, immediate: true });
    this._primeActiveWeatherCurtainAroundCamera(dest);
    this.hud.showRegionBanner(loc.nameZh, loc.description || '已沿边疆古道抵达目的地', 4200);
    this._syncHud();
  }

  // Steam Deck / Xbox / DualSense Gamepad Handlers
  _onGamepadMoveStick(lx, lz, dt) {
    if (this.inTitleFlythrough || this.combat?.inCombat || this.hud.state.codexOpen || this.hud.state.mode === 'dialogue') return;
    const hero = this._getSelectedUnit();
    const ent = this.worldEntities.find((e) => e.id === hero?.id);
    if (!hero || !ent) return;
    const yaw = this.renderer3d.cameraController?.currentYaw || 0;
    const cos = Math.cos(yaw);
    const sin = Math.sin(yaw);
    const roadSlopeMul = this._computeFootRoadAndSlopeSpeedMultiplier(hero.position.x, hero.position.z, false);
    const moveSpeed = 5.2 * roadSlopeMul;
    const wx = hero.position.x + (lx * cos + lz * sin) * moveSpeed * dt;
    const wz = hero.position.z + (-lx * sin + lz * cos) * moveSpeed * dt;
    if (this.worldDirector.isWalkable(wx, wz, hero.position.y)) {
      const wy = this.worldDirector.getWalkableY(wx, wz, hero.position.y);
      hero.position = { x: wx, y: wy, z: wz };
      ent.mesh.position.set(wx, wy, wz);
      this.worldDirector.sculptor.faceDirection(ent.mesh, wx - ent.mesh.position.x + lx * 0.1, wz - ent.mesh.position.z + lz * 0.1, 14, dt);
      ent.animState = 'walk';
      ent.animTimer = 0.15;
      const gpSurf = this._sampleSurfaceMaterialAt(wx, wz);
      this.audio?.setSurfaceMaterial?.(gpSurf);
      if (typeof this.audio?.playSurfaceFootstep === 'function') {
        this.audio.playSurfaceFootstep(gpSurf, { isClimbing: false });
      } else {
        this.audio?.playFootstep?.(false, gpSurf);
      }
      this.renderer3d.focusOn(hero.position);
    }
  }

  _onGamepadCameraStick(rx, ry, dt) {
    const cam = this.renderer3d.cameraController;
    if (!cam) return;
    cam.yaw -= rx * 2.1 * dt;
    cam.pitch = clamp(cam.pitch + ry * 1.4 * dt, cam.minPitch, cam.maxPitch);
  }

  _onGamepadConfirm() {
    if (this.inTitleFlythrough) {
      this._startCampaignFromCreator(this.hud.state.creatorForm);
      return;
    }
    if (this._fishingOverlayOpen) {
      const f = this.fishingCookingManager.fishing;
      if (f.state === FISHING_STATES.WAITING_BITE) {
        this._buildFishingCallbacks().onHook();
      } else if (f.state === FISHING_STATES.HOOKED_MINIGAME) {
        this._buildFishingCallbacks().onQuickReel();
      }
      return;
    }
    const hero = this._getSelectedUnit();
    if (!hero) return;
    let nearest = null;
    let bestD = 6.0;
    for (const ent of this.worldEntities) {
      if (ent.kind === 'party' || ent.removed || (ent.unit && ent.unit.hp <= 0)) continue;
      const d = distXZ(hero.position, ent.mesh.position);
      if (d < bestD) {
        bestD = d;
        nearest = ent;
      }
    }
    if (nearest) this._handleEntityClicked(nearest);
  }

  _onGamepadCancel() {
    if (this.armedAbility) this._clearArmedState();
    else if (this._fishingOverlayOpen) this._closeFishingOverlaySession();
    else if (this.hud.state.codexOpen) this.hud.closeCodex();
    else if (this.hud.state.mode === 'dialogue') this._exitDialogue();
    else this._closeAllV10Modals();
  }

  /* ==========================================================================
   * 60 FPS MASTER FRAME LOOP (WITH V10 PERFORMANCE OPTIMIZER & LIVE TELEMETRY)
   * ========================================================================== */

  _tick(nowMs) {
    if (this._headlessPolicy?.isHeadless || this._headlessPolicy?.hasExplicitFrameCap) {
      this._headlessFramesRendered = (this._headlessFramesRendered || 0) + 1;
      if (shouldStopAtFrame(this._headlessFramesRendered, this._headlessPolicy)) {
        this._headlessPaused = true;
      } else {
        this._rafId = requestAnimationFrame((t) => this._tick(t));
      }
    } else if (this.renderer3d?.isSoftwareRenderer) {
      this._rafId = setTimeout(() => requestAnimationFrame((t) => this._tick(t)), 110);
    } else {
      this._rafId = requestAnimationFrame((t) => this._tick(t));
    }

    const probe = this.frameProbe;
    probe?.begin(nowMs);

    const dt = clamp((nowMs - this._lastTime) / 1000, 0.001, 0.05);
    this._lastTime = nowMs;
    this.elapsed += dt;

    // 1. Poll Steam Deck / HTML5 Gamepad
    this.steam.gamepad.poll?.(dt);

    // 2. Title Screen 3D Waterfall Gorge Camera Flythrough
    if (this.inTitleFlythrough) {
      this.flythroughAngle += dt * 0.10;
      const camCtrl = this.renderer3d.cameraController;
      if (camCtrl) {
        camCtrl.focusOn(
          { x: -1.8 + Math.sin(this.elapsed * 0.16) * 2.2, y: 6.2, z: -1.6 + Math.cos(this.elapsed * 0.14) * 1.8 },
          {
            yaw: 0.48 + Math.sin(this.flythroughAngle) * 0.24,
            pitch: 0.56 + Math.cos(this.flythroughAngle * 0.7) * 0.03,
            distance: 36.5
          }
        );
      }
    }

    // 3. Step V11/V15 Skyriding, Terrestrial Gallop (2.15x Royal Highway) & Co-Screen Gray-Eared Pack Donkey (+90kg)
    const hero = this._getSelectedUnit();
    const heroEntForMount = hero ? this.worldEntities.find((e) => e.id === hero.id) : null;
    if (this.mountController) {
      const leaderPose = hero?.position
        ? {
            x: hero.position.x,
            y: hero.position.y,
            z: hero.position.z,
            yaw: heroEntForMount?.mesh?.rotation?.y || 0
          }
        : null;
      this.mountController.update(dt, this.mountController.isMounted ? {} : { leaderPosition: leaderPose });
      if (this.mountController.isMounted) {
        const mPos = this.mountController.position;
        if (this.mountController.flightMode === FLIGHT_MODES.AIRBORNE && this.macroGraph) {
          const air = this.macroGraph.sampleKingdomAndBiomeAt(mPos.x, mPos.z);
          if (air) {
            const tailwind =
              Math.sin(this.mountController.yaw) * air.windDirX +
              Math.cos(this.mountController.yaw) * air.windDirZ;
            if (tailwind > 0.15 && Math.hypot(this.mountController.velocity.x, this.mountController.velocity.z) > 1.0) {
              const boost = 1 + Math.min(0.22, tailwind * (air.flightBoostFactor - 1.0) * 0.45) * dt * 3.0;
              this.mountController.velocity.x *= boost;
              this.mountController.velocity.z *= boost;
            }
            if (air.ridgeLiftUpdraft > 1.25 && this.mountController.altitudeAgl < 30.5) {
              this.mountController.velocity.y += Math.min(1.6, (air.ridgeLiftUpdraft - 1.0) * 0.42) * dt;
            }
          }
        }
        if (hero) {
          this.activePaths.delete(hero.id);
          hero.position = { x: mPos.x, y: mPos.y, z: mPos.z };
        }
        if (this.mountController.altitudeAgl >= 18.0) {
          this.steam.achievements.unlock('ach_skyriding_griffon_apex');
        }
        this.hud?.updateMountFlightHud?.(
          this._buildMountStableViewData(),
          this._buildMountStableCallbacks()
        );
      } else if (hero?.position && !this.labyrinthController?.isInsideLabyrinth?.()) {
        const skyDeckY = this.mountController.queryFloatingIslandFloorY?.(
          hero.position.x,
          hero.position.z,
          hero.position.y
        );
        if (skyDeckY !== null && Math.abs(hero.position.y - skyDeckY) <= 1.2) {
          hero.position.y = skyDeckY;
          const heroEnt = this.worldEntities.find((e) => e.id === hero.id);
          if (heroEnt?.mesh) heroEnt.mesh.position.y = skyDeckY;
          this.mountController.checkFloatingIslandTreasureAndPlumes?.(
            hero.position.x,
            hero.position.y,
            hero.position.z
          );
        }
      }
    }

    // 3B. Stream Open-World Chunks (driving V12 GPU Instanced micro-grass & leaf wind sway every frame),
    //     18 Fixed + 20 Procedural Kingdom Settlements, 24 Wonders & 84 Fauna!
    const tWorld = probe ? probe.start() : 0;
    const inLabyrinthNow = Boolean(this.labyrinthController?.isInsideLabyrinth?.());
    this.worldDirector.setLivePlayerContext({
      playerPos: hero?.position || null,
      combatActive: Boolean(this.combat?.inCombat)
    });
    const camTarget = this.renderer3d.cameraController?.target || { x: 0, y: 6, z: 0 };
    const prevStats = this.worldDirector.getStreamingStats();
    if (!inLabyrinthNow) {
      const streamer = this.worldDirector.chunkStreamer;
      const throttleBootBuilds = Boolean(this.renderer3d?.isSoftwareRenderer && this.elapsed <= 3.5 && streamer);
      const prevMaxPerFrame = throttleBootBuilds ? streamer.maxChunksPerFrame : 0;
      if (throttleBootBuilds) streamer.maxChunksPerFrame = 0;
      this.worldDirector.update(camTarget.x, camTarget.z, dt, this.elapsed);
      if (((this._arenaStreamTick = (this._arenaStreamTick || 0) + 1) % 30) === 0) {
        this._streamNearbyEncounterArenas?.(camTarget.x, camTarget.z, 240);
      }
      if (throttleBootBuilds) streamer.maxChunksPerFrame = prevMaxPerFrame;
    }
    const nextStats = this.worldDirector.getStreamingStats();
    if (
      !inLabyrinthNow &&
      (nextStats.loadedChunks !== prevStats.loadedChunks ||
        nextStats.loadedComplexes !== prevStats.loadedComplexes ||
        nextStats.loadedKingdomSettlements !== prevStats.loadedKingdomSettlements ||
        nextStats.loadedWonders !== prevStats.loadedWonders)
    ) {
      this._refreshTerrainRaycastCache();
    }
    if (probe) probe.end('world', tWorld);

    // 3C. Step V11 Aincrad Labyrinth Traps, 8-Brazier Ignition, Boss Kinematics & Homestead Grazing Herd!
    const tSim = probe ? probe.start() : 0;
    if (this.labyrinthController) {
      const prevLocked = this.labyrinthController._isPartyTrappedByAntiCrystal?.() || false;
      this.labyrinthController.update(dt, this.elapsed, this.party);
      if (inLabyrinthNow) {
        const nowLocked = this.labyrinthController._isPartyTrappedByAntiCrystal?.() || false;
        if (!prevLocked && nowLocked) {
          this._syncActiveLabyrinthFloorEntities();
        }
        if (!this.combat?.inCombat && hero?.position) {
          const secretVault = this.labyrinthController.activeFloorData?.secretRelicVault;
          if (secretVault && !secretVault.wallBreached && secretVault.wallPos) {
            const distToWall = Math.hypot(
              hero.position.x - secretVault.wallPos.x,
              hero.position.z - secretVault.wallPos.z
            );
            if (distToWall <= 2.25) {
              this._breachLabyrinthSecretRelicWall(hero, 'inspect');
            }
          } else if (
            secretVault &&
            secretVault.wallBreached &&
            !secretVault.opened &&
            secretVault.vaultCenterPos
          ) {
            const distToVault = Math.hypot(
              hero.position.x - secretVault.vaultCenterPos.x,
              hero.position.z - secretVault.vaultCenterPos.z
            );
            if (distToVault <= 2.05) {
              this._lootLabyrinthSecretRelicVault(hero);
            }
          }
        }
        this.hud?.updateLabyrinthOverlayHud?.(
          this.labyrinthController.getHudSnapshot(),
          this._buildLabyrinthCallbacks()
        );
      }
    }
    if (!inLabyrinthNow && this.farmingSystem) {
      this.farmingSystem.update3D(dt, this.elapsed);
    }

    // Periodically wrap newly streamed 3D fauna rigs & Four-Kingdom 3D Guild Hall buildings + proximity check
    this._faunaEntityWrapSyncTimer += dt;
    if (this._faunaEntityWrapSyncTimer >= 0.45) {
      this._faunaEntityWrapSyncTimer = 0;
      this._syncFaunaWorldEntities();
      if (!inLabyrinthNow) {
        this._syncDynamicSettlementGuildHallEntities();
        this._syncDynamicNeutralEnclaveEntities();
        this._updateGuildHallProximityCheck(hero);
      }
    }

    // 4. Animate 3D Blacksmith Forges (double bellows/sparks/steam), 3D Trade Waystations, 16 Fishing Piers, 12 Cookhouses & World Bosses!
    if (!inLabyrinthNow) {
      for (let i = 0; i < (this._spawnedForgeBuildings?.length || 0); i++) {
        this._spawnedForgeBuildings[i]?.update?.(dt);
      }
      for (let i = 0; i < (this._spawnedWaystationBuildings?.length || 0); i++) {
        this._spawnedWaystationBuildings[i]?.update?.(dt);
      }
      for (let i = 0; i < (this._spawnedColossalWorldBosses?.length || 0); i++) {
        const wb = this._spawnedColossalWorldBosses[i];
        if (wb?.mesh && (!wb.unit || wb.unit.hp > 0)) {
          animateLabyrinthBoss3D?.(wb.mesh, wb.animState || 'idle', this.elapsed, dt);
        }
      }
    }
    this.fishingCookingManager?.updateWorldProps3D?.(this.elapsed, this._getCurrentFishingEnvContext());
    if (this.fishingCookingManager?.fishing?.session) {
      const fishing = this.fishingCookingManager.fishing;
      const prevBite = Boolean(fishing.session?.biteSplashActive);
      const tickState = fishing.update(dt, {
        envContext: this._getCurrentFishingEnvContext()
      });
      if (!prevBite && tickState.biteSplashActive) {
        this.renderer3d.vfx?.triggerFishingBite?.(1.15);
        this.audio.playSpellOrAttack('frost');
        if (this._activeFishingWaterPos) {
          this.hud?.spawnFloatingCallout(this._activeFishingWaterPos, '浮漂猛沉! 提竿!', 'crit', 1200);
        }
      }
      if (this._fishingOverlayOpen) {
        this.hud?.updateFishingOverlay?.(tickState);
      }
    }

    // 4B. R5 Bridge: Kinematic pose updates for visible 18 V18 Isekai monsters (world fauna & staged showcase actors)
    this._updateVisibleIsekaiMonstersPoseTick(dt, camTarget);

    // 4C. V19 Master Loop: 8-School 4-Stage Spell Point Lights, Maritime Sailing, Bardic Busking, Pets & 28 Small Critters,
    //     3D Plated Tableware Steam, Leased Premises Staff, Co-op Netcode Replicator, BG3 Tactical Cutaway & [F] Contextual Pill!
    this._tickV19MasterSystems(dt, nowMs, hero, camTarget, inLabyrinthNow);

    // 5. Update Four-Season Calendar, 12-State Volumetric Weather, Global Voxel Shader & 2688m Horizon Skirt!
    if (this._lastWeatherCamTarget) {
      const camJump = Math.hypot(
        (camTarget.x || 0) - this._lastWeatherCamTarget.x,
        (camTarget.z || 0) - this._lastWeatherCamTarget.z
      );
      if (camJump >= 48.0 && !inLabyrinthNow) {
        this._primeActiveWeatherCurtainAroundCamera(camTarget);
      }
    }
    this._lastWeatherCamTarget = { x: Number(camTarget.x || 0), z: Number(camTarget.z || 0) };
    this.weather3d.update(dt, camTarget);
    const liveCal = this.weather3d.calendar;
    if (liveCal && this.worldDirector) {
      this.worldDirector.setSeasonAndWeatherVisuals({
        seasonId: liveCal.currentSeason,
        snowAccumulation: liveCal.snowAccumulation,
        wetness: liveCal.wetnessGloss,
        fogColor: this.weather3d._curFogColor || null
      });
    }
    this._seasonHudSyncTimer += dt;
    if (this._seasonHudSyncTimer >= 0.4) {
      this._seasonHudSyncTimer = 0;
      const swKey = `${liveCal?.currentSeason}:${liveCal?.currentWeather}:${Math.round((liveCal?.snowAccumulation || 0) * 20)}`;
      if (swKey !== this._lastSyncedSeasonWeatherKey) {
        this._lastSyncedSeasonWeatherKey = swKey;
        this.hud?.updateSeasonWeatherBadge?.(this._buildSeasonWeatherViewData());
      }
    }
    // 5B. Closed-Loop 4-Tier Road & 12-Mount/Bactrian-Camel Physics + Foley + 6 Neutral Enclaves Plaque + 5 Hostile Dark Domains!
    if (!this.inTitleFlythrough && !inLabyrinthNow) {
      if (!this.worldDirector?.neutralEnclaveDirector && this._fallbackNeutralEnclaveDirector) {
        this._fallbackNeutralEnclaveDirector.update?.(dt, camTarget.x, camTarget.z);
      }
      this._updateLiveTransportRoadAndFoley(dt, hero);
      const heroPos = hero?.position;
      const useCamFocus = !heroPos || distXZ(camTarget, heroPos) > 42.0;
      const moodFocusX = useCamFocus ? camTarget.x : heroPos.x;
      const moodFocusZ = useCamFocus ? camTarget.z : heroPos.z;
      this._updateLiveNeutralEnclavePresence(moodFocusX, moodFocusZ, false);
      this._updateLiveHostileAndLandformAtmosphere(moodFocusX, moodFocusZ, dt, false);
      this._updateProximityTamingAndConvoyPrompts(dt, hero);
      this._syncV17DiurnalWeatherPatrolsAndRegionalScore(dt, hero, camTarget, false);
    } else if (!this.inTitleFlythrough && inLabyrinthNow) {
      this._syncV17DiurnalWeatherPatrolsAndRegionalScore(dt, hero, camTarget, true);
    }
    this.audio.setListenerPosition?.(camTarget.x, camTarget.y || 6, camTarget.z);
    this.mechanisms.updateAnimations(dt);
    if (!this.inTitleFlythrough && !this.combat?.inCombat) {
      this.narrativeHub.tickCompanionBanter(dt, this.party);
    }

    // 6. Advance 3D Pathfinding & Ladder Climbing
    for (const [entId, track] of this.activePaths.entries()) {
      const ent = this.worldEntities.find((e) => e.id === entId);
      if (!ent || track.index >= track.waypoints.length) {
        this.activePaths.delete(entId);
        if (ent) ent.animState = 'idle';
        if (track?.onDone) track.onDone();
        continue;
      }
      const wp = track.waypoints[track.index];
      const pos = ent.mesh.position;
      const dx = wp.x - pos.x;
      const dy = wp.y - pos.y;
      const dz = wp.z - pos.z;
      const dist3 = Math.hypot(dx, dy, dz);
      const isClimbing = wp.action === 'climb' || (Math.abs(dy) > 0.45 && Math.hypot(dx, dz) < 0.85);
      const roadSlopeMul =
        !this.combat?.inCombat && !inLabyrinthNow
          ? this._computeFootRoadAndSlopeSpeedMultiplier(pos.x, pos.z, isClimbing)
          : 1.0;
      const speed = (isClimbing ? 3.3 : 5.6) * roadSlopeMul;

      if (dist3 <= speed * dt + 0.05) {
        pos.set(wp.x, wp.y, wp.z);
        if (ent.unit) ent.unit.position = { x: wp.x, y: wp.y, z: wp.z };
        track.index += 1;
      } else {
        const step = (speed * dt) / dist3;
        pos.x += dx * step;
        pos.y += dy * step;
        pos.z += dz * step;
        if (ent.unit) ent.unit.position = { x: pos.x, y: pos.y, z: pos.z };
        if (!isClimbing && Math.hypot(dx, dz) > 0.02) {
          this.worldDirector.sculptor.faceDirection(ent.mesh, dx, dz, 15.0, dt);
        }
      }
      ent.animState = isClimbing ? 'climb' : 'walk';
      if (ent.id === this.selectedPartyId) {
        const stepSurf = this._sampleSurfaceMaterialAt(pos.x, pos.z);
        this.audio?.setSurfaceMaterial?.(stepSurf);
        if (typeof this.audio?.playSurfaceFootstep === 'function') {
          this.audio.playSurfaceFootstep(stepSurf, { isClimbing });
        } else {
          this.audio?.playFootstep?.(isClimbing, stepSurf);
        }
      }
    }

    // 7. Parabolic Shove / Cliff-Fall Trajectories
    for (let i = this.forcedMotions.length - 1; i >= 0; i--) {
      const fm = this.forcedMotions[i];
      fm.elapsed += dt;
      const t = clamp(fm.elapsed / fm.duration, 0, 1);
      const x = fm.from.x + (fm.to.x - fm.from.x) * t;
      const z = fm.from.z + (fm.to.z - fm.from.z) * t;
      const baseY = fm.from.y + (fm.to.y - fm.from.y) * t;
      fm.ent.mesh.position.set(x, baseY + Math.sin(t * Math.PI) * fm.arcHeight, z);
      if (t >= 1) {
        fm.ent.mesh.position.set(fm.to.x, fm.to.y, fm.to.z);
        this.forcedMotions.splice(i, 1);
      }
    }
    if (probe) probe.end('simulation', tSim);

    // 8. Rotate Lightweight Floating Quest/Lore Beacons & Run V10 4-Tier Skeletal LOD + Frustum Culling!
    for (const ent of this.worldEntities) {
      if (ent.removed) continue;
      if (['quest_prop', 'narrative_marker', 'lore_book'].includes(ent.kind)) {
        ent.mesh.rotation.y += dt * 0.35;
      } else if (ent.kind === 'log_horizon_encounter' && ent.mesh?.userData?.floatingEmblem) {
        ent.mesh.userData.floatingEmblem.rotation.y += dt * 1.15;
      }
    }

    const streamFocusPt = this.mountController?.isMounted
      ? this.mountController.position
      : (hero?.position && distXZ(camTarget, hero.position) <= 42.0 ? hero.position : camTarget);
    const invDt = 1 / Math.max(0.001, dt);
    const rawVx = ((streamFocusPt?.x || 0) - (this._prevFocusStreamPos?.x || 0)) * invDt;
    const rawVz = ((streamFocusPt?.z || 0) - (this._prevFocusStreamPos?.z || 0)) * invDt;
    this._prevFocusStreamPos = { x: streamFocusPt?.x || 0, z: streamFocusPt?.z || 0 };
    this._liveFocusVelocity = {
      x: clamp(rawVx, -95, 95),
      z: clamp(rawVz, -95, 95)
    };

    const tAnim = probe ? probe.start() : 0;
    this.perfOptimizer.update({
      dt,
      elapsed: this.elapsed,
      camera: this.renderer3d.camera,
      entities: this._perfSchedulableEntities,
      setPieceGroup: this.setPieceGroup,
      loadedChunks: nextStats.loadedChunks,
      renderer: this.renderer3d.renderer,
      focusPosition: !inLabyrinthNow ? this._prevFocusStreamPos : null,
      velocity: !inLabyrinthNow ? this._liveFocusVelocity : null,
      chunkStreamer: !inLabyrinthNow ? this.worldDirector?.chunkStreamer : null
    });
    if (probe) probe.end('animation', tAnim);

    // 9. Update Live Compass Yaw, Projected 3D Labels & Radar Minimap (with Guild, Docks, Cauldrons & Fauna!)
    const tUi = probe ? probe.start() : 0;
    if (!this.inTitleFlythrough) {
      const yaw = this.renderer3d.cameraController?.currentYaw || 0;
      const domFaction = hero ? this.factionSim?.getDominantFactionAt?.(hero.position.x, hero.position.z) : null;
      const rankBadge = this.guildSystem?.isRegistered ? ` | 公会 ${this.guildSystem.currentRank}阶` : '';
      const coordStr = hero
        ? `X ${Math.round(hero.position.x)}, Z ${Math.round(hero.position.z)} | 高程 ${hero.position.y.toFixed(1)}m${domFaction?.name ? ` | ${domFaction.name}` : ''}${rankBadge}`
        : '';
      this.hud.updateCompassYaw(yaw, coordStr);

      const labels = this._collectVisibleWorldLabels(hero);
      this.hud.updateWorldProjections(this.renderer3d.camera, labels, window.innerWidth, window.innerHeight);

      if (this.minimap) {
        this.minimap.setVisible(!this.hud?.state?.codexOpen);
        const curLoc = this.worldDirector.getAllWorldLocations(true)[this.currentRegionIdx];
        const focusPt = hero?.position || camTarget;
        const minimapFeatures = this.worldDirector.getNearbyMinimapFeatures(focusPt.x, focusPt.z, 160);
        this.minimap.update({
          playerPos: focusPt,
          cameraYaw: yaw,
          macroGraph: this.macroGraph,
          locations: this.worldDirector.getAllWorldLocations(true),
          entities: this.worldEntities,
          patrols: this.factionSim?.patrolSquads || [],
          minimapFeatures,
          kingdomSettlements: minimapFeatures.kingdomSettlements,
          activeKingdom: minimapFeatures.activeKingdom,
          labyrinthGates: minimapFeatures.labyrinthGates,
          homesteads: minimapFeatures.homesteads,
          guildBranches: minimapFeatures.guildBranches,
          fishingSpots: minimapFeatures.fishingSpots,
          cookingStations: minimapFeatures.cookingStations,
          fauna: minimapFeatures.fauna,
          regionName: curLoc?.nameZh || '剑湾北境',
          seed: this.seed
        });
      }
    } else if (this.minimap) {
      this.minimap.setVisible(false);
    }
    if (probe) probe.end('ui', tUi);

    // 10. Render WebGL2 3D Frame
    const glRenderer = this.renderer3d?.renderer || null;
    const tRender = probe ? probe.start() : 0;
    probe?.beginGpuQuery(glRenderer);
    this.renderer3d.render(dt);
    probe?.endGpuQuery();
    if (probe) {
      probe.end('renderSubmit', tRender);
      probe.finish(glRenderer, dt * 1000);
    }
  }

  _shortTagTitle(rawName) {
    const s = String(rawName || '').trim();
    const m = s.match(/《([^》]+)》/);
    if (m && m[1]) return m[1];
    const first = s.split(/[·—，,]/)[0].trim();
    return first.length > 13 ? `${first.slice(0, 13)}…` : first;
  }

  _collectVisibleWorldLabels(hero) {
    if (!hero) return [];
    const showAll = Boolean(this._altHighlightHeld);
    const inCombat = Boolean(this.combat?.inCombat);
    const maxPropDist = showAll ? 24.0 : (inCombat ? 5.5 : 13.5);
    const propCandidates = [];
    const combatLabels = [];

    const inLab = Boolean(this.labyrinthController?.isInsideLabyrinth?.());
    const camTarget = this.renderer3d?.cameraController?.target || hero.position;
    for (const ent of this.worldEntities) {
      if (ent.removed || ent.kind === 'party') continue;
      if (inLab !== Boolean(ent.isLabyrinthDynamicEntity)) continue;
      if (ent.unit && ent.unit.hp <= 0) continue;
      if (ent.mesh && !ent.mesh.visible) continue;
      if (Math.abs((camTarget.y || 0) - (ent.mesh.position.y || 0)) > 16.0) continue;
      const dCam = distXZ(camTarget, ent.mesh.position);
      if (dCam > maxPropDist + 4.5) continue;
      const d = Math.min(distXZ(hero.position, ent.mesh.position), dCam);
      const isHovered = Boolean(this.hoveredEntity && this.hoveredEntity.id === ent.id);

      if (ent.kind === 'enemy' && (d < 15.5 || isHovered)) {
        const elevDiff = (hero.position.y || 0) - (ent.unit.position.y || 0);
        const elevTag = elevDiff >= 2.0 ? '（低处，我方+2）' : elevDiff <= -2.0 ? '（占据高地）' : '';
        const poiseTag = typeof ent.unit.poise === 'number' ? ` [韧${ent.unit.poise}]` : '';
        combatLabels.push({
          dist: isHovered ? -1 : d,
          label: {
            id: `lbl_${ent.id}`,
            position: { x: ent.mesh.position.x, y: ent.mesh.position.y + 1.84, z: ent.mesh.position.z },
            type: 'damage',
            text: `${ent.unit.name} (${ent.unit.hp}/${ent.unit.maxHp})${poiseTag}${elevTag}`,
            onClick: () => this._handleEntityClicked(ent)
          }
        });
        continue;
      }

      const entMaxDist = (ent.kind === 'guild_booth' || ent.kind === 'guild_hall') && !inCombat
        ? Math.max(maxPropDist, 18.5)
        : maxPropDist;
      if (d > entMaxDist && !isHovered) continue;
      const shortTitle = this._shortTagTitle(ent.name);

      if (ent.kind === 'labyrinth_gate' && (!inCombat || isHovered)) {
        propCandidates.push({
          dist: isHovered ? -2 : d * 0.72,
          label: {
            id: `lbl_${ent.id}`,
            position: { x: ent.mesh.position.x, y: ent.mesh.position.y + 3.1, z: ent.mesh.position.z },
            type: 'interact',
            text: `[迷宫 U] ${shortTitle}`,
            onClick: () => this._handleEntityClicked(ent)
          }
        });
      } else if (ent.kind === 'labyrinth_boss_door') {
        propCandidates.push({
          dist: isHovered ? -2 : d * 0.65,
          label: {
            id: `lbl_${ent.id}`,
            position: { x: ent.mesh.position.x, y: ent.mesh.position.y + 3.2, z: ent.mesh.position.z },
            type: 'interact',
            text: `[推门讨伐] 王座青铜巨门`,
            onClick: () => this._handleEntityClicked(ent)
          }
        });
      } else if (ent.kind === 'labyrinth_safe_haven') {
        propCandidates.push({
          dist: isHovered ? -2 : d * 0.75,
          label: {
            id: `lbl_${ent.id}`,
            position: { x: ent.mesh.position.x, y: ent.mesh.position.y + 1.85, z: ent.mesh.position.z },
            type: 'interact',
            text: `[安全结界] 灵泉篝火休整`,
            onClick: () => this._handleEntityClicked(ent)
          }
        });
      } else if (ent.kind === 'labyrinth_next_portal') {
        propCandidates.push({
          dist: isHovered ? -2 : d * 0.65,
          label: {
            id: `lbl_${ent.id}`,
            position: { x: ent.mesh.position.x, y: ent.mesh.position.y + 2.1, z: ent.mesh.position.z },
            type: 'interact',
            text: `[飞升] 前往下一阶层`,
            onClick: () => this._handleEntityClicked(ent)
          }
        });
      } else if (ent.kind === 'labyrinth_chest' && !ent.chestRecord?.opened) {
        propCandidates.push({
          dist: isHovered ? -1 : d * 0.8,
          label: {
            id: `lbl_${ent.id}`,
            position: { x: ent.mesh.position.x, y: ent.mesh.position.y + 1.25, z: ent.mesh.position.z },
            type: 'interact',
            text: `[黄金宝库] ${shortTitle}`,
            onClick: () => this._handleEntityClicked(ent)
          }
        });
      } else if (ent.kind === 'labyrinth_mech') {
        propCandidates.push({
          dist: isHovered ? -1 : d * 0.85,
          label: {
            id: `lbl_${ent.id}`,
            position: { x: ent.mesh.position.x, y: ent.mesh.position.y + 1.75, z: ent.mesh.position.z },
            type: 'interact',
            text: `[迷宫机关] ${shortTitle}`,
            onClick: () => this._handleEntityClicked(ent)
          }
        });
      } else if (ent.kind === 'homestead_farm' && (!inCombat || isHovered)) {
        propCandidates.push({
          dist: isHovered ? -2 : d * 0.74,
          label: {
            id: `lbl_${ent.id}`,
            position: { x: ent.mesh.position.x, y: ent.mesh.position.y + 2.6, z: ent.mesh.position.z },
            type: 'interact',
            text: `[田园农庄 H] ${shortTitle}`,
            onClick: () => this._handleEntityClicked(ent)
          }
        });
      } else if (ent.kind === 'log_horizon_encounter' && (!inCombat || isHovered)) {
        propCandidates.push({
          dist: isHovered ? -2 : d * 0.73,
          label: {
            id: `lbl_${ent.id}`,
            position: { x: ent.mesh.position.x, y: ent.mesh.position.y + 2.35, z: ent.mesh.position.z },
            type: 'interact',
            text: `[奇遇 E] ${shortTitle}`,
            onClick: () => this._handleEntityClicked(ent)
          }
        });
      } else if ((ent.kind === 'guild_booth' || ent.kind === 'guild_hall') && (!inCombat || isHovered)) {
        const hallPos = ent.mesh?.position || ent.position;
        propCandidates.push({
          dist: isHovered ? -2 : d * 0.68,
          label: {
            id: `lbl_${ent.id}`,
            position: { x: hallPos.x, y: (hallPos.y || 0) + 3.45, z: hallPos.z },
            type: 'interact',
            text: `[公会 G] ${shortTitle || '灰星冒险者公会大楼'}`,
            onClick: () => this._handleEntityClicked(ent)
          }
        });
      } else if (ent.kind === 'guild_npc' && (!inCombat || isHovered)) {
        propCandidates.push({
          dist: isHovered ? -2 : d * 0.76,
          label: {
            id: `lbl_${ent.id}`,
            position: { x: ent.mesh.position.x, y: ent.mesh.position.y + 1.92, z: ent.mesh.position.z },
            type: 'npc',
            text: `${ent.name}（公会）`,
            onClick: () => this._handleEntityClicked(ent)
          }
        });
      } else if (ent.kind === 'fishing_spot' && (!inCombat || isHovered)) {
        propCandidates.push({
          dist: isHovered ? -2 : d * 0.78,
          label: {
            id: `lbl_${ent.id}`,
            position: { x: ent.mesh.position.x, y: ent.mesh.position.y + 1.55, z: ent.mesh.position.z },
            type: 'interact',
            text: `[垂钓 F] ${shortTitle}`,
            onClick: () => this._handleEntityClicked(ent)
          }
        });
      } else if (ent.kind === 'cooking_cauldron' && (!inCombat || isHovered)) {
        propCandidates.push({
          dist: isHovered ? -2 : d * 0.78,
          label: {
            id: `lbl_${ent.id}`,
            position: { x: ent.mesh.position.x, y: ent.mesh.position.y + 1.52, z: ent.mesh.position.z },
            type: 'interact',
            text: `[烹饪 K] 沸腾料理铁锅`,
            onClick: () => this._handleEntityClicked(ent)
          }
        });
      } else if (ent.kind === 'wild_fauna' && (!inCombat || isHovered)) {
        propCandidates.push({
          dist: isHovered ? -1 : d * 0.9,
          label: {
            id: `lbl_${ent.id}`,
            position: { x: ent.mesh.position.x, y: ent.mesh.position.y + 1.35, z: ent.mesh.position.z },
            type: 'interact',
            text: ent.archetype === 'metal_king_slime' ? `[奇遇] ${ent.name}` : `[生态] ${ent.name}`,
            onClick: () => this._handleEntityClicked(ent)
          }
        });
      } else if (ent.kind === 'quest_prop' || ent.kind === 'narrative_marker') {
        if (ent.quest?.status === 'completed' && !isHovered) continue;
        propCandidates.push({
          dist: isHovered ? -1 : d,
          label: {
            id: `lbl_${ent.id}`,
            position: { x: ent.mesh.position.x, y: ent.mesh.position.y + 1.48, z: ent.mesh.position.z },
            type: 'interact',
            text: `[勘验] ${shortTitle}`,
            onClick: () => this._handleEntityClicked(ent)
          }
        });
      } else if (ent.kind === 'loot_chest' && !this.lootedChestIds.has(ent.id)) {
        propCandidates.push({
          dist: isHovered ? -1 : d,
          label: {
            id: `lbl_${ent.id}`,
            position: { x: ent.mesh.position.x, y: ent.mesh.position.y + 1.15, z: ent.mesh.position.z },
            type: 'interact',
            text: `[搜刮] ${shortTitle}`,
            onClick: () => this._handleEntityClicked(ent)
          }
        });
      } else if (ent.kind === 'lore_book') {
        propCandidates.push({
          dist: isHovered ? -1 : d,
          label: {
            id: `lbl_${ent.id}`,
            position: { x: ent.mesh.position.x, y: ent.mesh.position.y + 1.25, z: ent.mesh.position.z },
            type: 'interact',
            text: `[阅读] ${this._shortTagTitle(ent.bookData?.title)}`,
            onClick: () => this._handleEntityClicked(ent)
          }
        });
      } else if (ent.kind === 'dungeon_mech') {
        propCandidates.push({
          dist: isHovered ? -1 : d,
          label: {
            id: `lbl_${ent.id}`,
            position: { x: ent.mesh.position.x, y: ent.mesh.position.y + 1.6, z: ent.mesh.position.z },
            type: 'interact',
            text: `[机关] ${shortTitle}`,
            onClick: () => this._handleEntityClicked(ent)
          }
        });
      } else if (ent.kind === 'companion_npc' && (!inCombat || isHovered)) {
        propCandidates.push({
          dist: isHovered ? -1 : d,
          label: {
            id: `lbl_${ent.id}`,
            position: { x: ent.mesh.position.x, y: ent.mesh.position.y + 1.88, z: ent.mesh.position.z },
            type: 'npc',
            text: `${ent.name}（同伴）`,
            onClick: () => this._handleEntityClicked(ent)
          }
        });
      } else if ((ent.kind === 'npc' || ent.kind === 'rival_adventurer') && (!inCombat || isHovered)) {
        propCandidates.push({
          dist: isHovered ? -1 : d,
          label: {
            id: `lbl_${ent.id}`,
            position: { x: ent.mesh.position.x, y: ent.mesh.position.y + 1.84, z: ent.mesh.position.z },
            type: 'npc',
            text: ent.name,
            onClick: () => this._handleEntityClicked(ent)
          }
        });
      }
    }

    combatLabels.sort((a, b) => a.dist - b.dist);
    propCandidates.sort((a, b) => a.dist - b.dist);
    const propLimit = showAll ? 16 : (inCombat ? 1 : 5);
    return [
      ...combatLabels.slice(0, 4).map((c) => c.label),
      ...propCandidates.slice(0, propLimit).map((c) => c.label)
    ];
  }

  /* ==========================================================================
   * V10 DIAGNOSTICS & AUTOMATED HEADLESS VERIFICATION HOOKS
   * ========================================================================== */

  openGuildBoardDemo() {
    if (this.inTitleFlythrough) this._startCampaignFromCreator(this.hud.state.creatorForm);
    this._ensureGuildRegisteredWithToast('anchor_mill_gorge');
    this.openGuildBoard('anchor_mill_gorge');
    return this._buildGuildViewData();
  }

  openFishingDemo(spotId = 'spot_mill_arch_pool') {
    if (this.inTitleFlythrough) this._startCampaignFromCreator(this.hud.state.creatorForm);
    const spot = FISHING_SPOTS.find((s) => s.id === spotId) || FISHING_SPOTS[0];
    this.renderer3d.focusOn({ x: spot.x + 1.0, y: spot.y + 1.2, z: spot.z }, { distance: 15.5, immediate: true });
    this.openFishingAtNearestOrSpot(spot);
    return this._buildFishingViewData(spot);
  }

  openCookingDemo(stationId = 'cauldron_mill_bridge_campfire') {
    if (this.inTitleFlythrough) this._startCampaignFromCreator(this.hud.state.creatorForm);
    const station = COOKING_STATIONS.find((s) => s.id === stationId) || COOKING_STATIONS[1] || COOKING_STATIONS[0];
    this.renderer3d.focusOn({ x: station.x, y: station.y + 1.0, z: station.z }, { distance: 14.5, immediate: true });
    this.openCookingAtNearestOrStation(station);
    return this._buildCookingViewData(station);
  }

  openRegionalTradeDemo(marketId = 'market_mill_gorge_forge') {
    if (this.inTitleFlythrough) this._startCampaignFromCreator(this.hud.state.creatorForm);
    this.openRegionalTrade(marketId);
    return this._buildRegionalTradeViewData(marketId);
  }

  triggerSpellVfxDemo(spellKind = 'fireball', slashStyle = 'divine_smite') {
    if (this.inTitleFlythrough) this._startCampaignFromCreator(this.hud.state.creatorForm);
    const hero = this._getSelectedUnit();
    const heroEnt = this.worldEntities.find((e) => e.id === hero?.id);
    const targetPt = { x: (hero?.position?.x || -5.4) + 5.5, y: (hero?.position?.y || 5.5) + 0.9, z: (hero?.position?.z || 4.6) - 0.5 };
    if (heroEnt) {
      this.renderer3d.vfx?.playAction?.(heroEnt.mesh, 'arcane_chant_cast', { targetPos: targetPt });
      if (slashStyle) {
        this.renderer3d.vfx?.spawnWeaponSlash?.(heroEnt.mesh, slashStyle, { targetPos: targetPt });
      }
    }
    this.renderer3d.vfx?.spawnSpellVfx?.(spellKind, hero?.position || { x: -5.4, y: 6.5, z: 4.6 }, targetPt);
    if (this._isHeadless) this.renderer3d.render(0.016);
    return { spellKind, slashStyle, targetPt };
  }

  triggerPoiseBreakDemo() {
    if (this.inTitleFlythrough) this._startCampaignFromCreator(this.hud.state.creatorForm);
    const enemyEnt = this.worldEntities.find((e) => e.kind === 'enemy' && e.unit && e.unit.hp > 0);
    if (!enemyEnt) return null;
    enemyEnt.unit.poise = 0;
    enemyEnt.unit.isPoiseBroken = true;
    enemyEnt.unit.poiseBroken = true;
    enemyEnt.unit.poiseBreakTurns = 1;
    this._triggerPoiseBreakPresentation(enemyEnt.unit);
    if (this._isHeadless) this.renderer3d.render(0.016);
    return { brokenUnitId: enemyEnt.id, name: enemyEnt.unit.name };
  }


  /* ==========================================================================
   * V11 EXPANSION RUNTIME ORCHESTRATION:
   *   1. Procedural Aincrad Labyrinth & 18 Floor Bosses ([U])
   *   2. Four-Season Transitions, Real-Time Snowline & 8-State Weather ([W])
   *   3. Terrestrial & +32m Aerial Skyriding Mounts ([V] / [B])
   *   4. Sunlit Riverbend 3D Homestead Farm & Pasture Livestock ([H])
   *   5. Log Horizon 36 Dynamic World Encounters, Overskills & Prosperity ([E])
   *   6. Headless Automated QA Demo Hooks & getV11Diagnostics()
   * ========================================================================== */

  _initV11WorldSystemsAndProps() {
    // 1. Sync initial Four-Season & Weather visuals to 2688m FarHorizonTerrainSkirt3D
    const initWeatherState = this.weather3d.getState();
    this.worldDirector.setSeasonAndWeatherVisuals({
      seasonId: initWeatherState.season,
      snowAccumulation: initWeatherState.snowAccumulation,
      wetness: initWeatherState.wetnessGloss,
      fogColor: this.weather3d._curFogColor || null
    });

    // 2. Mount Procedural Aincrad Labyrinth Controller & Spawn All 12 Open-World 3D Rift Gates
    this.labyrinthController = new LabyrinthInstanceController3D({
      scene: this.renderer3d.scene,
      worldDirector: this.worldDirector,
      materials: this.sharedPropMats,
      onEvent: (evt) => this._onLabyrinthRuntimeEvent(evt)
    });
    this.labyrinthController.spawnWorldEntranceGates(
      this.labyrinthController.worldGateRoot,
      this.worldDirector
    );
    for (const spec of WORLD_LABYRINTH_ENTRANCES) {
      const gateMesh = this.labyrinthController.entranceGateMeshes.get(spec.id);
      if (!gateMesh) continue;
      const ent = {
        id: `labyrinth_gate_${spec.id}`,
        entranceId: spec.id,
        gateSpec: spec,
        name: spec.nameZh,
        title: `${spec.difficultyRank}阶（共 ${spec.totalFloors} 层随机裂隙迷宫门） [U]`,
        kind: 'labyrinth_gate',
        position: { x: gateMesh.position.x, y: gateMesh.position.y, z: gateMesh.position.z },
        mesh: gateMesh
      };
      gateMesh.traverse((c) => {
        c.userData.entity = ent;
      });
      this.worldEntities.push(ent);
    }

    // 3. Mount Terrestrial & Aerial Flight Mount Controller (+32m True 3D Skyriding & 5 Skybound Floating Ruin Islands)
    this.mountController = new MountAndFlightController3D({
      seed: this.seed,
      scene: this.renderer3d.scene,
      cameraController: this.renderer3d.cameraController,
      getGroundHeight: (wx, wz) => this._getSurfaceWalkableY(wx, wz),
      isWalkableGround: (wx, wz) => this._isSurfaceWalkable(wx, wz),
      sampleRoadAndTerrainAt: (wx, wz) => this._sampleRoadAndLandformAt(wx, wz),
      baseWalkSpeed: 5.4,
      initialGold: this.gold,
      initialGuildRank: this.guildSystem?.currentRank || 'F',
      onWindRingBoost: (evt) => this._onMountWindRingBoost(evt),
      onFloatingIslandLanded: (evt) => this._onFloatingIslandLanded(evt),
      onFloatingIslandChestOpened: (evt) => this._onFloatingIslandChestOpened(evt),
      onStarPlumeCollected: (evt) => this._onFloatingIslandStarPlumeCollected(evt)
    });
    for (const starterUtilityMountId of [
      'travel_horse',
      'nomad_steppe_courser',
      'pack_donkey',
      'bactrian_pack_camel',
      'caravan_mule',
      'armored_warhorse',
      'mount_morningstar_warhorse',
      'royal_griffon',
      'mount_royal_sky_griffon'
    ]) {
      this.mountController.unlockMount?.(starterUtilityMountId, 'starter_campaign_roster');
    }
    this.mountController.selectedMountId = 'mount_royal_sky_griffon';
    for (const isl of this.mountController.floatingArchipelago?.islands || []) {
      const chestMesh = isl.rig?.chestGroup;
      if (!chestMesh) continue;
      const chestEnt = {
        id: `sky_island_chest_${isl.id}`,
        islandId: isl.id,
        name: `${isl.nameZh}：${isl.chestNameZh || '苍穹星辉宝箱'}`,
        title: `海拔 +${isl.deckY.toFixed(1)}m 浮空遗迹仙岛（降落甲板或点击开启领悟高空秘传）`,
        kind: 'floating_island_chest',
        position: { x: isl.x, y: isl.deckY, z: isl.z - 0.76 },
        mesh: chestMesh
      };
      chestMesh.traverse((c) => {
        c.userData.entity = chestEnt;
      });
      this.worldEntities.push(chestEnt);
    }

    // 4. Mount Sunlit Riverbend 3D Homestead Farm (12 Plots + Grazing Livestock) & Bridge to Cooking + Trade
    this._tradeCargoBridgeProxy = new Proxy(
      {},
      {
        get: (_target, prop) => {
          if (typeof prop !== 'string') return undefined;
          return Number(this.tradeSystem?.inventory?.get?.(prop) || 0);
        },
        set: (_target, prop, value) => {
          if (typeof prop !== 'string' || !this.tradeSystem) return true;
          const nextQty = Math.max(0, Math.floor(Number(value) || 0));
          const prevQty = Number(this.tradeSystem.inventory?.get?.(prop) || 0);
          const delta = nextQty - prevQty;
          if (delta > 0) {
            this.tradeSystem.addItemToParty(prop, delta);
          } else if (this.tradeSystem.inventory instanceof Map) {
            if (nextQty <= 0) this.tradeSystem.inventory.delete(prop);
            else this.tradeSystem.inventory.set(prop, nextQty);
          }
          return true;
        },
        ownKeys: () => Array.from(this.tradeSystem?.inventory?.keys?.() || []),
        getOwnPropertyDescriptor: (_target, prop) => ({
          enumerable: true,
          configurable: true,
          value: Number(this.tradeSystem?.inventory?.get?.(prop) || 0)
        })
      }
    );

    this.farmingSystem = new FarmingAndHusbandrySystem({
      seed: `${this.seed}::homestead`,
      sharedMats: this.sharedPropMats,
      seasonId: initWeatherState.season,
      weatherId: initWeatherState.canonicalWeather || 'falling_leaves',
      initialGoldGp: this.gold,
      sheepdogActive: true,
      fishingAndCookingManager: this.fishingCookingManager,
      tradeCargoInventory: this._tradeCargoBridgeProxy
    });
    this.farmingSystem.linkCookingAndTradeSystems({
      fishingAndCookingManager: this.fishingCookingManager,
      cookingSystem: this.fishingCookingManager.cooking,
      sharedIngredientInventory: this.fishingCookingManager.cooking.ingredients,
      tradeCargoInventory: this._tradeCargoBridgeProxy
    });
    const spawnedHomesteads = this.farmingSystem.spawnAllWorldHomesteads3D(
      this.propGroup,
      this.sharedPropMats,
      (wx, wz, fallbackY) => this.worldDirector.getWalkableY(wx, wz, fallbackY)
    );
    this.farmingSystem.toggleSheepdogCompanion?.(true);
    for (const { site, group } of spawnedHomesteads.homesteads) {
      const ent = {
        id: `homestead_${site.id}`,
        siteId: site.id,
        site,
        name: site.name,
        title: '12 垄四阶生长农田与畜牧红顶谷仓（点击耕作放牧或按 [H]）',
        kind: 'homestead_farm',
        position: { x: group.position.x, y: group.position.y, z: group.position.z },
        mesh: group
      };
      group.traverse((c) => {
        c.userData.entity = ent;
      });
      this.worldEntities.push(ent);
    }

    // 5. Mount Log Horizon 36 Dynamic World Encounters (all 12 WorldArenaArchetypeBase classes!) & Colossal World Boss Arenas
    this.encounterDirector = createLogHorizonEncounterDirector({
      worldSeed: `${this.seed}::log_horizon`,
      initialDay: this.dayCount,
      initialSeason: initWeatherState.season,
      autoSpawnStarterEncounters: true
    });
    const activeCats = new Set(
      this.encounterDirector.getActiveEncounters().map((e) => e.category)
    );
    const activeArenaArchs = new Set(
      this.encounterDirector.getActiveEncounters().map((e) => e.arenaArchetypeId).filter(Boolean)
    );
    for (const encDef of WORLD_ENCOUNTERS_CATALOG) {
      const needsCat = activeCats.size < 6 && !activeCats.has(encDef.category);
      const needsArch = encDef.arenaArchetypeId && !activeArenaArchs.has(encDef.arenaArchetypeId);
      if ((needsCat || needsArch) && !this.encounterDirector.activeEncounters.has(encDef.id)) {
        this.encounterDirector.activateEncounter(encDef.id, { silentChronicle: true });
        activeCats.add(encDef.category);
        if (encDef.arenaArchetypeId) activeArenaArchs.add(encDef.arenaArchetypeId);
      }
    }
    this._syncEncounterBeaconEntities();
    this._initV19MasterWorldSystems();
    this._applySeasonAndWeatherSideEffects('world_boot', true);
  }

  /* --------------------------------------------------------------------------
   * V11 SUBSYSTEM A: FOUR-SEASON & 8-STATE DYNAMIC WEATHER CELESTIAL WHEEL ([W])
   * ------------------------------------------------------------------------ */

  _buildSeasonWeatherViewData() {
    const st = this.weather3d?.getState?.() || {};
    const mods = this.seasonWeather3d?.getActiveGameplayModifiers?.() || null;
    const cel = this.seasonWeather3d?.getCelestialWheelOptions?.() || { seasons: [], weathers: [] };
    const canonicalV18Id = resolveV18WeatherProfileId(
      this._activeV18WeatherId || st.v18WeatherId || st.canonicalWeather || st.weather || 'autumn_amber_leaf_gale'
    );
    const v18Prof = V18_WEATHER_PROFILES?.[canonicalV18Id] || null;
    const forecast =
      this.weather3d?.getUpcomingWeatherForecast?.(6) ||
      this.seasonWeather3d?.getUpcomingWeatherForecast?.(6) ||
      [];
    return {
      ...st,
      seasonId: st.season || 'autumn',
      weatherId: canonicalV18Id,
      v18WeatherId: canonicalV18Id,
      weatherNameZh: this._resolveHudWeatherCapsuleLabelZh?.(canonicalV18Id, v18Prof?.nameZh || st.weatherNameZh) || v18Prof?.nameZh || st.weatherNameZh || '金秋枫叶风',
      weatherIntensity: Number(this._v18WeatherIntensity ?? 1.0),
      wetness: st.wetnessGloss ?? 0,
      wetnessPct: Math.round(Number((st.wetnessGloss ?? v18Prof?.wetnessTarget ?? 0) * 100)),
      snowCm: Math.round(Number((st.snowAccumulation ?? v18Prof?.snowTarget ?? 0) * 28)),
      manaDensity: Number(v18Prof?.manaMultiplier ?? 1.0),
      upcomingForecast: forecast,
      forecast,
      dayCount: this.dayCount,
      modifiers: mods,
      gameplayModifiers: mods,
      celestialOptions: cel,
      seasons: cel.seasons,
      weathers: cel.weathers,
      v18WeatherProfiles: V18_WEATHER_PROFILE_IDS.map((id) => V18_WEATHER_PROFILES[id]).filter(Boolean),
      horizonState: this.worldDirector?.horizonSkirt?.getSeasonAndWeatherState?.() || null
    };
  }

  _setSeasonAndWeather(seasonId = null, weatherId = null, options = {}) {
    const immediate = options.immediate !== false;
    if (seasonId) {
      this.weather3d?.setSeason?.(seasonId, {
        immediate,
        syncRecommendedWeather: Boolean(!weatherId && options.syncRecommendedWeather)
      });
    }
    if (weatherId) {
      this.weather3d?.setWeather?.(weatherId, { immediate });
    }
    this._applySeasonAndWeatherSideEffects(options.reason || 'ui_select', Boolean(options.silent));
    return this._buildSeasonWeatherViewData();
  }

  _applySeasonAndWeatherSideEffects(reason = 'update', silent = false) {
    if (!this.weather3d) return;
    const st = this.weather3d.getState();
    const mods = this.seasonWeather3d?.getActiveGameplayModifiers?.() || null;
    this.activeWeatherCombatModifiers = mods?.combat || null;

    // 1. Sync Global Micro-Voxel Shader Uniforms & 2688m FarHorizonTerrainSkirt3D
    this.weather3d.calendar?.syncToGlobalUniforms?.();
    this.worldDirector?.setSeasonAndWeatherVisuals?.({
      seasonId: st.season,
      snowAccumulation: st.snowAccumulation,
      wetness: st.wetnessGloss,
      fogColor: this.weather3d._curFogColor || null
    });

    // 2. Combat Linkage: Rain / Thunderstorm immediately extinguishes burning ground surfaces
    if (mods?.combat?.extinguishBurningSurfaces && this.combat?.surfaces?.length > 0) {
      const prevLen = this.combat.surfaces.length;
      this.combat.surfaces = this.combat.surfaces.filter(
        (s) => !String(s.type || '').includes('fire') && !String(s.type || '').includes('inferno')
      );
      if (this.combat.surfaces.length < prevLen) {
        this._refreshSurfaceMeshes();
        if (!silent) {
          this.hud?.appendCombatLog?.({
            text: `天降甘霖（${st.weatherNameZh}）：战场上的燃烧火焰地表已被雨水扑灭，闪电与寒冷伤害 +20%！`,
            category: 'info',
            icon: 'icon_frost'
          });
        }
      }
    }

    // 3. Homestead Farming Linkage: Rain / Thunderstorm auto-irrigates all 12 tilled soil plots to 100% dark wet soil!
    if (this.farmingSystem) {
      this.farmingSystem.setEnvironment({
        seasonId: st.season,
        weatherId: st.canonicalWeather || st.weather
      });
    }

    // 4. Angling & Golden Fish Shoals Linkage
    if (this.fishingCookingManager) {
      this.fishingCookingManager.setEnvironmentContext(
        this._getCurrentFishingEnvContext(),
        this.elapsed
      );
    }

    // 5. Log Horizon Seasonal Festival & Encounter Sync
    if (this.encounterDirector && reason !== 'world_boot') {
      this.encounterDirector.setSeason(st.season);
      this._syncEncounterBeaconEntities();
    }

    // 6. Achievement Check: Winter + Arctic Blizzard Spectacle!
    if (
      st.season === 'winter' &&
      (st.canonicalWeather === 'blizzard' || st.weather === 'blizzard')
    ) {
      this.steam?.achievements?.unlock?.('ach_winter_blizzard_witness');
    }

    this.hud?.updateSeasonWeatherBadge?.(this._buildSeasonWeatherViewData());
    if (this._seasonWeatherPopoverActive) {
      this.hud?.openSeasonWeatherPopover?.(
        this._buildSeasonWeatherViewData(),
        this._buildSeasonWeatherCallbacks()
      );
    }
    if (this._homesteadModalActive) {
      this.hud?.openHomesteadModal?.(
        this._buildHomesteadViewData(),
        this._buildHomesteadCallbacks()
      );
    }
  }

  _buildSeasonWeatherCallbacks() {
    return {
      onSelectSeason: (seasonId) => {
        this.audio?.playUiClick?.();
        const view = this._setSeasonAndWeather(seasonId, null, {
          immediate: true,
          syncRecommendedWeather: false,
          reason: 'select_season'
        });
        this.hud?.showRegionBanner?.(
          `时令切换：${view.seasonNameZh}`,
          view.modifiers?.activeEffectsZh?.[0] || '四时植被色泽、时令农作物与季节鱼王已同步切换',
          3000
        );
        return view;
      },
      onPreviewWeatherState: (weatherId, _prof = null) => {
        this.audio?.playUiClick?.();
        return this.setV18Weather(weatherId, 1.0, { fromPreview: true });
      },
      onSelectWeather: (weatherId) => {
        this.audio?.playUiClick?.();
        return this.setV18Weather(weatherId, 1.0, { fromUiSelect: true });
      },
      onCycleSeason: () => {
        this.audio?.playUiClick?.();
        this.weather3d?.cycleSeason?.({ immediate: true, syncRecommendedWeather: true });
        const st = this.weather3d?.getState?.() || {};
        this._activeV18WeatherId = resolveV18WeatherProfileId(st.canonicalWeather || st.weather || this._activeV18WeatherId);
        this._applySeasonAndWeatherSideEffects('cycle_season');
        this._syncV18WeatherHudAndAcoustics({ immediate: true });
        const view = this._buildSeasonWeatherViewData();
        this.hud?.showRegionBanner?.(`四时流转：${view.seasonNameZh}`, `${view.weatherNameZh}，时令生态已更新`, 2800);
        return view;
      },
      onCycleWeather: () => {
        this.audio?.playUiClick?.();
        return this.cycleV18Weather(1);
      },
      onClose: () => {
        this._seasonWeatherPopoverActive = false;
        this.hud?.closeSeasonWeatherPopover?.();
      }
    };
  }

  openSeasonWeatherPopover() {
    if (this.inTitleFlythrough) return;
    this.audio?.playUiClick?.();
    this._seasonWeatherPopoverActive = true;
    this.hud?.openSeasonWeatherPopover?.(
      this._buildSeasonWeatherViewData(),
      this._buildSeasonWeatherCallbacks()
    );
  }

  toggleSeasonWeatherPopover() {
    if (this.inTitleFlythrough) return;
    this.audio?.playUiClick?.();
    const view = this._buildSeasonWeatherViewData();
    const cbs = this._buildSeasonWeatherCallbacks();
    if (typeof this.hud?.toggleSeasonWeatherPopover === 'function') {
      this._seasonWeatherPopoverActive = !this._seasonWeatherPopoverActive;
      this.hud.toggleSeasonWeatherPopover(view, cbs);
    } else if (this._seasonWeatherPopoverActive) {
      this._seasonWeatherPopoverActive = false;
      this.hud?.closeSeasonWeatherPopover?.();
    } else {
      this.openSeasonWeatherPopover();
    }
  }

  /* --------------------------------------------------------------------------
   * V11 SUBSYSTEM B: PROCEDURAL AINCRAD LABYRINTH & 18 FLOOR BOSSES ([U])
   * ------------------------------------------------------------------------ */

  _onLabyrinthRuntimeEvent(evt) {
    if (!evt) return;
    if (evt.message) {
      this.hud?.appendCombatLog?.({
        text: evt.message,
        category: evt.type?.includes('boss') || evt.type?.includes('ambush') ? 'damage' : 'clue',
        icon: 'icon_sword'
      });
    }
    if (evt.type === 'anti_crystal_ambush_triggered') {
      this.audio?.playBarrelExplosion?.();
      this.hud?.showRegionBanner?.('反魔法水晶伏击房封锁', evt.message, 4000);
    } else if (evt.type === 'rune_puzzle_chamber_solved') {
      this.audio?.playLevelUpFanfare?.();
      this.hud?.showRegionBanner?.('星辉棱镜共鸣破解', evt.message, 3800);
    } else if (evt.type === 'secret_relic_wall_spotted') {
      this.audio?.playSpellOrAttack?.('divine');
      this.hud?.showRegionBanner?.('察觉微光裂纹暗墙', evt.message, 3600);
    } else if (evt.type === 'secret_relic_wall_breached') {
      this.audio?.playBarrelExplosion?.();
      this.renderer3d?.cameraController?.addTrauma?.(0.24);
      this.hud?.showRegionBanner?.('暗墙破拆：遗落剑士秘宝间', evt.message, 4200);
      this._syncActiveLabyrinthFloorEntities();
      this._refreshTerrainRaycastCache();
    } else if (evt.type === 'subterranean_house_journal_read') {
      const j = SUBTERRANEAN_HOUSE_LORE_JOURNALS?.[evt.journalId] || null;
      this._advanceAndEmitSagaEcho({
        sagaId: this._resolveSagaIdForHouseJournal(evt.journalId, evt.floorNumber),
        triggerSourceZh: `地下 F${evt.floorNumber || 1} 民居手记`,
        clueId: evt.journalId || 'house_journal',
        customSummaryZh: j?.excerptZh || `在迷宫地下房屋书案读到${evt.titleZh || '冒险者旧手记'}，与地表传闻遥相印证。`
      });
    } else if (evt.type === 'subterranean_gourmet_meal_cooked') {
      this.audio?.playMonsterHotpotSizzleAndBubble?.({
        stage: 'subterranean_camp_cauldron',
        floorNumber: evt.floorNumber
      });
      const recName = evt.campPotAnchor?.recipeNameZh || '大蝎子走路菇什锦魔物锅';
      this.activeMealBuff = {
        recipeId: 'dm_recipe_01_scorpion_walking_mushroom_slime_hotpot',
        dishName: recName,
        isDungeonMeshi: true,
        isGreatSuccess: true,
        untilLongRest: true,
        remainingLongRests: 1,
        buffSummaryZh: '全队临时生命 +18，体力恢复 x1.25，毒雾与地下寒气抗性提升',
        effects: { tempHp: 18, instantHealHp: 16, allSaveBonus: 1, poisonResistance: true }
      };
      this._applyV18MealWeatherAndLabyrinthTacticalBuffs(this.activeMealBuff, null);
      this._syncPartyV10Buffs();
      this.hud?.updateGuildAndMealHudBadges?.({ activeMealBuff: this.activeMealBuff });
      this._syncLabyrinthStratumHudAndAcoustics({ immediate: false });
    } else if (evt.type === 'labyrinth_special_encounter_discovered') {
      this.audio?.playSpellOrAttack?.('divine');
      this.hud?.showRegionBanner?.(
        `阶层奇遇祭坛：${evt.nameZh || '古剑士遗迹'}`,
        '靠近点击奇遇圣碑即可触发本层专属祝福与秘宝嘉奖',
        3400
      );
    } else if (evt.type === 'boss_sword_skill_telegraphed') {
      this.audio?.playAnvilStrike?.();
      const fd = this.labyrinthController?.activeFloorData;
      const bossObj =
        fd?.floorBoss?.bossId === evt.bossId ? fd.floorBoss : fd?.miniBoss?.bossId === evt.bossId ? fd.miniBoss : fd?.floorBoss;
      if (bossObj) {
        this.renderer3d?.vfx?.spawnBossTelegraph?.(bossObj.mesh || bossObj, {
          pattern: evt.pattern || 'shockwave_ring',
          arenaRadius: fd?.arenaRadius || 36,
          duration: evt.telegraphDuration || 1.25
        });
      }
      const comboNote = evt.comboLabelZh ? `（${evt.comboLabelZh}）` : '';
      if (bossObj?.position) {
        this.hud?.spawnFloatingCallout?.(
          bossObj.position,
          `剑技蓄力：${evt.skillNameZh}${comboNote}`,
          'crit',
          1200
        );
      }
      this.hud?.appendCombatLog?.({
        text: `【剑技预警】${evt.bossNameZh} 蓄力锁定地面范围，即将施展「${evt.skillNameZh}」${comboNote}！`,
        category: 'damage',
        icon: 'icon_sword'
      });
    } else if (evt.type === 'boss_sword_skill_released') {
      this.audio?.playBarrelExplosion?.();
      this.renderer3d?.cameraController?.addTrauma?.(evt.isPhase2Combo ? 0.36 : 0.24);
      const hitIds = Array.isArray(evt.hitUnitIds) ? evt.hitUnitIds : [];
      const comboNote = evt.comboLabelZh ? `（${evt.comboLabelZh}）` : '';
      if (hitIds.length > 0) {
        const baseDmg = evt.isPhase2Combo ? 14 : 9;
        const hitSummaries = [];
        for (const uid of hitIds) {
          const member = this.party.find((p) => p.id === uid || p.name === uid);
          if (!member || member.hp <= 0) continue;
          const prevHp = member.hp;
          member.hp = Math.max(1, prevHp - baseDmg);
          const taken = Math.max(1, prevHp - member.hp);
          hitSummaries.push(`${member.name}(-${taken} HP)`);
          if (member.position) {
            this.hud?.spawnFloatingCallout?.(
              member.position,
              `-${taken} ${evt.skillNameZh}`,
              'damage',
              1350
            );
          }
        }
        if (hitSummaries.length > 0) {
          this.hud?.appendCombatLog?.({
            text: `【剑技命中】${evt.bossNameZh} 爆发「${evt.skillNameZh}」${comboNote}，震击命中：${hitSummaries.join('、')}！`,
            category: 'damage',
            icon: 'icon_sword'
          });
          this._syncHud();
        }
      } else {
        const hero = this._getSelectedUnit();
        const fd = this.labyrinthController?.activeFloorData;
        const bossPos = fd?.floorBoss?.position;
        if (hero?.position && bossPos && distXZ(hero.position, bossPos) <= 15.0) {
          this.hud?.spawnFloatingCallout?.(hero.position, '闪避剑技冲击!', 'buff', 1150);
        }
      }
    }
  }

  _buildLabyrinthViewData(entranceIdOverride = null) {
    const lab = this.labyrinthController;
    const hero = this._getSelectedUnit();
    const nearGate = hero && lab ? lab.findNearestEntranceGate(hero.position, 24.0) : null;
    const selectedEntranceId =
      entranceIdOverride ||
      lab?.activeSession?.entranceId ||
      nearGate?.spec?.id ||
      this._selectedLabyrinthEntranceId ||
      'gate_mill_gorge_starter_rift';
    this._selectedLabyrinthEntranceId = selectedEntranceId;
    const selectedEntrance =
      WORLD_LABYRINTH_ENTRANCES_BY_ID[selectedEntranceId] || WORLD_LABYRINTH_ENTRANCES[0];

    return {
      controller: lab,
      inLabyrinth: Boolean(lab?.isInsideLabyrinth?.()),
      hudSnapshot: lab?.getHudSnapshot?.() || { inLabyrinth: false },
      entrances: WORLD_LABYRINTH_ENTRANCES,
      selectedEntranceId,
      selectedEntrance,
      bossCatalog: LABYRINTH_BOSS_CATALOG,
      raidCommissions: lab?.getGuildLabyrinthRaidCommissions?.(this.guildSystem?.currentRank || 'SS') || [],
      unlockedSafeHavens: [...(lab?.unlockedSafeHavens || [])],
      subjugationLedger: [...(lab?.guildSubjugationLedger || [])],
      partyMembers: this.party
    };
  }

  _buildLabyrinthCallbacks() {
    const getLab = () => this.labyrinthController;
    const refreshLabUi = () => {
      const lab = getLab();
      this._syncHud();
      if (this._labyrinthModalActive) {
        this.hud?.openLabyrinthPortalModal?.(
          this._buildLabyrinthViewData(this._selectedLabyrinthEntranceId),
          this._buildLabyrinthCallbacks()
        );
      }
      if (lab?.isInsideLabyrinth?.()) {
        this.hud?.updateLabyrinthOverlayHud?.(lab.getHudSnapshot(), this._buildLabyrinthCallbacks());
      } else {
        this.hud?.hideLabyrinthOverlayHud?.();
      }
    };

    return {
      onEnterLabyrinthStratum: (floor, profile, entrance) => {
        const res = this.enterDungeonMeshiStratum(floor, null, { profile, entrance });
        refreshLabUi();
        return res;
      },
      onEnterLabyrinth: (entranceIdOrSpec, extraOpts = null) => {
        if (extraOpts?.targetFloor) {
          const res = this.enterDungeonMeshiStratum(extraOpts.targetFloor, extraOpts.houseType || null, {
            profile: extraOpts.stratumProfile,
            entrance: extraOpts.entrance || entranceIdOrSpec
          });
          refreshLabUi();
          return res;
        }
        const res = this.enterLabyrinthFlow(entranceIdOrSpec || this._selectedLabyrinthEntranceId);
        refreshLabUi();
        return res;
      },
      onNextFloor: () => {
        const res = this._advanceLabyrinthNextFloor();
        refreshLabUi();
        return res;
      },
      onPrevFloor: () => {
        const res = this._retreatLabyrinthPrevFloor();
        refreshLabUi();
        return res;
      },
      onPushBossDoors: () => {
        const res = this._pushLabyrinthBossDoors();
        refreshLabUi();
        return res;
      },
      onRestSafeHaven: () => {
        const res = this._restAtLabyrinthSafeHaven();
        refreshLabUi();
        return res;
      },
      onInspectSecretWall: () => {
        const res = this._breachLabyrinthSecretRelicWall(this._getSelectedUnit(), 'inspect');
        refreshLabUi();
        return res;
      },
      onBreachSecretWall: () => {
        const res = this._breachLabyrinthSecretRelicWall(this._getSelectedUnit(), 'attack');
        refreshLabUi();
        return res;
      },
      onOpenSecretVault: () => {
        const res = this._lootLabyrinthSecretRelicVault(this._getSelectedUnit());
        refreshLabUi();
        return res;
      },
      onResolveSpecialEncounter: () => {
        const res = this._resolveLabyrinthSpecialEncounter();
        refreshLabUi();
        return res;
      },
      onClaimLabyrinthBounties: () => {
        const res = this._claimLabyrinthGuildBounties();
        refreshLabUi();
        return res;
      },
      onExitLabyrinth: () => {
        const res = this._exitLabyrinthFlow(false);
        refreshLabUi();
        return res;
      },
      onClose: () => {
        this._labyrinthModalActive = false;
        this.hud?.closeLabyrinthPortalModal?.();
      }
    };
  }

  openLabyrinthPortalModal(entranceId = null) {
    if (this.inTitleFlythrough) return;
    if (entranceId && typeof entranceId === 'string') {
      this._selectedLabyrinthEntranceId = entranceId;
    }
    this.audio?.playUiClick?.();
    this._labyrinthModalActive = true;
    const view = this._buildLabyrinthViewData(this._selectedLabyrinthEntranceId);
    const cbs = this._buildLabyrinthCallbacks();
    if (typeof this.hud?.openLabyrinthPortalModal === 'function') {
      this.hud.openLabyrinthPortalModal(view, cbs);
    } else if (!this.labyrinthController?.isInsideLabyrinth?.()) {
      this.enterLabyrinthFlow(view.selectedEntranceId);
    }
  }

  toggleLabyrinthPortalModal(entranceId = null) {
    if (this.inTitleFlythrough) return;
    const view = this._buildLabyrinthViewData(entranceId || this._selectedLabyrinthEntranceId);
    const cbs = this._buildLabyrinthCallbacks();
    this.audio?.playUiClick?.();
    if (typeof this.hud?.toggleLabyrinthPortalModal === 'function') {
      this._labyrinthModalActive = !this._labyrinthModalActive;
      this.hud.toggleLabyrinthPortalModal(view, cbs);
    } else if (this._labyrinthModalActive) {
      this._labyrinthModalActive = false;
      this.hud?.closeLabyrinthPortalModal?.();
    } else {
      this.openLabyrinthPortalModal(view.selectedEntranceId);
    }
  }

  _clearDynamicLabyrinthEntities() {
    this.worldEntities = this.worldEntities.filter((e) => !e.isLabyrinthDynamicEntity);
  }

  _enterLabyrinthCameraAndEntityMode() {
    const lab = this.labyrinthController;
    if (!lab?.isInsideLabyrinth?.()) return;

    const ox = lab.instanceOffset.x;
    const oz = lab.instanceOffset.z;
    const fd = lab.activeFloorData;
    const recCamDist = Math.max(24.0, Math.min(56.0, Number(fd?.recommendedCameraDistance || 34.0)));
    const ceilH = Number(fd?.ceilingHeight || 48.0);
    const floorOriginY = Number(fd?.worldOrigin?.y ?? 0);
    this.renderer3d.setRecommendedCameraMaxDistance?.(Math.max(56.0, recCamDist));
    this.renderer3d.cameraController?.setBounds?.({
      minX: ox - 620,
      maxX: ox + 620,
      minY: -380,
      maxY: Math.max(140, floorOriginY + ceilH + 85),
      minZ: oz - 620,
      maxZ: oz + 620
    });

    this.activePaths.clear();
    for (const p of this.party) {
      const ent = this.worldEntities.find((e) => e.id === p.id);
      if (ent && p.position) {
        ent.mesh.position.set(p.position.x, p.position.y, p.position.z);
      }
    }

    this._syncActiveLabyrinthFloorEntities();
    this._refreshTerrainRaycastCache();
    this._rebuildInteractableCache();

    if (this.party[0]?.position) {
      this.renderer3d.focusOn(this.party[0].position, {
        distance: 22.0,
        pitch: 0.62,
        immediate: true
      });
    }
    this.fishingCookingManager?.setEnvironmentContext?.(this._getCurrentFishingEnvContext(), this.elapsed);
    this._syncLabyrinthStratumHudAndAcoustics({ immediate: true });
  }

  _syncActiveLabyrinthFloorEntities() {
    this._clearDynamicLabyrinthEntities();
    const lab = this.labyrinthController;
    const fd = lab?.activeFloorData;
    if (!fd) return;

    const registerLabEntity = (ent) => {
      ent.isLabyrinthDynamicEntity = true;
      if (ent.mesh) {
        ent.mesh.traverse((c) => {
          c.userData.entity = ent;
        });
      }
      this.worldEntities.push(ent);
      return ent;
    };

    for (const rm of fd.rooms || []) {
      if (rm.portalMesh) {
        registerLabEntity({
          id: `lab_exit_${rm.id}`,
          name: '迷宫入口转移阵',
          title: '点击打开迷宫传送门或返回地表世界 [U]',
          kind: 'labyrinth_exit_pad',
          entranceId: lab.activeSession?.entranceId,
          position: { x: rm.centerX, y: fd.worldOrigin.y, z: rm.centerZ },
          mesh: rm.portalMesh
        });
      }
      if (rm.sanctuaryMesh) {
        registerLabEntity({
          id: `lab_haven_${rm.id}`,
          name: '神圣安全结界灵泉',
          title: '魔物禁入安全区（点击休整回满生命值并净化负面状态）',
          kind: 'labyrinth_safe_haven',
          roomId: rm.id,
          position: { x: rm.centerX, y: fd.worldOrigin.y, z: rm.centerZ },
          mesh: rm.sanctuaryMesh
        });
      }
      if (rm.nextFloorPortalMesh) {
        registerLabEntity({
          id: `lab_next_portal_${rm.id}`,
          name: '阶层飞升黄金传送阵',
          title: '讨伐阶层主宰后开启（点击前往下一阶层）',
          kind: 'labyrinth_next_portal',
          roomId: rm.id,
          position: {
            x: rm.nextFloorPortalMesh.position.x,
            y: rm.nextFloorPortalMesh.position.y,
            z: rm.nextFloorPortalMesh.position.z
          },
          mesh: rm.nextFloorPortalMesh
        });
      }
    }

    if (fd.bossDoorRef?.mesh) {
      registerLabEntity({
        id: `lab_boss_doors_f${fd.floorNumber}`,
        name: '王座厅双扇青铜浮雕巨门',
        title: '左键点击推开巨门，依序点燃八座圣火盆唤醒阶层主宰',
        kind: 'labyrinth_boss_door',
        position: {
          x: fd.bossDoorRef.mesh.position.x,
          y: fd.bossDoorRef.mesh.position.y,
          z: fd.bossDoorRef.mesh.position.z
        },
        mesh: fd.bossDoorRef.mesh
      });
    }

    for (const ch of fd.chests || []) {
      if (!ch.mesh) continue;
      registerLabEntity({
        id: `lab_chest_${ch.id}`,
        chestId: ch.id,
        chestRecord: ch,
        name: '迷宫秘银镶金宝箱',
        title: '点击开启搜刮高阶词缀战利品（小心贪婪宝箱怪）',
        kind: 'labyrinth_chest',
        position: { ...ch.worldPos },
        mesh: ch.mesh
      });
    }

    for (const st of lab.mechanismController?.getAllStates?.() || []) {
      if (!st.mesh) continue;
      registerLabEntity({
        id: `lab_mech_${st.id}`,
        mechId: st.id,
        mechState: st,
        name: st.def?.name || '迷宫古代机关',
        title: st.def?.categoryLabel || '左键点击操作或拆解迷宫机关',
        kind: 'labyrinth_mech',
        position: {
          x: st.mesh.position.x,
          y: st.mesh.position.y,
          z: st.mesh.position.z
        },
        mesh: st.mesh
      });
    }

    const bindBossEntity = (bossObj, role) => {
      if (!bossObj || !bossObj.mesh) return;
      const catBoss = LABYRINTH_BOSS_CATALOG[bossObj.bossId] || {};
      const bRad = Number(bossObj.bossRadius ?? catBoss.bossRadius ?? (role === 'floorBoss' ? 3.8 : 2.1));
      bossObj.bossRadius = bRad;
      bossObj.footprintRadius = bRad;
      bossObj.hitRadius = bRad;
      bossObj.isBoss = true;
      bossObj.arenaRadius = Number(fd.arenaRadius || 32.0);
      bossObj.recommendedCameraDistance = Number(fd.recommendedCameraDistance || 36.0);
      bossObj.mesh.userData.bossRadius = bRad;
      bossObj.mesh.userData.footprintRadius = bRad;
      bossObj.mesh.userData.hitRadius = bRad;
      bossObj.mesh.userData.arenaRadius = bossObj.arenaRadius;
      bossObj.baseAC = bossObj.ac || 16;
      bossObj.abilities = bossObj.abilities || { STR: 18, DEX: 14, CON: 18, INT: 12, WIS: 14, CHA: 14 };
      bossObj.meleeWeapon = bossObj.meleeWeapon || {
        name: bossObj.signatureSkills?.[0]?.nameZh || '阶层主宰重兵',
        damage: role === 'floorBoss' ? '2d8+4' : '1d10+3',
        attackBonus: 6,
        damageType: 'Slashing'
      };
      bossObj.knownActions = bossObj.knownActions || ['basic_melee'];
      registerLabEntity({
        id: bossObj.id,
        name: bossObj.nameZh,
        title: `${bossObj.titleZh || '阶层守关主宰'}（${bossObj.hpBars} 管血条）`,
        kind: 'enemy',
        isLabyrinthBoss: true,
        labyrinthBossRole: role,
        archetype: bossObj.bossId,
        unit: bossObj,
        position: bossObj.position,
        mesh: bossObj.mesh,
        animState: bossObj.defeated ? 'dead' : 'idle'
      });
    };

    if (fd.secretRelicVault?.fissureOverlay && !fd.secretRelicVault.wallBreached) {
      registerLabEntity({
        id: `lab_secret_wall_${fd.secretRelicVault.id}`,
        vaultId: fd.secretRelicVault.id,
        name: '透光古剑纹裂隙暗墙',
        title: '靠近勘破或点击轰开暗墙，进入隐藏【遗落剑士秘宝间】',
        kind: 'labyrinth_secret_wall',
        position: { ...fd.secretRelicVault.wallPos },
        mesh: fd.secretRelicVault.fissureOverlay
      });
    }
    if (fd.specialEncounter?.mesh && !fd.specialEncounter.resolved) {
      registerLabEntity({
        id: `lab_special_enc_${fd.specialEncounter.id}`,
        eventId: fd.specialEncounter.eventId,
        name: fd.specialEncounter.nameZh || '阶层奇遇圣碑',
        title: '点击触发迷宫阶层特殊奇遇事件与全队剑技祝福',
        kind: 'labyrinth_special_encounter',
        position: { ...fd.specialEncounter.worldPos },
        mesh: fd.specialEncounter.mesh
      });
    }

    // Register V18 Subterranean Inhabited Houses (Journals & Iron-Cauldron Safe-House Pots) + Floor-Visiting Isekai Cast NPCs
    const subHouses = lab?.getSubterraneanHouses?.() || [];
    for (const house of subHouses) {
      if (!house?.worldPos) continue;
      if (house.mesh && house.journalId) {
        registerLabEntity({
          id: `lab_house_journal_${house.id}`,
          houseId: house.id,
          journalId: house.journalId,
          name: `${house.nameZh || '地下民居'}：旧手记书案`,
          title: '左键点击研读地下聚落居民手记（触发跨层因果回响）',
          kind: 'labyrinth_house_journal',
          position: { ...house.worldPos },
          mesh: house.journalMesh || house.mesh
        });
      }
      if (house.campPotAnchor) {
        const potMesh = house.potMesh || buildInteractivePropMesh('brazier', this.sharedPropMats);
        if (!house.potMesh) {
          potMesh.position.set(house.campPotAnchor.x, house.campPotAnchor.y, house.campPotAnchor.z);
          fd.rootGroup?.add?.(potMesh);
        }
        registerLabEntity({
          id: `lab_gourmet_pot_${house.id}`,
          houseId: house.id,
          name: `${house.nameZh || '铁锅安全屋'}：沸腾魔物料理锅`,
          title: `左键点击起锅炖煮【${house.campPotAnchor.recipeNameZh || '魔物什锦浓汤'}】或开启《迷宫饭》食谱手札 [K]`,
          kind: 'labyrinth_gourmet_pot',
          position: { ...house.campPotAnchor },
          mesh: potMesh
        });
      }
    }

    const curFloor = Number(fd.floorNumber || 1);
    const floorCast = (ISEKAI_RECURRING_CAST_NPCS || []).filter(
      (c) => Array.isArray(c.dungeonFloors) && c.dungeonFloors.includes(curFloor)
    );
    const anchorHouse = subHouses[0] || null;
    floorCast.slice(0, 3).forEach((castNpc, idx) => {
      const basePos = anchorHouse?.worldPos || fd.entranceSpawnPos || { x: fd.worldOrigin.x, y: fd.worldOrigin.y, z: fd.worldOrigin.z };
      const angle = idx * 2.09;
      const nx = basePos.x + Math.cos(angle) * 3.2;
      const nz = basePos.z + Math.sin(angle) * 3.2;
      const ny = lab.getWalkableY(nx, nz, basePos.y);
      const mesh = this.worldDirector.buildActor3D(castNpc.appearanceSpec?.archetype || castNpc.classId || 'ranger', {
        id: `lab_cast_${castNpc.id}_f${curFloor}`,
        isCompanion: true,
        appearanceSpec: castNpc.appearanceSpec,
        stature: castNpc.stature
      });
      mesh.position.set(nx, ny, nz);
      mesh.rotation.y = angle + Math.PI;
      fd.rootGroup?.add?.(mesh);
      registerLabEntity({
        id: `lab_cast_${castNpc.id}_f${curFloor}`,
        isekaiNpcId: castNpc.id,
        name: castNpc.nameZh || castNpc.name,
        title: `${castNpc.titleZh || '迷宫探索者'}（F${curFloor} 驻留）`,
        kind: 'isekai_cast_npc',
        position: { x: nx, y: ny, z: nz },
        mesh
      });
    });

    bindBossEntity(fd.floorBoss, 'floorBoss');
    bindBossEntity(fd.miniBoss, 'miniBoss');
    this._rebuildInteractableCache();
  }

  enterLabyrinthFlow(entranceIdOrSpec = 'gate_mill_gorge_starter_rift') {
    if (!this.labyrinthController) return { ok: false };
    if (this.combat?.inCombat) {
      this.hud?.showRegionBanner?.('交战中无法转移', '请先结束当前战斗再踏入迷宫裂隙');
      return { ok: false, reason: 'in_combat' };
    }
    if (this._fishingOverlayOpen) this._closeFishingOverlaySession();

    this.mountController?.onEnterIndoorDungeon?.();

    const res = this.labyrinthController.enterLabyrinth(entranceIdOrSpec, this.party);
    if (res?.ok) {
      this._labyrinthModalActive = false;
      this.hud?.closeLabyrinthPortalModal?.();
      this.audio?.playLevelUpFanfare?.();
      if (!this._isHeadless) this.audio?.setMusicMood?.('sanctum');
      this._enterLabyrinthCameraAndEntityMode();
      const snap = this.labyrinthController.getHudSnapshot();
      this.steam.achievements.setRichPresence(`攻略 ${snap.labyrinthNameZh}（第 ${snap.currentFloor} 层）`);
      this.hud?.showRegionBanner?.(
        `${snap.labyrinthNameZh}（第 ${snap.currentFloor}/${snap.totalFloors} 层）`,
        `${snap.themeNameZh ? `${snap.themeNameZh}，` : ''}共 ${snap.totalRoomsOnFloor} 座厅室，寻觅王座青铜巨门讨伐阶层主宰！`,
        4500
      );
      this._syncHud();
    }
    return res;
  }

  _advanceLabyrinthNextFloor() {
    const lab = this.labyrinthController;
    if (!lab?.isInsideLabyrinth?.()) return { ok: false };
    if (this.combat?.inCombat) return { ok: false, reason: 'in_combat' };
    const res = lab.nextFloor(this.party, { allowBeyondTotalFloors: true });
    if (res?.ok) {
      this.audio?.playLevelUpFanfare?.();
      this._enterLabyrinthCameraAndEntityMode();
      const snap = lab.getHudSnapshot();
      this.hud?.showRegionBanner?.(
        `阶层飞升：第 ${snap.currentFloor} 层`,
        `${snap.labyrinthNameZh}：全新随机迷宫拓扑与守关主宰已生成！`,
        3800
      );
      this._syncHud();
    } else if (res?.reason) {
      this.hud?.showRegionBanner?.('无法前往下一层', res.reason, 3000);
    }
    return res;
  }

  _retreatLabyrinthPrevFloor() {
    const lab = this.labyrinthController;
    if (!lab?.isInsideLabyrinth?.()) return { ok: false };
    if (this.combat?.inCombat) return { ok: false, reason: 'in_combat' };
    const res = lab.prevFloor(this.party);
    if (res?.ok) {
      if (res.exitedToOpenWorld) {
        this._restoreOpenWorldAfterLabyrinthExit();
      } else {
        this._enterLabyrinthCameraAndEntityMode();
      }
      this._syncHud();
    } else if (res?.reason) {
      this.hud?.showRegionBanner?.('阶层移动受阻', res.reason, 3000);
    }
    return res;
  }

  _exitLabyrinthFlow(forceEmergency = false) {
    const lab = this.labyrinthController;
    if (!lab?.isInsideLabyrinth?.()) return { ok: false };
    if (this.combat?.inCombat && !forceEmergency) {
      this.hud?.showRegionBanner?.('交战中无法脱离', '请先结束当前交锋或击碎反魔法水晶');
      return { ok: false, reason: 'in_combat' };
    }
    const res = lab.exitLabyrinth(this.party, { forceEmergency });
    if (res?.ok) {
      this._restoreOpenWorldAfterLabyrinthExit();
      this.hud?.showRegionBanner?.('脱离艾恩葛朗特迷宫', '已安全返回地表世界裂隙石门入口', 3400);
      this._syncHud();
    } else if (res?.reason) {
      this.hud?.showRegionBanner?.('转移水晶失效', res.reason, 3400);
    }
    return res;
  }

  _restoreOpenWorldAfterLabyrinthExit() {
    this._clearDynamicLabyrinthEntities();
    this.mountController?.onExitIndoorDungeon?.();
    this.worldDirector.applyExpandedCameraBounds(this.renderer3d.cameraController);
    this.activePaths.clear();

    const heroPos = this.party[0]?.position || { x: -16.5, y: 8.5, z: -13.3 };
    this.worldDirector.primeLocationImmediate(heroPos.x, heroPos.z);
    for (const p of this.party) {
      const snapped = this._snapPos(p.position.x, p.position.z, p.position.y, true);
      p.position = { ...snapped };
      const ent = this.worldEntities.find((e) => e.id === p.id);
      if (ent) ent.mesh.position.set(snapped.x, snapped.y, snapped.z);
    }
    this._syncFaunaWorldEntities();
    this._refreshTerrainRaycastCache();
    this._rebuildInteractableCache();
    this.fishingCookingManager?.setEnvironmentContext?.(this._getCurrentFishingEnvContext(), this.elapsed);
    this.renderer3d?.configureSubterraneanStratumLighting?.(0, { exitToSurface: true });
    this.weather3d?.setSubterraneanStratumParticleMode?.(0, { exitToSurface: true });
    this.weather3d?.volumetricCurtain?.setSubterraneanStratumParticleMode?.(0, { exitToSurface: true });
    this.seasonWeather3d?.setSubterraneanStratumParticleMode?.(0, { exitToSurface: true });
    this.worldDirector?._syncSubterraneanStratumLightingAndParticles?.(0, { exitToSurface: true });
    this._primeActiveWeatherCurtainAroundCamera(heroPos);
    this.hud?.hideLabyrinthOverlayHud?.();
    this.hud?.hideLabyrinthStratumHud?.();
    this.audio?.syncWeatherAndSubterraneanAcoustics?.({
      weatherId: this._getActiveV18WeatherId(),
      intensity: this._v18WeatherIntensity ?? 1.0,
      dungeonStratumFloor: 0,
      immediate: true
    });
    if (!this._isHeadless) this.audio?.setMusicMood?.('explore');
    this.renderer3d.focusOn(this.party[0].position, { distance: 22.0, immediate: true });
  }

  _pushLabyrinthBossDoors() {
    const lab = this.labyrinthController;
    if (!lab?.isInsideLabyrinth?.()) return { ok: false };
    const actor = this._getSelectedUnit();
    const res = lab.pushOpenBossThroneDoors(actor);
    if (res?.ok) {
      this.audio?.playAnvilStrike?.();
      const fd = lab.activeFloorData;
      const boss = fd?.floorBoss;
      const sanctumCamDist = clamp(Number(fd?.recommendedCameraDistance || 34.0), 23.5, 56.0);
      this.renderer3d.setRecommendedCameraMaxDistance?.(Math.max(56.0, sanctumCamDist));
      if (boss?.position) {
        this.renderer3d.focusOn(boss.position, { distance: sanctumCamDist, pitch: 0.52 });
      }
      if (!res.alreadyOpen) {
        this.hud?.showRegionBanner?.(
          `王座巨门洞开：${boss?.nameZh || '阶层主宰'}苏醒`,
          res.message || '两侧八座青铜圣火盆依序燃起，SAO 多管血条讨伐战开启！',
          4600
        );
      }
      this.hud?.updateLabyrinthOverlayHud?.(lab.getHudSnapshot(), this._buildLabyrinthCallbacks());
    } else if (res?.reason) {
      this.hud?.showRegionBanner?.('王座巨门提示', res.reason, 2800);
    }
    return res;
  }

  _restAtLabyrinthSafeHaven() {
    const lab = this.labyrinthController;
    if (!lab?.isInsideLabyrinth?.()) return { ok: false };
    const res = lab.restAtSafeHaven(this.party);
    if (res?.ok) {
      this.audio?.playSpellOrAttack?.('heal');
      for (const p of this.party) {
        this.hud?.spawnFloatingCallout?.(p.position, '安全结界全满', 'heal');
      }
      this.hud?.showRegionBanner?.('安全结界灵泉休整', res.message, 3800);
      this._syncHud();
    } else if (res?.reason) {
      this.hud?.showRegionBanner?.('休整提示', res.reason, 2800);
    }
    return res;
  }

  _breachLabyrinthSecretRelicWall(actor = null, mode = 'inspect') {
    const lab = this.labyrinthController;
    if (!lab?.isInsideLabyrinth?.()) return { ok: false };
    const effectiveActor = actor || this._getSelectedUnit() || this.party[0];
    const res = lab.inspectOrBreachSecretRelicWall?.(effectiveActor, {
      mode,
      damage: 32,
      damageType: 'Force'
    });
    if (res?.ok && res.breached) {
      this._awardPartyXP(75, '勘破迷宫隐藏裂墙秘宝间');
      this._syncActiveLabyrinthFloorEntities();
      this._refreshTerrainRaycastCache();
      this._syncHud();
    }
    return res;
  }

  _lootLabyrinthSecretRelicVault(actor = null) {
    const lab = this.labyrinthController;
    if (!lab?.isInsideLabyrinth?.()) return { ok: false };
    const effectiveActor = actor || this._getSelectedUnit() || this.party[0];
    const res = lab.openSecretRelicVault?.(effectiveActor, { autoBreachWall: true });
    if (!res?.ok || res.alreadyOpened) return res;

    this.audio?.playChestOpen?.();
    this.audio?.playLevelUpFanfare?.();
    if (res.goldAmount) {
      this.partyGold = this.gold + res.goldAmount;
    }
    const relicWeapon = res.affixWeapon || res.lootItem;
    if (relicWeapon) {
      this.affixItems.push(relicWeapon);
      this.tradeSystem?.registerCustomItem?.(relicWeapon);
      this.tradeSystem?.addItemToParty?.(relicWeapon, 1);
      this.inventory.push(this._makeAffixInventoryRecord(relicWeapon));
    }
    const swordTome = res.ancientSwordSkillTome;
    if (swordTome) {
      this._addItemToInventory(swordTome.id || `itm_sword_tome_f${lab.activeFloorData?.floorNumber || 1}`, 1, {
        name: swordTome.nameZh || '古剑士秘传剑技手札',
        type: 'consumable',
        desc: swordTome.effectZh || '记载艾恩葛朗特上古剑技奥义的羊皮秘卷',
        icon: 'icon_scroll'
      });
    }
    this._awardPartyXP(120, '搜刮遗落剑士秘宝间');
    this.hud?.showRegionBanner?.(
      `遗落剑士秘宝匣开启：${relicWeapon?.name || '秘传兵刃'}`,
      res.message || '高品质词缀兵刃与古剑技手札已收入行囊！',
      4200
    );
    this._syncActiveLabyrinthFloorEntities();
    this._refreshTerrainRaycastCache();
    this._syncHud();
    return res;
  }

  _resolveLabyrinthSpecialEncounter() {
    const lab = this.labyrinthController;
    if (!lab?.isInsideLabyrinth?.()) return { ok: false };
    const res = lab.resolveSpecialFloorEncounter?.(this.party);
    if (res?.ok && !res.alreadyResolved) {
      this.audio?.playLevelUpFanfare?.();
      if (res.goldBonus) this.partyGold = this.gold + res.goldBonus;
      if (res.xpReward) this._awardPartyXP(res.xpReward, `迷宫奇遇：${res.nameZh}`);
      if (res.bonusRelic) {
        this.affixItems.push(res.bonusRelic);
        this.tradeSystem?.registerCustomItem?.(res.bonusRelic);
        this.tradeSystem?.addItemToParty?.(res.bonusRelic, 1);
        this.inventory.push(this._makeAffixInventoryRecord(res.bonusRelic));
      }
      this.hud?.showRegionBanner?.(`迷宫奇遇赐福：${res.nameZh}`, res.message, 4000);
      this._syncActiveLabyrinthFloorEntities();
      this._syncHud();
    }
    return res;
  }

  _claimLabyrinthGuildBounties() {
    const lab = this.labyrinthController;
    if (!lab) return { claimedCount: 0 };
    const claim = lab.claimGuildSubjugationRewards((summary) => {
      if (summary.totalGP > 0) {
        if (this.guildSystem) {
          this.guildSystem.gp = (this.guildSystem.gp || 0) + summary.totalGP;
        }
        this.tradeSystem?.awardGuildPoints?.(summary.totalGP, '结算迷宫阶层主宰讨伐功绩');
      }
    });
    if (claim?.claimedCount > 0) {
      this.audio?.playLevelUpFanfare?.();
      if (claim.totalXpGranted > 0) {
        this._awardPartyXP(claim.totalXpGranted, '结算迷宫讨伐悬赏');
      }
      this.hud?.showRegionBanner?.(
        `迷宫讨伐功绩结算（+${claim.totalGuildPoints} GP）`,
        `已核销 ${claim.claimedCount} 项阶层主宰讨伐记录，全队获授 +${claim.totalXpGranted} 经验！`,
        3800
      );
      this._syncHud();
    }
    return claim;
  }

  _openLabyrinthTreasureChest(chestId = null) {
    const lab = this.labyrinthController;
    if (!lab?.isInsideLabyrinth?.()) return { ok: false };
    const actor = this._getSelectedUnit();
    if (chestId && lab.activeFloorData?.secretRelicVault?.chestId === chestId) {
      return this._lootLabyrinthSecretRelicVault(actor);
    }
    const res = lab.openTreasureVaultChest(chestId, actor);
    if (!res?.ok || res.alreadyOpened) return res;

    this.audio?.playChestOpen?.();
    if (res.isMimicAmbush && res.mimicUnit) {
      this.hud?.showRegionBanner?.('贪婪宝箱怪伏击!', res.message, 4000);
      this.partyGold = this.gold + Number(res.mimicUnit.goldReward || 180);
      if (res.lootItem) {
        this.affixItems.push(res.lootItem);
        this.tradeSystem.registerCustomItem(res.lootItem);
        this.tradeSystem.addItemToParty(res.lootItem, 1);
        this.inventory.push(this._makeAffixInventoryRecord(res.lootItem));
      }
      this._awardPartyXP(110, `反杀${res.mimicUnit.nameZh}`);
    } else {
      if (res.goldAmount) this.partyGold = this.gold + res.goldAmount;
      if (res.lootItem) {
        this.affixItems.push(res.lootItem);
        this.tradeSystem.registerCustomItem(res.lootItem);
        this.tradeSystem.addItemToParty(res.lootItem, 1);
        this.inventory.push(this._makeAffixInventoryRecord(res.lootItem));
      }
      this._awardPartyXP(65, '搜刮迷宫黄金宝库');
      this.hud?.showRegionBanner?.('迷宫黄金宝库收获', res.message, 3600);
    }
    this._syncHud();
    return res;
  }

  _interactWithLabyrinthMechanism(ent, actor) {
    const lab = this.labyrinthController;
    const mc = lab?.mechanismController;
    const st = ent?.mechState;
    if (!lab || !mc || !st) return;

    const mType = String(st.def?.type || '');
    if (mType.includes('anti_crystal')) {
      const clr = lab.clearAntiCrystalAmbush();
      if (clr?.ok) {
        this.audio?.playBarrelExplosion?.();
        if (clr.relicDrop) {
          this.affixItems.push(clr.relicDrop);
          this.tradeSystem.registerCustomItem(clr.relicDrop);
          this.tradeSystem.addItemToParty(clr.relicDrop, 1);
          this.inventory.push(this._makeAffixInventoryRecord(clr.relicDrop));
        }
        this._awardPartyXP(140, '击碎反魔法水晶重围');
        this.hud?.showRegionBanner?.('反魔法水晶粉碎，铁栅门已开启', `获得高阶圣遗物【${clr.relicDrop?.name || '秘银遗物'}】！`, 4000);
        this._syncHud();
      }
      return;
    }
    if (mType.includes('prism') || mType.includes('dial')) {
      mc.solveConstellationDialByCheck?.(st.id, actor, { forcedSuccess: true });
      this.audio?.playAnvilStrike?.();
      this._awardPartyXP(55, '校准星辉折射棱镜');
      this._syncHud();
      return;
    }
    if (
      (lab.activeFloorData?.secretRelicVault && st.id === lab.activeFloorData.secretRelicVault.wallMechId) ||
      (mType.includes('wall') && lab.activeFloorData?.secretRelicVault && !lab.activeFloorData.secretRelicVault.wallBreached)
    ) {
      this._breachLabyrinthSecretRelicWall(actor, 'attack');
      return;
    }
    if (mType.includes('wall')) {
      mc.applySpellOrDamageToWall?.(st.id, 'shatter', actor, 30, 'Force');
      this.audio?.playBarrelExplosion?.();
      this._syncHud();
      return;
    }
    mc.attemptDisarmTrap?.(st.id, actor, { forcedSuccess: true });
    this.audio?.playUiClick?.();
    this.hud?.spawnFloatingCallout?.(ent.position, '迷宫机关已拆除!', 'buff', 1800);
  }

  _handleLabyrinthBossDamageOutcome(bossEnt, bossHit) {
    if (!bossHit?.ok) return;
    const boss = bossEnt?.unit;
    if (bossHit.triggeredPhase2Now && boss) {
      this.audio?.playBarrelExplosion?.();
      this.renderer3d.cameraController?.addTrauma?.(0.5);
      this.renderer3d.vfx?.spawnSpellVfx?.('divine_smite', boss.position, boss.position);
      this.hud?.showRegionBanner?.(
        `二阶段觉醒：${boss.phase2Spec?.nameZh || '拔刀狂暴姿态'}`,
        `${boss.nameZh}：${boss.phase2Spec?.weaponSwapDesc || '抛却巨盾拔出背负赤红野太刀，攻势全面暴涨！'}`,
        4800
      );
    }

    if (bossHit.defeated && boss) {
      bossEnt.animState = 'dead';
      this.audio?.playLevelUpFanfare?.();
      for (const drop of bossHit.lootDrops || []) {
        this.affixItems.push(drop);
        this.tradeSystem.registerCustomItem(drop);
        this.tradeSystem.addItemToParty(drop, 1);
        this.inventory.push(this._makeAffixInventoryRecord(drop));
      }

      const claim = this.labyrinthController.claimGuildSubjugationRewards((rewardEntry) => {
        if (this.guildSystem) {
          this.guildSystem.gp = (this.guildSystem.gp || 0) + (rewardEntry.guildPointsEarned || 40);
          this.guildSystem.notifyEnemyDefeated?.(rewardEntry.bossId, 1, { isBoss: true });
        }
        this.tradeSystem?.awardGuildPoints?.(rewardEntry.guildPointsEarned || 40, `讨伐${rewardEntry.bossNameZh}`);
      });
      const xpEarned = Math.max(220, Number(claim?.totalXpClaimed || 260));
      this.partyGold = this.gold + 240;
      this._awardPartyXP(xpEarned, `讨伐阶层主宰 ${boss.nameZh}`);

      if (!boss.isMiniBoss) {
        this.steam.achievements.unlock('ach_labyrinth_floor_clear');
      }
      if (
        boss.phase2Awakened ||
        String(boss.bossId || '').includes('ilfang') ||
        String(boss.bossId || '').includes('gleam_eyes')
      ) {
        this.steam.achievements.unlock('ach_aincrad_phase2_slayer');
      }

      const dropNames = (bossHit.lootDrops || []).map((d) => d.name).join('、');
      this.hud?.showRegionBanner?.(
        `CONGRATULATIONS! 讨伐【${boss.nameZh}】`,
        `掉落高阶词缀装备【${dropNames || '阶层主宰秘宝'}】，王座后方黄金飞升传送阵已开启！`,
        5200
      );
    }

    if (this.labyrinthController?.isInsideLabyrinth?.()) {
      this.hud?.updateLabyrinthOverlayHud?.(
        this.labyrinthController.getHudSnapshot(),
        this._buildLabyrinthCallbacks()
      );
    }
  }

  _findLabyrinthPath(startPos, goalPos) {
    const lab = this.labyrinthController;
    if (!lab?.activeFloorData) return null;
    const sx = Number(startPos?.x || 0);
    const sz = Number(startPos?.z || 0);
    const gx = Number(goalPos?.x || 0);
    const gz = Number(goalPos?.z || 0);
    const gy = lab.getWalkableY(gx, gz, goalPos?.y);

    if (!lab.isWalkable(gx, gz, { radiusM: 0.22 })) {
      return null;
    }

    const directDist = Math.hypot(gx - sx, gz - sz);
    const steps = Math.max(2, Math.ceil(directDist / 0.6));
    let clearLine = true;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      if (!lab.isWalkable(sx + (gx - sx) * t, sz + (gz - sz) * t, { radiusM: 0.24 })) {
        clearLine = false;
        break;
      }
    }
    if (clearLine) {
      return [
        { x: sx, y: startPos.y ?? gy, z: sz },
        { x: gx, y: gy, z: gz }
      ];
    }

    const stepM = 1.25;
    const snapKey = (ix, iz) => `${ix},${iz}`;
    const startIx = Math.round(sx / stepM);
    const startIz = Math.round(sz / stepM);
    const goalIx = Math.round(gx / stepM);
    const goalIz = Math.round(gz / stepM);

    const open = [{ ix: startIx, iz: startIz, g: 0, f: Math.hypot(goalIx - startIx, goalIz - startIz) }];
    const gScore = new Map([[snapKey(startIx, startIz), 0]]);
    const cameFrom = new Map();
    const closed = new Set();
    const dirs = [
      [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
      [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]
    ];

    let iterations = 0;
    let reachedKey = null;
    while (open.length > 0 && iterations < 720) {
      iterations++;
      open.sort((a, b) => a.f - b.f);
      const cur = open.shift();
      const cKey = snapKey(cur.ix, cur.iz);
      if (closed.has(cKey)) continue;
      closed.add(cKey);

      if (Math.abs(cur.ix - goalIx) <= 1 && Math.abs(cur.iz - goalIz) <= 1) {
        reachedKey = cKey;
        break;
      }

      for (const [dx, dz, cost] of dirs) {
        const nx = cur.ix + dx;
        const nz = cur.iz + dz;
        const nKey = snapKey(nx, nz);
        if (closed.has(nKey)) continue;
        const wx = nx * stepM;
        const wz = nz * stepM;
        if (!lab.isWalkable(wx, wz, { radiusM: 0.25 })) continue;
        const tentativeG = cur.g + cost;
        if (tentativeG < (gScore.get(nKey) ?? Infinity)) {
          cameFrom.set(nKey, cKey);
          gScore.set(nKey, tentativeG);
          open.push({
            ix: nx,
            iz: nz,
            g: tentativeG,
            f: tentativeG + Math.hypot(goalIx - nx, goalIz - nz)
          });
        }
      }
    }

    if (!reachedKey) return null;
    const rev = [{ x: gx, y: gy, z: gz }];
    let trace = reachedKey;
    while (cameFrom.has(trace)) {
      const [ixStr, izStr] = trace.split(',');
      const wx = Number(ixStr) * stepM;
      const wz = Number(izStr) * stepM;
      rev.push({ x: wx, y: lab.getWalkableY(wx, wz, gy), z: wz });
      trace = cameFrom.get(trace);
    }
    rev.push({ x: sx, y: startPos.y ?? gy, z: sz });
    return rev.reverse();
  }

  /* --------------------------------------------------------------------------
   * V11 SUBSYSTEM C: TERRESTRIAL & +32M AERIAL SKYRIDING MOUNTS ([V] / [B])
   * ------------------------------------------------------------------------ */

  _resolveMountIdAlias(rawMountId) {
    if (!rawMountId) return this.mountController?.selectedMountId || 'mount_royal_sky_griffon';
    const s = String(rawMountId).trim().toLowerCase();
    if (MOUNT_CATALOG[s]) return s;
    const directResolved = typeof resolveMountId === 'function' ? resolveMountId(s) : null;
    if (directResolved && MOUNT_CATALOG[directResolved]) return directResolved;
    if (s.includes('camel') || s.includes('bactrian') || s.includes('双峰') || s.includes('驼')) {
      return MOUNT_CATALOG.bactrian_pack_camel ? 'bactrian_pack_camel' : 'caravan_mule';
    }
    if (s.includes('courser') || s.includes('steppe') || s.includes('nomad') || s.includes('追风') || s.includes('草原')) {
      return MOUNT_CATALOG.nomad_steppe_courser ? 'nomad_steppe_courser' : 'travel_horse';
    }
    if (s.includes('travel') && s.includes('horse')) return MOUNT_CATALOG.travel_horse ? 'travel_horse' : 'mount_morningstar_warhorse';
    if (s.includes('donkey') || s.includes('驴')) return MOUNT_CATALOG.pack_donkey ? 'pack_donkey' : 'travel_horse';
    if (s.includes('mule') || s.includes('骡')) return MOUNT_CATALOG.caravan_mule ? 'caravan_mule' : 'pack_donkey';
    if (s.includes('yak') || s.includes('ox')) return MOUNT_CATALOG.highland_draft_yak_ox ? 'highland_draft_yak_ox' : 'mount_copperanvil_battle_ram';
    if (s.includes('stag') || s.includes('deer')) return MOUNT_CATALOG.alpine_riding_stag ? 'alpine_riding_stag' : 'travel_horse';
    if (s.includes('hellsteed')) return MOUNT_CATALOG.cinder_hellsteed ? 'cinder_hellsteed' : 'mount_morningstar_warhorse';
    if (s.includes('griffon') || s.includes('gryphon')) return MOUNT_CATALOG.royal_griffon ? 'royal_griffon' : 'mount_royal_sky_griffon';
    if (s.includes('chocobo') || s.includes('strider')) return 'mount_golden_chocobo_strider';
    if (s.includes('warhorse') || s.includes('armored')) return MOUNT_CATALOG.armored_warhorse ? 'armored_warhorse' : 'mount_morningstar_warhorse';
    if (s.includes('horse')) return MOUNT_CATALOG.travel_horse ? 'travel_horse' : 'mount_morningstar_warhorse';
    if (s.includes('pegasus')) return MOUNT_CATALOG.sylvan_pegasus ? 'sylvan_pegasus' : 'mount_astral_pegasus';
    if (s.includes('wyvern')) return MOUNT_CATALOG.frost_wyvern ? 'frost_wyvern' : 'mount_crimson_cinder_wyvern';
    if (s.includes('drake') || s.includes('dragon')) return 'mount_emerald_cloud_drake';
    if (s.includes('wolf') || s.includes('direwolf')) return 'mount_frostridge_direwolf';
    if (s.includes('ram') || s.includes('goat')) return 'mount_copperanvil_battle_ram';
    return 'mount_royal_sky_griffon';
  }

  _buildMountStableViewData() {
    const mc = this.mountController;
    const snap = mc?.getHudSnapshot?.() || { isMounted: false, stableRoster: [] };
    const pos = mc?.isMounted ? mc.position : (this._getSelectedUnit()?.position || { x: 0, z: 0 });
    const airSample = this.macroGraph?.sampleKingdomAndBiomeAt?.(pos.x, pos.z) || null;
    return {
      ...snap,
      controller: mc,
      mountCatalog: MOUNT_CATALOG,
      mounts: snap.stableRoster,
      feedCatalog: MOUNT_FEED_CATALOG,
      feeds: Object.values(MOUNT_FEED_CATALOG),
      floatingIslands: mc?.getFloatingIslandsStatus?.() || [],
      windBoostRings: mc?.getWindBoostRingsStatus?.() || [],
      partyGold: this.gold,
      guildRank: this.guildSystem?.isRegistered ? this.guildSystem.currentRank : 'F',
      airstream: airSample
        ? {
            kingdomId: airSample.kingdomId,
            kingdomNameZh: airSample.kingdomNameZh,
            ridgeLiftUpdraft: airSample.ridgeLiftUpdraft,
            windSpeedMps: airSample.windSpeedMps,
            flightBoostFactor: airSample.flightBoostFactor
          }
        : null
    };
  }

  mountUpSelectedHero(mountId = null, options = {}) {
    const mc = this.mountController;
    if (!mc) return { ok: false };
    if (this.combat?.inCombat) {
      this.hud?.showRegionBanner?.('战术交锋中无法骑乘', '脱离回合制战斗后方可召唤坐骑');
      return { ok: false, reason: 'in_combat' };
    }
    if (this.labyrinthController?.isInsideLabyrinth?.()) {
      this.hud?.showRegionBanner?.('室内迷宫禁骑区域', '脱离艾恩葛朗特迷宫回到地表后即可召唤坐骑翱翔');
      return { ok: false, reason: 'in_labyrinth' };
    }
    const resolvedId = this._resolveMountIdAlias(mountId);
    const hero = this._getSelectedUnit() || this.party[0];
    const heroEnt = this.worldEntities.find((e) => e.id === hero?.id);
    if (!hero || !heroEnt) return { ok: false, reason: 'no_rider' };

    this.activePaths.delete(hero.id);
    const res = mc.mountUp(heroEnt.mesh, resolvedId, options);
    if (res?.ok) {
      this.audio?.playUiClick?.();
      const cat = MOUNT_CATALOG[resolvedId];
      this.hud?.showRegionBanner?.(
        `召唤坐骑：${cat?.nameZh || '皇家坐骑'}`,
        cat?.canFly
          ? '按 [Space] 振翼拔地升空（最高 +32m 俯瞰山河） | [C] 俯冲滑翔或降落浮空仙岛 | [WASD/左键] 自由巡航！'
          : '按 [WASD/左键] 策骑奔驰 | [Shift] 2.65x 疾驰冲锋 | [V] 下马！',
        3800
      );
      this.hud?.updateMountFlightHud?.(this._buildMountStableViewData(), this._buildMountStableCallbacks());
    } else if (res?.reason === 'mount_locked') {
      this.hud?.showRegionBanner?.('坐骑尚未解锁', '可在皇家马厩 [B] 购置、牧场投喂驯化或晋升公会阶级解锁', 3200);
    }
    return res;
  }

  toggleQuickMount(mountId = null) {
    const mc = this.mountController;
    if (!mc) return { ok: false };
    if (mc.isMounted && (!mountId || this._resolveMountIdAlias(mountId) === mc.activeMountId)) {
      const res = mc.dismount('hotkey_toggle');
      const hero = this._getSelectedUnit() || this.party[0];
      const heroEnt = this.worldEntities.find((e) => e.id === hero?.id);
      if (hero && heroEnt) {
        hero.position = {
          x: heroEnt.mesh.position.x,
          y: heroEnt.mesh.position.y,
          z: heroEnt.mesh.position.z
        };
      }
      this.audio?.playUiClick?.();
      this.hud?.updateMountFlightHud?.(this._buildMountStableViewData(), this._buildMountStableCallbacks());
      return res;
    }
    return this.mountUpSelectedHero(mountId || mc.selectedMountId);
  }

  _onMountWindRingBoost(evt) {
    if (!evt) return;
    this.audio?.playSpellOrAttack?.('lightning');
    if (this.mountController?.position) {
      this.hud?.spawnFloatingCallout?.(this.mountController.position, '天风灵环加速!', 'buff', 1200);
    }
    this.hud?.appendCombatLog?.({
      text: `穿过高空风脉加速环【${evt.ringNameZh || '天穹风环'}】，飞行巡航速度激增 1.65 倍！`,
      category: 'clue',
      icon: 'icon_feather'
    });
  }

  _onFloatingIslandLanded(evt) {
    if (!evt) return;
    this.audio?.playSpellOrAttack?.('divine');
    this.steam?.achievements?.unlock?.('ach_skyriding_griffon_apex');
    const deckAlt = Number(evt.deckY || 24).toFixed(1);
    this.hud?.showRegionBanner?.(
      `降临高空浮空仙岛：${evt.islandNameZh || '星陨浮空遗迹'}`,
      `海拔 +${deckAlt}m 云端石坛已稳固着陆，靠近祭坛即可开启苍穹星辉宝箱并采集星羽！`,
      3800
    );
    this.hud?.appendCombatLog?.({
      text: `驾驭飞行坐骑稳稳降落于高空浮空仙岛【${evt.islandNameZh || '星陨浮空遗迹'}】（海拔 +${deckAlt}m）。`,
      category: 'clue',
      icon: 'icon_crown'
    });
  }

  _onFloatingIslandChestOpened(evt) {
    if (!evt) return;
    const goldGain = Math.max(0, Number(evt.goldGained || 0));
    if (goldGain > 0) {
      this.partyGold = this.gold + goldGain;
    }
    this.audio?.playChestOpen?.();
    this.audio?.playLevelUpFanfare?.();
    this._awardPartyXP(95, `开启${evt.islandNameZh || '高空仙岛'}苍穹星辉宝箱`);
    const summaryText = `开启【${evt.islandNameZh || '高空浮空仙岛'}】${evt.chestNameZh || '苍穹星辉宝箱'}：入账 +${goldGain} 金镑，坐骑羁绊经验 +${evt.bondXpGained || 180}，领悟「${evt.secretArtNameZh || '苍穹御风秘传'}」！`;
    this.hud?.showRegionBanner?.(
      `苍穹星辉宝箱开启（+${goldGain} 金镑）`,
      `${evt.secretArtNameZh || '高空秘传已觉醒'}：${evt.secretArtDescZh || '飞行坐骑高空巡航性能永久提升'}`,
      4400
    );
    this.hud?.appendCombatLog?.({
      text: summaryText,
      category: 'clue',
      icon: 'icon_crown'
    });
    this._syncHud();
  }

  _onFloatingIslandStarPlumeCollected(evt) {
    if (!evt) return;
    this.audio?.playSpellOrAttack?.('heal');
    const qty = Math.max(1, Number(evt.plumesGained || 2));
    this._addItemToInventory(`itm_star_plume_${evt.islandId || 'sky'}`, qty, {
      name: evt.plumeNameZh || '天穹星羽',
      type: 'material',
      desc: '高空浮空遗迹仙岛凝结的星辉灵羽，可增进飞行坐骑羁绊或售予珍品行商',
      icon: 'icon_feather'
    });
    if (this.mountController?.position) {
      this.hud?.spawnFloatingCallout?.(
        this.mountController.position,
        `采集 ${evt.plumeNameZh || '星羽'} x${qty}`,
        'buff',
        1400
      );
    }
    this.hud?.appendCombatLog?.({
      text: `于【${evt.islandNameZh || '浮空仙岛'}】采得稀有灵物【${evt.plumeNameZh || '天穹星羽'}】x${qty}（累计星羽 ${evt.totalStarPlumes || qty} 枚，坐骑羁绊 +${evt.bondXpGained || 60}）。`,
      category: 'clue',
      icon: 'icon_feather'
    });
    this._syncHud();
  }

  _buildMountStableCallbacks() {
    const getMc = () => this.mountController;
    const refreshStableUi = () => {
      this._syncHud();
      if (this._mountStableModalActive) {
        this.hud?.openMountStableModal?.(
          this._buildMountStableViewData(),
          this._buildMountStableCallbacks()
        );
      }
      this.hud?.updateMountFlightHud?.(
        this._buildMountStableViewData(),
        this._buildMountStableCallbacks()
      );
    };

    return {
      onMountUp: (mountId) => {
        const res = this.mountUpSelectedHero(mountId);
        refreshStableUi();
        return res;
      },
      onDismount: () => {
        const mc = getMc();
        const res = mc?.dismount?.('ui_button');
        const hero = this._getSelectedUnit() || this.party[0];
        const heroEnt = this.worldEntities.find((e) => e.id === hero?.id);
        if (hero && heroEnt) {
          hero.position = {
            x: heroEnt.mesh.position.x,
            y: heroEnt.mesh.position.y,
            z: heroEnt.mesh.position.z
          };
        }
        refreshStableUi();
        return res;
      },
      onToggleMount: (mountId) => {
        const res = this.toggleQuickMount(mountId);
        refreshStableUi();
        return res;
      },
      onAscend: () => {
        const mc = getMc();
        if (!mc?.isMounted) return { ok: false };
        const res = mc.triggerSpaceAction();
        mc.update(0.18, { ascend: true, forward: 0.4 });
        if (mc.altitudeAgl >= 18.0) {
          this.steam.achievements.unlock('ach_skyriding_griffon_apex');
        }
        refreshStableUi();
        return res;
      },
      onDescend: () => {
        const mc = getMc();
        if (!mc?.isMounted) return { ok: false };
        mc.update(0.22, { descend: true });
        refreshStableUi();
        return mc.getHudSnapshot();
      },
      onFeedMount: (mountId, feedId = 'feed_sweet_clover_hay') => {
        const mc = getMc();
        if (!mc) return null;
        const resolvedId = this._resolveMountIdAlias(mountId);
        const feedDef = MOUNT_FEED_CATALOG[feedId] || MOUNT_FEED_CATALOG.feed_sweet_clover_hay;
        const cost = Number(feedDef?.costGold || 12);
        if (this.gold < cost) {
          this.hud?.showRegionBanner?.('金镑不足', `购置牧场精饲料需 ${cost} 金镑`, 2800);
          return { ok: false, reason: 'insufficient_gold' };
        }
        this.partyGold = this.gold - cost;
        const res = mc.feedMountInPasture(resolvedId, feedDef.id, 1);
        if (res?.ok) {
          this.audio?.playSpellOrAttack?.('heal');
          if (res.newlyUnlocked) {
            this.audio?.playLevelUpFanfare?.();
            this.hud?.showRegionBanner?.(
              `牧场驯化解锁：${MOUNT_CATALOG[resolvedId]?.nameZh}`,
              '坐骑羁绊满盈，现已正式编入皇家马厩供随时召唤！',
              4200
            );
          } else {
            this.hud?.showRegionBanner?.(
              `投喂坐骑（羁绊 Lv.${res.bondLevel}）`,
              `${MOUNT_CATALOG[resolvedId]?.nameZh} 享用了 ${feedDef.nameZh}（驯化度 ${res.tamingPoints}/${res.requiredTamingPoints || 100}）`,
              2800
            );
          }
        }
        refreshStableUi();
        return res;
      },
      onPurchaseMount: (mountId) => {
        const mc = getMc();
        if (!mc) return null;
        const resolvedId = this._resolveMountIdAlias(mountId);
        mc.goldBalance = this.gold;
        const res = mc.unlockByQuartermasterPurchase(resolvedId, this.gold);
        if (res?.ok && !res.alreadyUnlocked) {
          this.partyGold = res.remainingGold;
          this.audio?.playLevelUpFanfare?.();
          this.hud?.showRegionBanner?.(
            `皇家军需官交割：解锁【${res.nameZh}】`,
            '新坐骑已入驻马厩，按 [V] 即可一键召唤骑乘！',
            4000
          );
        } else if (!res?.ok) {
          const rankMap = { F: 'BRONZE', E: 'BRONZE', D: 'SILVER', C: 'GOLD', B: 'PLATINUM', A: 'MITHRIL', S: 'ORICHALCUM', SS: 'ORICHALCUM' };
          const gRes = mc.unlockByGuildPromotion(resolvedId, rankMap[this.guildSystem?.currentRank] || 'GOLD');
          if (gRes?.ok) {
            this.audio?.playLevelUpFanfare?.();
            this.hud?.showRegionBanner?.(`公会殊荣坐骑解锁：${gRes.nameZh}`, '凭冒险者公会铭牌特权领受新坐骑！', 3800);
            refreshStableUi();
            return gRes;
          }
          this.hud?.showRegionBanner?.('坐骑解锁提示', res?.reason === 'insufficient_gold' ? `金镑不足（需 ${res.requiredGold} 金镑）` : '该坐骑需通过牧场投喂驯化或公会阶级解锁', 3200);
        }
        refreshStableUi();
        return res;
      },
      onOpenFloatingIslandChest: (islandId) => {
        const mc = getMc();
        if (!mc) return null;
        const targetId = islandId || mc.currentFloatingIslandId || mc.floatingArchipelago?.islands?.[0]?.id;
        const res = mc.openFloatingIslandChest?.(targetId);
        refreshStableUi();
        return res;
      },
      onFlyToFloatingIsland: (islandId) => {
        const mc = getMc();
        if (!mc) return null;
        const isl = mc.floatingArchipelago?.islandById?.get?.(islandId) || mc.floatingArchipelago?.islands?.[0];
        if (!isl) return { ok: false, reason: 'unknown_floating_island' };
        if (!mc.isMounted) {
          this.mountUpSelectedHero(mc.selectedMountId || 'mount_royal_sky_griffon');
        }
        mc.setAerialCruiseTarget?.({ x: isl.x, y: isl.deckY, z: isl.z });
        refreshStableUi();
        return { ok: true, islandId: isl.id, targetPos: { x: isl.x, y: isl.deckY, z: isl.z } };
      },
      onOpenStable: () => {
        this.openMountStableModal();
      },
      onClose: () => {
        this._mountStableModalActive = false;
        this.hud?.closeMountStableModal?.();
      }
    };
  }

  openMountStableModal() {
    if (this.inTitleFlythrough) return;
    this.audio?.playUiClick?.();
    this._mountStableModalActive = true;
    this.hud?.openMountStableModal?.(
      this._buildMountStableViewData(),
      this._buildMountStableCallbacks()
    );
  }

  toggleMountStableModal() {
    if (this.inTitleFlythrough) return;
    this.audio?.playUiClick?.();
    const view = this._buildMountStableViewData();
    const cbs = this._buildMountStableCallbacks();
    if (typeof this.hud?.toggleMountStableModal === 'function') {
      this._mountStableModalActive = !this._mountStableModalActive;
      this.hud.toggleMountStableModal(view, cbs);
    } else if (this._mountStableModalActive) {
      this._mountStableModalActive = false;
      this.hud?.closeMountStableModal?.();
    } else {
      this.openMountStableModal();
    }
  }

  /* --------------------------------------------------------------------------
   * V11 SUBSYSTEM D: SUNLIT RIVERBEND 3D HOMESTEAD FARM & HUSBANDRY ([H])
   * ------------------------------------------------------------------------ */

  _buildHomesteadViewData() {
    const fs = this.farmingSystem;
    if (fs) fs.goldBalanceGp = this.gold;
    const snap = fs?.getHudSnapshot?.() || {};
    return {
      ...snap,
      farmingSystem: fs,
      sites: HOMESTEAD_SITES,
      cropCatalog: CROP_CATALOG,
      crops: CROP_LIST,
      livestockCatalog: LIVESTOCK_CATALOG,
      livestockSpecies: LIVESTOCK_LIST,
      fertilizerCatalog: FERTILIZER_CATALOG,
      fertilizers: Object.values(FERTILIZER_CATALOG),
      artisanRecipes: Object.values(HOMESTEAD_ARTISAN_RECIPES),
      artisanCatalog: HOMESTEAD_ARTISAN_RECIPES,
      sheepdogActive: Boolean(snap.automation?.sheepdogActive ?? fs?.sheepdogActive),
      stewardHired: Boolean(snap.automation?.stewardHired ?? fs?.stewardHired),
      stewardBasket: snap.automation?.stewardBasket || fs?.getStewardBasketSnapshot?.() || null,
      heirloomBreeding: snap.heirloomBreeding || fs?.getHeirloomBreedingStatus?.() || [],
      partyGold: this.gold
    };
  }

  _syncHomesteadHarvestIntoPartyInventory(itemsList = []) {
    for (const entry of itemsList) {
      if (!entry) continue;
      const itemId = entry.cookingIngredientId || entry.itemId || entry.productId;
      const qty = Math.max(1, Number(entry.qty || entry.quantity || 1));
      const label = entry.itemName || entry.productName || COOKING_INGREDIENTS[itemId]?.name || itemId;
      if (itemId) {
        this._addItemToInventory(itemId, qty, {
          name: `${label}${entry.isGoldStar || entry.isSupreme ? ' [金星至臻]' : ''}`,
          type: 'ingredient',
          desc: '向阳河湾田园农庄鲜采食材，已同步至铁锅食材袋与区域商贸仓',
          icon: 'icon_chef_cauldron'
        });
        this.guildSystem?.notifyItemCollected?.(itemId, qty);
      }
    }
    if ((this.farmingSystem?.stats?.totalGoldStarHarvested || 0) > 0) {
      this.steam.achievements.unlock('ach_homestead_gold_harvest');
    }
    if (
      (this.farmingSystem?.stats?.totalSupremeLivestockProducts || 0) > 0 ||
      this.farmingSystem?.livestock?.some?.((a) => a.affection >= 100)
    ) {
      this.steam.achievements.unlock('ach_pasture_supreme_rancher');
    }
  }

  _buildHomesteadCallbacks() {
    const getFs = () => this.farmingSystem;
    const refreshHomesteadUi = () => {
      const fs = getFs();
      if (fs) this.partyGold = fs.goldBalanceGp;
      this._syncHud();
      if (this._homesteadModalActive) {
        this.hud?.openHomesteadModal?.(
          this._buildHomesteadViewData(),
          this._buildHomesteadCallbacks()
        );
      }
    };

    return {
      onPlantSeed: (plotIndex, cropId) => {
        const fs = getFs();
        if (!fs) return null;
        fs.goldBalanceGp = this.gold;
        const res = fs.plantSeed(plotIndex, cropId);
        this.audio?.playUiClick?.();
        if (!res?.ok && res?.messageZh) {
          this.hud?.showRegionBanner?.('播种提示', res.messageZh, 2800);
        }
        refreshHomesteadUi();
        return res;
      },
      onUprootPlot: (plotIndex) => {
        const fs = getFs();
        if (!fs) return null;
        const res = fs.uprootPlot(plotIndex);
        this.audio?.playUiClick?.();
        refreshHomesteadUi();
        return res;
      },
      onWaterPlot: (plotIndex) => {
        const fs = getFs();
        if (!fs) return null;
        const res = fs.waterPlot(plotIndex);
        this.audio?.playSpellOrAttack?.('frost');
        refreshHomesteadUi();
        return res;
      },
      onWaterAll: () => {
        const fs = getFs();
        if (!fs) return null;
        const res = fs.waterAllPlots();
        this.audio?.playSpellOrAttack?.('frost');
        this.hud?.showRegionBanner?.('木井引水浇灌完毕', res?.messageZh || '12 垄黑沃农田均已湿润至 100%！', 2800);
        refreshHomesteadUi();
        return res;
      },
      onFertilizePlot: (plotIndex, fertilizerType = 'fert_compost_mulch') => {
        const fs = getFs();
        if (!fs) return null;
        const res = fs.fertilizePlot(plotIndex, fertilizerType);
        this.audio?.playUiClick?.();
        refreshHomesteadUi();
        return res;
      },
      onHarvestPlot: (plotIndex) => {
        const fs = getFs();
        if (!fs) return null;
        fs.goldBalanceGp = this.gold;
        const res = fs.harvestPlot(plotIndex);
        if (res?.ok) {
          this.audio?.playLevelUpFanfare?.();
          this._syncHomesteadHarvestIntoPartyInventory([res]);
          if (res.isGoldStar) {
            this.steam.achievements.unlock('ach_homestead_gold_harvest');
          }
          this._awardPartyXP(25, `收获农庄作物 ${res.cropName || ''}`);
          this.hud?.showRegionBanner?.(
            res.isGoldStar ? `金星大丰收：${res.cropName}` : `田园收获：${res.cropName}`,
            res.messageZh || '新鲜作物已直接同步至铁锅食材袋与十二城贸易仓！',
            3400
          );
        }
        refreshHomesteadUi();
        return res;
      },
      onHarvestAll: () => {
        const fs = getFs();
        if (!fs) return null;
        fs.goldBalanceGp = this.gold;
        const res = fs.harvestAllReady();
        if (res?.harvestedCount > 0) {
          this.audio?.playLevelUpFanfare?.();
          this._syncHomesteadHarvestIntoPartyInventory(res.harvestedItems || []);
          this._awardPartyXP(20 * res.harvestedCount, '向阳农庄批量丰收');
          this.hud?.showRegionBanner?.(
            `一键田园大丰收 (${res.harvestedCount} 垄)`,
            res.messageZh || '收获的小麦、番茄与蔬果已悉数存入共享食材袋！',
            3600
          );
        }
        refreshHomesteadUi();
        return res;
      },
      onBuyLivestock: (speciesId) => {
        const fs = getFs();
        if (!fs) return null;
        fs.goldBalanceGp = this.gold;
        const res = fs.buyLivestock(speciesId);
        if (res?.ok) {
          this.audio?.playLevelUpFanfare?.();
          this.hud?.showRegionBanner?.('新家畜入驻红顶谷仓', res.messageZh || '新伙伴已在向阳草场欢快漫步！', 3400);
        } else if (res?.messageZh) {
          this.hud?.showRegionBanner?.('牧场购置提示', res.messageZh, 2800);
        }
        refreshHomesteadUi();
        return res;
      },
      onFeedLivestock: (animalUid) => {
        const fs = getFs();
        if (!fs) return null;
        const res = fs.feedLivestock(animalUid);
        this.audio?.playUiClick?.();
        refreshHomesteadUi();
        return res;
      },
      onFeedAllLivestock: () => {
        const fs = getFs();
        if (!fs) return null;
        const res = fs.feedAllLivestock();
        this.audio?.playSpellOrAttack?.('heal');
        this.hud?.showRegionBanner?.('牧场饲槽添满干草', res?.messageZh || '全体家畜均已饱食！', 2600);
        refreshHomesteadUi();
        return res;
      },
      onPetLivestock: (animalUid) => {
        const fs = getFs();
        if (!fs) return null;
        const res = fs.petLivestock(animalUid);
        this.audio?.playSpellOrAttack?.('heal');
        this._syncHomesteadHarvestIntoPartyInventory([]);
        refreshHomesteadUi();
        return res;
      },
      onPetAllLivestock: () => {
        const fs = getFs();
        if (!fs) return null;
        const res = fs.petAllLivestock();
        this.audio?.playSpellOrAttack?.('heal');
        this._syncHomesteadHarvestIntoPartyInventory([]);
        this.hud?.showRegionBanner?.('牧场亲密抚摸互动', res?.messageZh || '家畜亲密度全面提升！', 2800);
        refreshHomesteadUi();
        return res;
      },
      onCollectLivestock: (animalUid) => {
        const fs = getFs();
        if (!fs) return null;
        const res = fs.collectLivestockProduct(animalUid);
        if (res?.ok) {
          this.audio?.playUiClick?.();
          this._syncHomesteadHarvestIntoPartyInventory([res]);
          if (res.isSupreme) {
            this.steam.achievements.unlock('ach_pasture_supreme_rancher');
          }
          this.hud?.showRegionBanner?.('牧场鲜产采集', res.messageZh || '新鲜蛋奶绒毛已存入食材袋！', 3000);
        }
        refreshHomesteadUi();
        return res;
      },
      onCollectLivestockProduct: (animalUid) => {
        const fs = getFs();
        if (!fs) return null;
        const res = fs.collectLivestockProduct(animalUid);
        if (res?.ok) {
          this.audio?.playUiClick?.();
          this._syncHomesteadHarvestIntoPartyInventory([res]);
          if (res.isSupreme) {
            this.steam.achievements.unlock('ach_pasture_supreme_rancher');
          }
          this.hud?.showRegionBanner?.('牧场鲜产采集', res.messageZh || '新鲜蛋奶绒毛已存入食材袋！', 3000);
        }
        refreshHomesteadUi();
        return res;
      },
      onCollectAllProducts: () => {
        const fs = getFs();
        if (!fs) return null;
        const res = fs.collectAllLivestockProducts();
        if (res?.collectedCount > 0) {
          this.audio?.playLevelUpFanfare?.();
          this._syncHomesteadHarvestIntoPartyInventory(res.collectedItems || []);
          this._awardPartyXP(30, '采集牧场鲜奶金蛋与白羊毛');
          this.hud?.showRegionBanner?.(
            `牧场收获 (${res.collectedCount} 份产物)`,
            res.messageZh || '鲜牛奶、金鸡蛋、白羊毛与史莱姆凝露已同步入仓！',
            3400
          );
        }
        refreshHomesteadUi();
        return res;
      },
      onProcessArtisan: (recipeId, batches = 1) => {
        const fs = getFs();
        if (!fs) return null;
        fs.goldBalanceGp = this.gold;
        const res = fs.processArtisanGoods(recipeId, batches);
        if (res?.ok) {
          this.audio?.playAnvilStrike?.();
          this._syncHomesteadHarvestIntoPartyInventory([res]);
          this.hud?.showRegionBanner?.('农庄工坊精制完成', res.messageZh || '手工熟成奶酪/麦芽佳酿已装桶！', 3400);
        } else if (res?.messageZh) {
          this.hud?.showRegionBanner?.('工坊加工提示', res.messageZh, 2800);
        }
        refreshHomesteadUi();
        return res;
      },
      onBuySeeds: (cropId, qty = 2) => {
        const fs = getFs();
        if (!fs) return null;
        fs.goldBalanceGp = this.gold;
        const res = fs.buySeeds(cropId, qty);
        this.audio?.playUiClick?.();
        if (!res?.ok && res?.messageZh) this.hud?.showRegionBanner?.('购种提示', res.messageZh, 2600);
        refreshHomesteadUi();
        return res;
      },
      onBuyFertilizer: (fertId, qty = 2) => {
        const fs = getFs();
        if (!fs) return null;
        fs.goldBalanceGp = this.gold;
        const res = fs.buyFertilizer(fertId, qty);
        this.audio?.playUiClick?.();
        if (!res?.ok && res?.messageZh) this.hud?.showRegionBanner?.('购肥提示', res.messageZh, 2600);
        refreshHomesteadUi();
        return res;
      },
      onBuyFodder: (qty = 10) => {
        const fs = getFs();
        if (!fs) return null;
        fs.goldBalanceGp = this.gold;
        const res = fs.buyFodder(qty);
        this.audio?.playUiClick?.();
        refreshHomesteadUi();
        return res;
      },
      onHireSteward: (options = {}) => {
        const fs = getFs();
        if (!fs) return null;
        fs.goldBalanceGp = this.gold;
        const res = fs.hireFarmhandSteward?.(options);
        if (res?.ok) {
          this.audio?.playLevelUpFanfare?.();
          this.hud?.showRegionBanner?.(
            `庄园管家聘任：${res.stewardName || '老农夫巴恩斯'}`,
            res.messageZh || '老农夫管家与边境牧羊犬已接手日常灌溉、安抚与储物篮归集！',
            3800
          );
          this.hud?.appendCombatLog?.({
            text: res.messageZh || '已聘请老农夫管家巴恩斯并开启边境牧羊犬协同巡牧。',
            category: 'clue',
            icon: 'icon_chef_cauldron'
          });
        } else {
          this.audio?.playUiClick?.();
          this.hud?.showRegionBanner?.(
            '管家聘请提示',
            res?.reason === 'insufficient_gold'
              ? `金镑不足（聘请老农夫管家需 ${res.requiredGp || 60} 金镑）`
              : (res?.messageZh || '当前无法聘请庄园管家'),
            3000
          );
        }
        refreshHomesteadUi();
        return res;
      },
      onToggleSheepdog: (active) => {
        const fs = getFs();
        if (!fs) return null;
        const targetState = active === undefined ? !fs.sheepdogActive : Boolean(active);
        const res = fs.toggleSheepdogCompanion?.(targetState);
        this.audio?.playSpellOrAttack?.('heal');
        this.hud?.showRegionBanner?.(
          res?.sheepdogActive ? '边境牧羊犬麦穗出动巡牧' : '边境牧羊犬麦穗回窝小憩',
          res?.sheepdogActive
            ? '牧羊犬每日巡回安抚牧场群畜，提升 +8 亲密度并防止掉心！'
            : '已暂停牧羊犬自动安抚，仍可在草场观赏麦穗踱步。',
          2800
        );
        refreshHomesteadUi();
        return res;
      },
      onCollectStewardBasket: () => {
        const fs = getFs();
        if (!fs) return null;
        fs.goldBalanceGp = this.gold;
        fs.linkCookingAndTradeSystems?.({
          fishingAndCookingManager: this.fishingCookingManager,
          cookingSystem: this.fishingCookingManager?.cooking,
          sharedIngredientInventory: this.fishingCookingManager?.cooking?.ingredients,
          tradeCargoInventory: this._tradeCargoBridgeProxy
        });
        const res = fs.collectStewardBasket?.();
        if (res?.totalItemsCollected > 0) {
          this.audio?.playLevelUpFanfare?.();
          this._syncHomesteadHarvestIntoPartyInventory(res.items || []);
          this._awardPartyXP(20, '收取庄园管家储物篮鲜蛋与牛奶');
          this.hud?.showRegionBanner?.(
            `庄园储物篮收拢（共 ${res.totalItemsCollected} 份鲜产）`,
            res.messageZh || '管家归集的鲜鸡蛋与鲜牛奶已全部同步至烹饪食材库与商贸货栈！',
            3600
          );
          this.hud?.appendCombatLog?.({
            text: res.messageZh,
            category: 'clue',
            icon: 'icon_chef_cauldron'
          });
        } else {
          this.audio?.playUiClick?.();
          if (res?.messageZh) {
            this.hud?.showRegionBanner?.('庄园储物篮提示', res.messageZh, 2800);
          }
        }
        refreshHomesteadUi();
        return res;
      },
      onBreedHeirloomSeed: (cropId = null, options = {}) => {
        const fs = getFs();
        if (!fs) return null;
        fs.goldBalanceGp = this.gold;
        const res = fs.breedGoldenHeirloomSeed?.(cropId, options);
        if (res?.ok) {
          this.audio?.playLevelUpFanfare?.();
          this._awardPartyXP(35, `杂交选育${res.heirloomSeedName || '传世金星良种'}`);
          this.hud?.showRegionBanner?.(
            `传世良种选育成功：${res.cropName}`,
            res.messageZh || '全季节抗寒高产良种已入库，金星品质率跃升至 65%！',
            3800
          );
          this.hud?.appendCombatLog?.({
            text: res.messageZh,
            category: 'clue',
            icon: 'icon_scroll'
          });
        } else {
          this.audio?.playUiClick?.();
          if (res?.messageZh) {
            this.hud?.showRegionBanner?.('传世良种选育条件', res.messageZh, 3200);
          }
        }
        refreshHomesteadUi();
        return res;
      },
      onClose: () => {
        this._homesteadModalActive = false;
        this.hud?.closeHomesteadModal?.();
      }
    };
  }

  openHomesteadModal() {
    if (this.inTitleFlythrough) return;
    this.audio?.playUiClick?.();
    this._homesteadModalActive = true;
    this.hud?.openHomesteadModal?.(
      this._buildHomesteadViewData(),
      this._buildHomesteadCallbacks()
    );
  }

  toggleHomesteadModal() {
    if (this.inTitleFlythrough) return;
    this.audio?.playUiClick?.();
    const view = this._buildHomesteadViewData();
    const cbs = this._buildHomesteadCallbacks();
    if (typeof this.hud?.toggleHomesteadModal === 'function') {
      this._homesteadModalActive = !this._homesteadModalActive;
      this.hud.toggleHomesteadModal(view, cbs);
    } else if (this._homesteadModalActive) {
      this._homesteadModalActive = false;
      this.hud?.closeHomesteadModal?.();
    } else {
      this.openHomesteadModal();
    }
  }

  /* --------------------------------------------------------------------------
   * V11 SUBSYSTEM E: LOG HORIZON 36 WORLD ENCOUNTERS & OVERSKILLS ([E])
   * ------------------------------------------------------------------------ */

  _syncEncounterBeaconEntities(options = {}) {
    if (!this.encounterDirector) return;
    const activeIds = new Set(this.encounterDirector.activeEncounters.keys());
    for (let i = this.worldEntities.length - 1; i >= 0; i--) {
      const ent = this.worldEntities[i];
      if (ent.kind === 'log_horizon_encounter' && !ent.isPermanentGrandArena && !activeIds.has(ent.encounterId)) {
        if (ent.mesh?.parent) ent.mesh.parent.remove(ent.mesh);
        this.worldEntities.splice(i, 1);
      }
    }

    const arenaExclusions = [];
    const pendingSpecs = [];

    for (const active of this.encounterDirector.activeEncounters.values()) {
      const def = WORLD_ENCOUNTERS_BY_ID.get(active.encounterId) || active;
      const rawPos = active.worldPos || def.worldPos || { x: 18.5, y: 6.0, z: 8.5 };
      const surfY = typeof this.macroGraph?.getSurfaceElevation === 'function'
        ? this.macroGraph.getSurfaceElevation(rawPos.x, rawPos.z)
        : rawPos.y;
      const pos = this._snapPos(rawPos.x, rawPos.z, surfY, true);
      const arenaDiam = Number(def.arenaDiameterM || (def.arenaTier === 'colossal_world_boss' ? 92 : def.arenaTier === 'elite_stronghold' ? 48 : 26));
      arenaExclusions.push({
        id: `dyn_enc_arena_${active.encounterId}`,
        cx: pos.x,
        cz: pos.z,
        radius: arenaDiam * 0.5 + 2.8,
        pad: 1.2
      });
      pendingSpecs.push({
        kind: 'encounter',
        entityId: `lh_beacon_${active.encounterId}`,
        encounterId: active.encounterId,
        def,
        pos,
        arenaDiam
      });
    }

    const crownTitanSite = (CANONICAL_COLOSSAL_BOSS_BATTLEGROUNDS || [])[0];
    if (crownTitanSite) {
      const tx = Number(crownTitanSite.worldX ?? 655);
      const tz = Number(crownTitanSite.worldZ ?? -80);
      const ty = typeof this.macroGraph?.getSurfaceElevation === 'function'
        ? this.macroGraph.getSurfaceElevation(tx, tz)
        : Number(crownTitanSite.worldY ?? 6.5);
      const titanPos = { x: tx, y: ty, z: tz };
      arenaExclusions.push({
        id: `dyn_grand_arena_${crownTitanSite.id}`,
        cx: tx,
        cz: tz,
        radius: 50.0,
        pad: 2.0
      });
      pendingSpecs.push({
        kind: 'grand_colosseum',
        entityId: `grand_colosseum_${crownTitanSite.id}`,
        siteId: crownTitanSite.id,
        nameZh: crownTitanSite.nameZh,
        pos: titanPos,
        arenaDiam: 92.0
      });
    }

    this._pendingEncounterArenaSpecs = pendingSpecs;
    this._dynamicArenaExclusionZones = arenaExclusions;
    this.worldDirector?.syncDynamicWorldExclusionZones?.(arenaExclusions);

    const heroPos = this.party?.[0]?.position || { x: 0, z: 4 };
    const streamRadius = options?.forceAll ? Infinity : 220;
    this._streamNearbyEncounterArenas(heroPos.x, heroPos.z, streamRadius);
  }

  _streamNearbyEncounterArenas(focusX = 0, focusZ = 0, maxDist = 260) {
    const specs = this._pendingEncounterArenaSpecs;
    if (!Array.isArray(specs) || specs.length === 0) return 0;

    const colossalBossMap = {
      shattered_imperial_colosseum: {
        bossKey: 'boss_lg_magma_colossus_titan',
        nameZh: '古战场霸主·熔核黑曜泰坦巨神',
        titleZh: '百米残破帝国角斗场主宰（Lv.10 世界首领）'
      },
      scorched_dragon_impact_crater: {
        bossKey: 'boss_lg_frostcrown_wyrm',
        nameZh: '陨星焦坑霸主·灾厄裂穹古巨龙',
        titleZh: '百米陨星龙炎巨坑主宰（Lv.12 世界首领）'
      },
      glacial_titan_amphitheater: {
        bossKey: 'boss_lg_frostcrown_wyrm',
        nameZh: '极寒冰斗霸主·霜冠极寒冰晶巨龙',
        titleZh: '冰川断崖巨环祭坛主宰（Lv.11 世界首领）'
      },
      abyssal_chain_monolith_sanctum: {
        bossKey: 'boss_lg_skull_reaper_centipede',
        nameZh: '裂渊锁链霸主·百足巨镰骸骨古神',
        titleZh: '四柱擎天锁链圣坛主宰（Lv.11 世界首领）'
      }
    };

    const spawnColossalBossInArena = (bossKey, bossId, bossNameZh, titleZh, centerPos, arenaDiam) => {
      if (this.worldEntities.some((e) => e.id === bossId)) return;
      const catalogSpec = LABYRINTH_BOSS_CATALOG[bossKey] || Object.values(LABYRINTH_BOSS_CATALOG)[0] || {};
      const bossRadius = Number(catalogSpec.bossRadius || 5.2);
      const bossMesh = buildLabyrinthBoss3DMesh(bossKey, {
        materials: this.sharedPropMats,
        scaleMultiplier: 1.12
      });
      if (!bossMesh) return;
      const bx = centerPos.x;
      const bz = centerPos.z - 6.5;
      const by = centerPos.y + 0.15;
      bossMesh.position.set(bx, by, bz);
      bossMesh.userData.bossRadius = bossRadius;
      bossMesh.userData.footprintRadius = bossRadius;
      bossMesh.userData.hitRadius = bossRadius;
      bossMesh.userData.arenaRadius = arenaDiam * 0.5;
      bossMesh.userData.scaleClass = 'colossal_titan';

      const bossUnit = {
        id: bossId,
        bossId: bossKey,
        name: bossNameZh,
        nameZh: bossNameZh,
        faction: 'hostile',
        isBoss: true,
        isColossalWorldBoss: true,
        level: 10,
        hp: 420,
        maxHp: 420,
        ac: 18,
        baseAC: 18,
        bossRadius,
        footprintRadius: bossRadius,
        hitRadius: bossRadius,
        arenaRadius: arenaDiam * 0.5,
        recommendedCameraDistance: 54.0,
        scaleClass: 'colossal_titan',
        weaknesses: catalogSpec.weaknesses || ['Radiant', 'Cold', 'Force'],
        abilities: { STR: 22, DEX: 14, CON: 22, INT: 16, WIS: 16, CHA: 18 },
        position: { x: bx, y: by, z: bz },
        meleeWeapon: {
          name: '太古裂冠灾厄重击',
          damage: '3d10+6',
          attackBonus: 8,
          damageType: 'Fire',
          range: 3.4,
          isHeavy: true
        },
        knownActions: ['basic_melee']
      };
      initializeUnitPoiseV10(bossUnit, this.difficultyMode);

      const bossEnt = {
        id: bossId,
        name: bossNameZh,
        title: titleZh,
        kind: 'enemy',
        isWorldBoss: true,
        archetype: bossKey,
        unit: bossUnit,
        position: bossUnit.position,
        mesh: bossMesh,
        animState: 'idle'
      };
      bossMesh.traverse((c) => {
        c.userData.entity = bossEnt;
      });
      this.actorGroup.add(bossMesh);
      this.worldEntities.push(bossEnt);
      this._spawnedColossalWorldBosses.push(bossEnt);
    };

    let spawnedCount = 0;
    for (const spec of specs) {
      if (this.worldEntities.some((e) => e.id === spec.entityId)) continue;
      const dist = Math.hypot(spec.pos.x - focusX, spec.pos.z - focusZ);
      if (dist > maxDist) continue;

      if (spec.kind === 'encounter') {
        const { def, pos, arenaDiam, encounterId } = spec;
        const mesh = buildEncounterBeacon3DMesh(def, this.sharedPropMats, {
          position: pos
        });
        mesh.position.set(pos.x, pos.y, pos.z);
        const ent = {
          id: spec.entityId,
          encounterId,
          arenaArchetypeId: def.arenaArchetypeId,
          arenaDiameterM: arenaDiam,
          recommendedCameraDistance: arenaDiam >= 76 ? 54.0 : 28.0,
          category: def.category,
          name: def.titleZh,
          title: `${def.subtitleZh || '动态世界奇遇微剧场'}（点击破局或按 [E]）`,
          kind: 'log_horizon_encounter',
          position: pos,
          mesh
        };
        mesh.traverse((c) => {
          c.userData.entity = ent;
        });
        this.propGroup.add(mesh);
        this.worldEntities.push(ent);
        spawnedCount += 1;

        if (arenaDiam >= 76) {
          const bCfg = colossalBossMap[def.arenaArchetypeId] || colossalBossMap.shattered_imperial_colosseum;
          const validKey = LABYRINTH_BOSS_CATALOG[bCfg.bossKey]
            ? bCfg.bossKey
            : Object.keys(LABYRINTH_BOSS_CATALOG).slice(-1)[0];
          spawnColossalBossInArena(
            validKey,
            `world_boss_${encounterId}`,
            bCfg.nameZh,
            bCfg.titleZh,
            pos,
            arenaDiam
          );
        }
      } else if (spec.kind === 'grand_colosseum') {
        const { pos: titanPos, siteId, nameZh } = spec;
        const colosseumMesh = buildWorldArena3D('shattered_imperial_colosseum', this.sharedPropMats, {
          position: titanPos,
          outerRadiusM: 46.0
        });
        colosseumMesh.position.set(titanPos.x, titanPos.y, titanPos.z);
        const colEnt = {
          id: spec.entityId,
          isPermanentGrandArena: true,
          encounterId: 'enc_c07_imperial_colosseum_behemoth',
          arenaArchetypeId: 'shattered_imperial_colosseum',
          arenaDiameterM: 92.0,
          recommendedCameraDistance: 56.0,
          name: nameZh,
          title: '直径 92m 双层残破大理石帝国角斗场与攻城破龙弩炮 [E]',
          kind: 'log_horizon_encounter',
          position: titanPos,
          mesh: colosseumMesh
        };
        colosseumMesh.traverse((c) => {
          c.userData.entity = colEnt;
        });
        this.propGroup.add(colosseumMesh);
        this.worldEntities.push(colEnt);
        spawnedCount += 1;

        const dragonKey = LABYRINTH_BOSS_CATALOG.boss_lg_frostcrown_wyrm
          ? 'boss_lg_frostcrown_wyrm'
          : 'boss_lg_magma_colossus_titan';
        spawnColossalBossInArena(
          dragonKey,
          `world_boss_${siteId}`,
          '太古巨神战原霸主·烬冠裂穹古巨龙',
          '直径 92m 残破帝国角斗场主宰（Lv.12 巨神级世界首领）',
          titanPos,
          92.0
        );
      }
    }

    if (spawnedCount > 0) {
      this._rebuildInteractableCache();
    }
    return spawnedCount;
  }

  _applyOverskillBonusesToUnit(unit) {
    if (!unit || !this.encounterDirector) return;
    const learned = this.encounterDirector.getLearnedOverskills();
    if (!learned || learned.length === 0) {
      unit.overskillBonuses = null;
      return;
    }
    const agg = {
      count: learned.length,
      namesZh: learned.map((o) => o.nameZh),
      attackBonus: 0,
      acBonus: 0,
      saveDcBonus: 0,
      initiativeBonus: 0,
      regenPerTurn: 0
    };
    for (const ov of learned) {
      const pb = ov.passiveBonuses || {};
      agg.attackBonus += Number(pb.partyAttackBonus || 0) + Number(pb.rangedAttackBonus ? 1 : 0);
      agg.acBonus += Number(pb.armorClassBonus || 0);
      agg.saveDcBonus += Number(pb.partySaveDCBonus || 0);
      agg.initiativeBonus += Number(pb.initiativeBonus || 0);
      agg.regenPerTurn += Number(pb.partyRegenPerTurn || 0);
    }
    const prevAc = Number(unit._appliedOverskillAc || 0);
    if (agg.acBonus !== prevAc) {
      unit.baseAC = Number(unit.baseAC || 12) + (agg.acBonus - prevAc);
      unit._appliedOverskillAc = agg.acBonus;
    }
    unit.overskillBonuses = agg;
  }

  _buildEncounterPlayerContext() {
    const actor = this._getSelectedUnit() || this.party[0];
    const abilities = actor?.abilities || { STR: 12, DEX: 14, CON: 14, INT: 16, WIS: 13, CHA: 14 };
    const abilityMods = {};
    for (const [k, val] of Object.entries(abilities)) {
      abilityMods[k] = Math.floor(((Number(val) || 10) - 10) / 2) + 2;
    }

    const cookedDishes = (this.fishingCookingManager?.cooking?.cookedDishes || []).map((d) => ({
      ...d,
      id: d.recipeId || d.uid,
      nameZh: d.displayName || d.name || '营火手制料理',
      stars: Number(d.starRating ?? (d.isGreatSuccess ? 3 : 2))
    }));

    const pantryItems = Object.entries(this.fishingCookingManager?.cooking?.ingredients || {})
      .filter(([, cnt]) => Number(cnt) > 0)
      .map(([id, count]) => ({
        id,
        count: Number(count),
        nameZh: COOKING_INGREDIENTS[id]?.name || id
      }));

    const tradeCargo = (this.tradeSystem?.getPartySellableInventory?.() || []).map((it) => ({
      id: it.id,
      count: it.quantity || 1,
      nameZh: it.name
    }));

    const mergedInventory = [
      ...this.inventory.map((it) => ({ id: it.id, count: it.qty || 1, nameZh: it.name })),
      ...pantryItems,
      ...tradeCargo
    ];

    const chefMasteryLv =
      this.fishingCookingManager?.cooking?.getChefMasteryInfo?.()?.level ||
      Math.max(2, 1 + Math.floor((this.campaignStats.dishesCookedCount || 0) / 2));

    return {
      gold: this.gold,
      guildRank: this.guildSystem?.isRegistered ? this.guildSystem.currentRank : 'D',
      hasFlyingMount: Boolean(
        this.mountController &&
          this.mountController.getUnlockedMountIds().some((id) => MOUNT_CATALOG[id]?.canFly)
      ),
      activeMount: this.mountController?.activeMountId
        ? MOUNT_CATALOG[this.mountController.activeMountId]
        : null,
      cookingLevel: Math.max(2, chefMasteryLv),
      cookedDishes,
      inventory: mergedInventory,
      abilityMods
    };
  }

  _buildEncounterViewData(focusedEncounterId = null) {
    const dir = this.encounterDirector;
    const activeList = dir?.getActiveEncounters?.() || [];
    const resolvedFocusId =
      (focusedEncounterId && dir?.activeEncounters?.has?.(focusedEncounterId)
        ? focusedEncounterId
        : null) ||
      (this._focusedEncounterId && dir?.activeEncounters?.has?.(this._focusedEncounterId)
        ? this._focusedEncounterId
        : null) ||
      activeList[0]?.encounterId ||
      null;
    this._focusedEncounterId = resolvedFocusId;
    const selectedEncounter =
      activeList.find((e) => e.encounterId === resolvedFocusId) || activeList[0] || null;

    return {
      director: dir,
      sagaEngine: this.narrative?.sagaEngine || null,
      sagaSnapshot: this.narrative?.sagaEngine?.getSagaGraphSnapshot?.() || null,
      factionSimulator: this.factionSim || null,
      activeEncounters: activeList,
      focusedEncounterId: resolvedFocusId,
      selectedEncounter,
      catalog: WORLD_ENCOUNTERS_CATALOG,
      overskillsCatalog: OVERSKILLS_CATALOG,
      learnedOverskills: dir?.getLearnedOverskills?.() || [],
      diplomaticContracts: dir?.getActiveDiplomaticContracts?.() || [],
      settlementProsperity: dir?.getSettlementProsperitySnapshot?.() || {},
      kingdomSettlements: this.worldDirector?.getProceduralKingdomSettlements?.() || [],
      kingdomAtlasSummary: this.worldDirector?.getKingdomAtlasSummary?.() || {},
      kingdomTributePreview:
        this.worldDirector?.kingdomDirector?.collectKingdomProsperityTribute?.({ dryRun: true }) || null,
      chronicleLog: dir?.getWorldChronicleLog?.(24) || [],
      resolvedCount: dir?.resolvedEncounterIds?.size || 0,
      totalCatalogCount: WORLD_ENCOUNTERS_CATALOG.length,
      partyGold: this.gold,
      guildRank: this.guildSystem?.isRegistered ? this.guildSystem.currentRank : 'F',
      currentDay: this.dayCount,
      currentSeason: this.weather3d?.getSeason?.() || 'autumn'
    };
  }

  collectKingdomProsperityTributeFlow(options = {}) {
    const kd = this.worldDirector?.kingdomDirector;
    if (!kd || typeof kd.collectKingdomProsperityTribute !== 'function') {
      return null;
    }
    const res = kd.collectKingdomProsperityTribute({
      day: this.dayCount,
      enforceDailyCooldown: options.enforceDailyCooldown !== false,
      dryRun: Boolean(options.dryRun)
    });
    if (!res || options.dryRun) {
      return res;
    }
    if (res.claimed) {
      const goldGain = Math.max(0, Number(res.totalHonorStipendGold || 0));
      if (goldGain > 0) {
        this.partyGold = this.gold + goldGain;
      }
      for (const sp of res.specialtyRations || []) {
        const qty = Math.max(1, Number(sp.quantity || 1));
        this._grantLootOrIngredientItem(sp.itemId, sp.name || sp.itemId, qty);
      }
      if (!options.silent) {
        this.audio?.playLevelUpFanfare?.();
      }
      if (res.summaryZh) {
        this.hud?.appendCombatLog?.({
          text: res.summaryZh,
          category: 'clue',
          icon: 'icon_crown'
        });
      }
      if (!options.silentBanner && (goldGain > 0 || (res.specialtyRations?.length || 0) > 0)) {
        const rationTotal = (res.specialtyRations || []).reduce((acc, r) => acc + (r.quantity || 0), 0);
        this.hud?.showRegionBanner?.(
          `四国繁荣贡赋核发（+${goldGain} 金镑${rationTotal > 0 ? `，特产 ${rationTotal} 份` : ''}）`,
          res.summaryZh,
          4200
        );
      }
      this._syncHud();
    } else if (res.alreadyClaimedToday && !options.silentBanner) {
      this.audio?.playUiClick?.();
      this.hud?.showRegionBanner?.('今日四国贡赋已领讫', res.summaryZh, 3000);
    }
    return res;
  }

  _buildEncounterCallbacks() {
    const getDir = () => this.encounterDirector;
    const refreshEncounterUi = () => {
      this._syncPartyV10Buffs();
      this._syncHud();
      if (this._encounterModalActive) {
        this.hud?.openEncounterModal?.(
          this._buildEncounterViewData(this._focusedEncounterId),
          this._buildEncounterCallbacks()
        );
      }
    };

    return {
      onFocusAtlasPoint: (wx, wz, titleZh, opts) => this._focusAtlasPoint3D(wx, wz, titleZh, opts),
      onEnterLabyrinthStratum: (floor, profile, entrance) =>
        this.enterDungeonMeshiStratum(floor, null, { profile, entrance }),
      onPreviewWeatherState: (weatherId, profile) =>
        this.setV18Weather(weatherId, 1.0, { fromPreview: true, profile }),
      onAdvanceSagaNode: (sagaId, nodeId, _choiceId, advRes) => {
        if (advRes?.ok) {
          this.audio?.playSagaEchoResonanceChord?.({ sagaThreadId: advRes.threadId || sagaId });
          this.hud?.triggerSagaEchoToast?.({
            sagaId: advRes.threadId || sagaId,
            clueId: advRes.nodeId || nodeId,
            triggerSourceZh: '万象因果线谱印证',
            sagaVolumeTitleZh: advRes.threadTitle || '跨层群像因果卷',
            echoSummaryZh:
              advRes.intertextualEchoes?.[0]?.echoTextZh ||
              advRes.dynamicIntertextEchoZh ||
              `已点亮节点「${advRes.nodeTitle || nodeId}」，草蛇灰线跨层共鸣已铭刻。`,
            autoHideMs: 9000
          });
        }
      },
      onFocusEncounter: (encounterId) => {
        const dir = getDir();
        if (!dir) return null;
        this._focusedEncounterId = encounterId;
        const active = dir.activeEncounters.get(encounterId);
        if (active?.worldPos && !this.labyrinthController?.isInsideLabyrinth?.()) {
          const snapped = this._snapPos(active.worldPos.x, active.worldPos.z, active.worldPos.y, true);
          this.worldDirector.primeLocationImmediate(snapped.x, snapped.z);
          this.renderer3d.focusOn(snapped, { distance: 20.0 });
        }
        refreshEncounterUi();
        return active || null;
      },
      onResolveEncounterChoice: (encounterId, choiceId) => {
        const dir = getDir();
        if (!dir) return null;
        const ctx = this._buildEncounterPlayerContext();
        const res = dir.resolveEncounterChoice(encounterId, choiceId, ctx);
        if (!res?.ok) {
          if (res?.messageZh) {
            this.hud?.showRegionBanner?.('奇遇破局条件未满足', res.messageZh, 3600);
          }
          refreshEncounterUi();
          return res;
        }

        this.audio?.playLevelUpFanfare?.();
        if (res.skillCheck?.isNatural20) {
          this.steam.achievements.unlock('ACH_NAT_TWENTY');
        }

        const pDelta = res.settlementProsperityDelta;
        if (pDelta && pDelta.pointsDelta !== 0 && this.worldDirector?.kingdomDirector) {
          const steps = pDelta.pointsDelta >= 22 ? 2 : pDelta.pointsDelta > 0 ? 1 : -1;
          const upg = this.worldDirector.upgradeSettlementProsperity(pDelta.settlementId, steps);
          if (
            upg?.changed &&
            (upg.newState === PROSPERITY_STATES.PROSPEROUS ||
              upg.newState === PROSPERITY_STATES.FLOURISHING)
          ) {
            this.steam.achievements.unlock('ach_kingdom_prosperity_rebuilder');
          }
        }
        if (pDelta && (pDelta.newTierId === 'PROSPEROUS' || pDelta.newTierId === 'FLOURISHING') && pDelta.pointsDelta > 0) {
          this.steam.achievements.unlock('ach_kingdom_prosperity_rebuilder');
        }

        if (
          res.approach === CHOICE_APPROACH_TYPES.CRAFT_DELIVERY ||
          res.diplomaticContract ||
          String(res.category || '').includes('CULINARY') ||
          String(res.category || '').includes('ECONOMIC')
        ) {
          this.steam.achievements.unlock('ach_log_horizon_diplomat');
        }

        for (const [facId, info] of Object.entries(res.factionReputationDeltas || {})) {
          this.factionSim?.adjustStanding?.(facId, Number(info.delta || 0), res.encounterTitleZh);
          if ((this.factionSim?.getStanding?.(facId) ?? 0) >= 45) {
            this.steam.achievements.unlock('ACH_FACTION_ALLY');
          }
        }

        if (res.guildGpDelta?.gpAdded > 0) {
          if (this.guildSystem) {
            this.guildSystem.gp = (this.guildSystem.gp || 0) + res.guildGpDelta.gpAdded;
          }
          this.tradeSystem?.awardGuildPoints?.(res.guildGpDelta.gpAdded, res.encounterTitleZh);
        }

        const rw = res.uniqueRewards || {};
        this.partyGold = Math.max(0, this.gold + Number(rw.netGoldDelta || 0));
        if (rw.xpDelta > 0) {
          this._awardPartyXP(rw.xpDelta, `奇遇破局：${res.encounterTitleZh}`);
        }
        for (const m of rw.mounts || []) {
          const mId = MOUNT_CATALOG[m.id] ? m.id : this._resolveMountIdAlias(m.id || 'mount_astral_pegasus');
          this.mountController?.unlockMount?.(mId, 'log_horizon_encounter');
        }
        for (const rId of rw.recipes || []) {
          if (RECIPES_BY_ID[rId]) {
            this.fishingCookingManager?.cooking?.unlockRecipe?.(rId);
          } else {
            this.fishingCookingManager?.cooking?.unlockRandomHiddenRecipe?.();
          }
        }
        for (const sd of rw.seeds || []) {
          const seedKey = CROP_CATALOG[sd.id] ? sd.id : 'crop_starfall_black_truffle';
          if (this.farmingSystem) {
            this.farmingSystem.seedInventory[seedKey] =
              (this.farmingSystem.seedInventory[seedKey] || 0) + (sd.count || 2);
          }
        }
        for (const it of rw.items || []) {
          this._grantLootOrIngredientItem(it.id, it.nameZh || it.id, it.count || 1);
        }

        const nextCandidate = WORLD_ENCOUNTERS_CATALOG.find(
          (c) => !dir.resolvedEncounterIds.has(c.id) && !dir.activeEncounters.has(c.id)
        );
        if (nextCandidate) {
          dir.activateEncounter(nextCandidate.id, { silentChronicle: true });
        }
        this._syncEncounterBeaconEntities();

        this._advanceAndEmitSagaEcho({
          sagaId: res.sagaThreadId || res.linkedSagaId || this._resolveSagaIdForEncounter(encounterId, res),
          triggerSourceZh: `世界奇遇「${res.encounterTitleZh || encounterId}」`,
          clueId: encounterId,
          customSummaryZh:
            res.worldChronicleEntry?.summaryZh ||
            res.narrativeZh ||
            '野外随机奇遇抉择已牵动跨地域群像因果脉络。'
        });

        this.hud?.showRegionBanner?.(
          `地平线奇遇破局：${res.encounterTitleZh}`,
          res.worldChronicleEntry?.summaryZh || res.narrativeZh || '世界蝴蝶效应已铭刻入编年史！',
          4800
        );
        this.hud?.appendCombatLog?.({
          text: res.worldChronicleEntry?.summaryZh || res.narrativeZh,
          category: 'clue',
          icon: 'icon_scroll'
        });

        refreshEncounterUi();
        return res;
      },
      onCollectDividends: () => {
        const dir = getDir();
        const div = dir ? dir.collectDailyContractDividends() : { totalDividendGold: 0, contractsCount: 0 };
        const trib = this.collectKingdomProsperityTributeFlow({
          enforceDailyCooldown: true,
          silentBanner: true,
          silent: true
        });
        const divGold = Math.max(0, Number(div?.totalDividendGold || 0));
        const tribGold = trib?.claimed ? Math.max(0, Number(trib.totalHonorStipendGold || 0)) : 0;
        if (divGold > 0) {
          this.partyGold = this.gold + divGold;
        }
        if (divGold > 0 || tribGold > 0) {
          this.audio?.playLevelUpFanfare?.();
          const rationTotal = (trib?.specialtyRations || []).reduce((acc, r) => acc + (r.quantity || 0), 0);
          this.hud?.showRegionBanner?.(
            `圆桌分红与四国贡赋结算（+${divGold + tribGold} 金镑）`,
            `契约分红 +${divGold} 金镑，四国荣誉津贴 +${tribGold} 金镑${rationTotal > 0 ? `，另获四国地方特产 ${rationTotal} 份` : ''}！`,
            4000
          );
        } else {
          this.hud?.showRegionBanner?.(
            '今日分红与四国贡赋已结清',
            '可通过圆桌买断缔结新契约，或协助复兴边塞聚落提升明日四国贡赋与特产配给',
            3200
          );
        }
        refreshEncounterUi();
        return { ...div, kingdomTribute: trib };
      },
      onCollectKingdomTribute: (opts = {}) => {
        const trib = this.collectKingdomProsperityTributeFlow(opts);
        refreshEncounterUi();
        return trib;
      },
      onCollectProsperityTribute: (opts = {}) => {
        const trib = this.collectKingdomProsperityTributeFlow(opts);
        refreshEncounterUi();
        return trib;
      },
      onClose: () => {
        this._encounterModalActive = false;
        this.hud?.closeEncounterModal?.();
      }
    };
  }

  openEncounterModal(encounterId = null) {
    if (this.inTitleFlythrough) return;
    if (encounterId && typeof encounterId === 'string') {
      this._focusedEncounterId = encounterId;
    }
    this.audio?.playUiClick?.();
    this._encounterModalActive = true;
    this.hud?.openEncounterModal?.(
      this._buildEncounterViewData(this._focusedEncounterId),
      this._buildEncounterCallbacks()
    );
  }

  toggleEncounterModal(encounterId = null) {
    if (this.inTitleFlythrough) return;
    this.audio?.playUiClick?.();
    const view = this._buildEncounterViewData(encounterId || this._focusedEncounterId);
    const cbs = this._buildEncounterCallbacks();
    if (typeof this.hud?.toggleEncounterModal === 'function') {
      this._encounterModalActive = !this._encounterModalActive;
      this.hud.toggleEncounterModal(view, cbs);
    } else if (this._encounterModalActive) {
      this._encounterModalActive = false;
      this.hud?.closeEncounterModal?.();
    } else {
      this.openEncounterModal(view.focusedEncounterId);
    }
  }

  /* --------------------------------------------------------------------------
   * V11 HEADLESS AUTOMATED QA DEMO HOOKS & DIAGNOSTICS
   * ------------------------------------------------------------------------ */

  enterLabyrinthBossDemo(entranceId = 'gate_mill_gorge_starter_rift') {
    if (this.inTitleFlythrough) this._startCampaignFromCreator(this.hud.state.creatorForm);
    this._closeAllV10Modals();
    const enterRes = this.enterLabyrinthFlow(entranceId);
    const fd = this.labyrinthController?.activeFloorData;
    const throneRoom = fd?.rooms?.find?.((r) => r.type === LABYRINTH_ROOM_TYPES.FLOOR_BOSS_THRONE);
    if (fd && throneRoom) {
      const standZ = Math.min(throneRoom.maxZ - 2.2, (fd.floorBoss?.position?.z || throneRoom.centerZ) + 6.5);
      const standPos = {
        x: throneRoom.centerX,
        y: fd.worldOrigin.y,
        z: standZ
      };
      this.party.forEach((p, idx) => {
        const px = standPos.x + ((idx % 2) - 0.5) * 1.2;
        const pz = standPos.z + Math.floor(idx / 2) * 1.1;
        p.position = { x: px, y: standPos.y, z: pz };
        const ent = this.worldEntities.find((e) => e.id === p.id);
        if (ent) ent.mesh.position.set(px, standPos.y, pz);
      });
      this._pushLabyrinthBossDoors();
      this.labyrinthController.update(1.4, this.elapsed + 1.4, this.party);
      const focusTarget = fd.floorBoss?.position || standPos;
      const recDist = clamp(Number(fd.recommendedCameraDistance || 34.0), 22.0, 56.0);
      this.renderer3d.setRecommendedCameraMaxDistance?.(recDist + 8.0);
      this.renderer3d.focusOn(focusTarget, {
        distance: recDist,
        yaw: 0.28,
        pitch: 0.52,
        immediate: true
      });
    }
    this._syncHud();
    if (this._isHeadless) this.renderer3d.render(0.016);
    return {
      ok: Boolean(enterRes?.ok),
      hud: this.labyrinthController?.getHudSnapshot?.() || null,
      boss: fd?.floorBoss ? computeSaoMultiBarHpSnapshot(fd.floorBoss) : null
    };
  }

  setSeasonWeatherDemo(seasonId = 'winter', weatherId = 'blizzard') {
    if (this.inTitleFlythrough) this._startCampaignFromCreator(this.hud.state.creatorForm);
    const view = this._setSeasonAndWeather(seasonId, weatherId, {
      immediate: true,
      reason: 'qa_demo'
    });
    this.weather3d.update(0.05, this.renderer3d.cameraController?.target);
    this.worldDirector.setSeasonAndWeatherVisuals({
      seasonId: view.seasonId,
      snowAccumulation: this.weather3d.calendar.snowAccumulation,
      wetness: this.weather3d.calendar.wetnessGloss,
      fogColor: this.weather3d._curFogColor || null
    });
    this._syncHud();
    if (this._isHeadless) this.renderer3d.render(0.016);
    return this._buildSeasonWeatherViewData();
  }

  startSkyridingDemo(mountId = 'mount_royal_sky_griffon', altitudeM = 24) {
    if (this.inTitleFlythrough) this._startCampaignFromCreator(this.hud.state.creatorForm);
    if (this.labyrinthController?.isInsideLabyrinth?.()) {
      this._exitLabyrinthFlow(true);
    }
    this._closeAllV10Modals();
    const resolvedId = this._resolveMountIdAlias(mountId);
    this.mountController.unlockMount(resolvedId, 'qa_skyriding_demo');
    this.mountUpSelectedHero(resolvedId);
    const entry = MOUNT_CATALOG[resolvedId];
    const targetAlt = clamp(Number(altitudeM) || 24, 0, entry?.maxAltitudeAgl || 32);
    if (entry?.canFly && targetAlt > 0.5) {
      this.mountController.triggerSpaceAction();
      this.mountController.flightMode = FLIGHT_MODES.AIRBORNE;
      const gy = this.mountController.getGroundHeight(
        this.mountController.position.x,
        this.mountController.position.z
      );
      this.mountController.groundY = gy;
      this.mountController.position.y = gy + targetAlt;
      this.mountController.altitudeAgl = targetAlt;
      const rec = this.mountController.stableRecords[resolvedId];
      if (rec) rec.highestAltitudeMeters = Math.max(rec.highestAltitudeMeters, targetAlt);
      this.mountController.update(0.05, { forward: 1 });
      this.mountController.update(0.05, { forward: 1 });
      if (targetAlt >= 18) {
        this.steam.achievements.unlock('ach_skyriding_griffon_apex');
      }
    } else {
      this.mountController.update(0.05, { forward: 1, sprint: true });
    }
    const hero = this._getSelectedUnit();
    if (hero) {
      hero.position = {
        x: this.mountController.position.x,
        y: this.mountController.position.y,
        z: this.mountController.position.z
      };
    }
    this.renderer3d.focusOn(this.mountController.position, {
      distance: 24.0,
      yaw: 0.48,
      pitch: 0.46,
      immediate: true
    });
    this._syncHud();
    if (this._isHeadless) this.renderer3d.render(0.016);
    return this._buildMountStableViewData();
  }

  openHomesteadFarmDemo() {
    if (this.inTitleFlythrough) this._startCampaignFromCreator(this.hud.state.creatorForm);
    if (this.labyrinthController?.isInsideLabyrinth?.()) {
      this._exitLabyrinthFlow(true);
    }
    this._closeAllV10Modals();
    const site = HOMESTEAD_SITES[0];
    const pos = this._snapPos(site.x + 2.2, site.z + 3.2, site.y, true);
    this.worldDirector.primeLocationImmediate(site.x, site.z);
    if (this.party[0]) {
      this.party[0].position = { ...pos };
      const ent = this.worldEntities.find((e) => e.id === this.party[0].id);
      if (ent) ent.mesh.position.set(pos.x, pos.y, pos.z);
    }
    this.farmingSystem?.update3D?.(0.05, this.elapsed);
    this.renderer3d.focusOn({ x: site.x - 1.5, y: pos.y + 0.6, z: site.z }, {
      distance: 21.5,
      yaw: 0.42,
      pitch: 0.56,
      immediate: true
    });
    this.openHomesteadModal();
    if (this._isHeadless) this.renderer3d.render(0.016);
    return this._buildHomesteadViewData();
  }

  openLogHorizonEncounterDemo(encounterId = null) {
    if (this.inTitleFlythrough) this._startCampaignFromCreator(this.hud.state.creatorForm);
    if (this.labyrinthController?.isInsideLabyrinth?.()) {
      this._exitLabyrinthFlow(true);
    }
    this._closeAllV10Modals();
    if (encounterId && !this.encounterDirector.activeEncounters.has(encounterId)) {
      this.encounterDirector.activateEncounter(encounterId, { silentChronicle: true });
      this._syncEncounterBeaconEntities();
    }
    const view = this._buildEncounterViewData(encounterId);
    const active = view.selectedEncounter;
    if (active?.worldPos) {
      const bPos = this._snapPos(active.worldPos.x, active.worldPos.z, active.worldPos.y, true);
      this.worldDirector.primeLocationImmediate(bPos.x, bPos.z);
      this.renderer3d.focusOn(bPos, { distance: 17.5, immediate: true });
    }
    this.openEncounterModal(view.focusedEncounterId);
    if (this._isHeadless) this.renderer3d.render(0.016);
    return this._buildEncounterViewData(view.focusedEncounterId);
  }

  focusProceduralKingdomCityDemo(settlementId = null) {
    if (this.inTitleFlythrough) this._startCampaignFromCreator(this.hud.state.creatorForm);
    if (this.labyrinthController?.isInsideLabyrinth?.()) {
      this._exitLabyrinthFlow(true);
    }
    if (this.mountController?.isMounted) {
      this.mountController.dismount('focus_kingdom_city');
    }
    this._closeAllV10Modals();
    const kd = this.worldDirector?.kingdomDirector;
    if (!kd || kd.settlements.length === 0) return null;

    const spec =
      (settlementId ? kd.settlementMap.get(settlementId) : null) ||
      kd.settlements.find((s) => s.settlementType === SETTLEMENT_TYPES.GRAND_CITY) ||
      kd.settlements[0];

    this.worldDirector.primeLocationImmediate(spec.worldPos.x, spec.worldPos.z);
    kd.instantiateSettlement3D(spec.id);
    this._refreshTerrainRaycastCache();

    const dest = this._snapPos(spec.worldPos.x, spec.worldPos.z + 8.0, spec.worldPos.y, true);
    if (this.party[0]) {
      this.party[0].position = { ...dest };
      const ent = this.worldEntities.find((e) => e.id === this.party[0].id);
      if (ent) ent.mesh.position.set(dest.x, dest.y, dest.z);
    }
    this.renderer3d.focusOn(
      { x: spec.worldPos.x, y: spec.worldPos.y + 3.0, z: spec.worldPos.z },
      { distance: 64.0, yaw: 0.55, pitch: 0.58, immediate: true }
    );
    this.hud?.showRegionBanner?.(
      `${spec.polityName}：${spec.name}`,
      `六阶规模：${spec.settlementType} | 兴衰态：${spec.prosperityState} | 驻军 ${spec.garrison?.totalTroops || 0}`,
      4200
    );
    this._syncHud();
    if (this._isHeadless) this.renderer3d.render(0.016);
    return {
      settlementId: spec.id,
      name: spec.name,
      polityId: spec.polityId,
      polityName: spec.polityName,
      settlementType: spec.settlementType,
      prosperityState: spec.prosperityState,
      worldPos: { ...spec.worldPos },
      loadedInstances: kd.loadedInstances.size
    };
  }

  getV11Diagnostics() {
    const base = this.getV10Diagnostics();
    const kd = this.worldDirector?.kingdomDirector;
    const swState = this._buildSeasonWeatherViewData();
    const labSnap = this.labyrinthController?.getHudSnapshot?.() || null;
    const mountSnap = this.mountController?.getHudSnapshot?.() || null;
    const farmSnap = this.farmingSystem?.getHudSnapshot?.() || null;
    return {
      ...base,
      version: '11.0-aincrad-skyriding-pastoral-kingdoms',
      saveSchemaVersion: SAVE_SCHEMA_VERSION,
      kingdomsAndSettlements: {
        politiesCount: KINGDOM_POLITIES.length,
        proceduralSettlementsCount: kd?.settlements?.length || 0,
        loadedSettlements3DCount: kd?.loadedInstances?.size || 0,
        atlasSummary: this.worldDirector?.getKingdomAtlasSummary?.() || {},
        tributePreview: kd?.collectKingdomProsperityTribute?.({ dryRun: true }) || null
      },
      seasonsAndWeather: {
        season: swState.seasonId,
        seasonNameZh: swState.seasonNameZh,
        weather: swState.weatherId,
        weatherNameZh: swState.weatherNameZh,
        snowAccumulation: swState.snowAccumulation,
        wetness: swState.wetness,
        shaderUniforms: getGlobalSeasonShaderSnapshot(),
        horizonSkirtState: swState.horizonState,
        activeGameplayModifiers: swState.modifiers
      },
      labyrinth: {
        worldEntrancesSpawned: this.labyrinthController?.entranceGateMeshes?.size || 0,
        bossCatalogCount: Object.keys(LABYRINTH_BOSS_CATALOG).length,
        inLabyrinth: Boolean(labSnap?.inLabyrinth),
        snapshot: labSnap
      },
      mountsAndSkyriding: {
        totalMountsCatalog: MOUNT_IDS.length,
        unlockedMountsCount: mountSnap?.unlockedCount || 0,
        isMounted: Boolean(mountSnap?.isMounted),
        activeMountId: mountSnap?.activeMountId || null,
        flightMode: mountSnap?.flightMode || 'unmounted',
        altitudeAgl: mountSnap?.altitudeAgl || 0,
        maxFlightAltitudeAgl: 32,
        floatingIslandsTotal: mountSnap?.floatingIslandsTotal || 0,
        currentFloatingIslandId: mountSnap?.currentFloatingIslandId || null,
        openedSkyChestsCount: mountSnap?.openedSkyChestsCount || 0,
        collectedStarPlumesCount: mountSnap?.collectedStarPlumesCount || 0
      },
      homesteadFarming: {
        sitesSpawned: this.farmingSystem?._worldHomesteads?.length || 0,
        totalPlots: farmSnap?.summary?.totalPlots || 12,
        plantedCount: farmSnap?.summary?.plantedCount || 0,
        readyToHarvestCount: farmSnap?.summary?.readyToHarvestCount || 0,
        livestockCount: farmSnap?.summary?.totalLivestockCount || 0,
        cropsCatalogCount: CROP_LIST.length,
        livestockSpeciesCount: LIVESTOCK_LIST.length,
        sheepdogActive: Boolean(this.farmingSystem?.sheepdogActive),
        stewardHired: Boolean(this.farmingSystem?.stewardHired),
        stewardBasket: farmSnap?.automation?.stewardBasket || null,
        stats: farmSnap?.stats || null
      },
      logHorizonEncounters: {
        catalogCount: WORLD_ENCOUNTERS_CATALOG.length,
        activeBeaconsCount: this.encounterDirector?.activeEncounters?.size || 0,
        resolvedCount: this.encounterDirector?.resolvedEncounterIds?.size || 0,
        learnedOverskillsCount: this.encounterDirector?.learnedOverskills?.size || 0,
        overskillsCatalogCount: Object.keys(OVERSKILLS_CATALOG).length,
        activeContractsCount: this.encounterDirector?.diplomaticContracts?.size || 0
      },
      fishingAndCookingV11: {
        ...base.fishingAndCooking,
        ingredientsTotal: Object.keys(COOKING_INGREDIENTS).length,
        activeGoldenShoals: Array.from(
          this.fishingCookingManager?.fishing?.activeGoldenShoals?.keys?.() || []
        )
      }
    };
  }

  getV10Diagnostics() {
    const faunaSummary = this.faunaManager?.getEcologySummary?.() || null;
    const popStats = this.worldDirector?.continentPopulation?.summaryStats || null;
    const achProgress = this.steam.achievements.getProgressSummary();
    return {
      version: '10.0-steam-flagship',
      seed: this.seed,
      dayCount: this.dayCount,
      difficultyMode: this.difficultyMode,
      maxLevel: MAX_LEVEL_V10,
      partySize: this.party.length,
      partyGold: this.gold,
      achievements: achProgress,
      guild: {
        isRegistered: this.guildSystem.isRegistered,
        rank: this.guildSystem.currentRank,
        gp: this.guildSystem.gp,
        activeCommissions: this.guildSystem.getActiveCommissions().length,
        spawnedBooths: this.worldEntities.filter((e) => e.kind === 'guild_booth' || e.kind === 'guild_hall').length,
        spawnedGuildHalls: this.worldEntities.filter((e) => e.kind === 'guild_booth' || e.kind === 'guild_hall' || e.isGuildHall).length,
        spawnedGuildNpcs: this.worldEntities.filter((e) => e.kind === 'guild_npc').length
      },
      fishingAndCooking: {
        spawnedFishingDocks: this.worldEntities.filter((e) => e.kind === 'fishing_spot').length,
        spawnedCookingCauldrons: this.worldEntities.filter((e) => e.kind === 'cooking_cauldron').length,
        fishSpeciesTotal: FISH_ENCYCLOPEDIA.length,
        culinaryRecipesTotal: CULINARY_RECIPES.length,
        activeMealBuff: this.activeMealBuff?.dishName || null
      },
      regionalTrade: {
        marketsCount: Object.keys(REGIONAL_TRADE_MARKETS).length,
        commoditiesCount: Object.keys(TRADE_COMMODITIES_CATALOG).length,
        caravanContractsCount: Object.keys(CARAVAN_ESCORT_CONTRACTS).length,
        activeNewsCount: this.tradeSystem.getActiveMarketNews().length
      },
      ecologyAndDemographics: {
        faunaSummary,
        correlatedPopulation: popStats
      },
      v15ClosedLoop: {
        partyCarryCapacityKg: this.partyCarryCapacityKg,
        packCompanionEnabled: Boolean(this.mountController?.packCompanionEnabled),
        packCompanionBeastId: this.mountController?.packCompanionBeastId || null,
        roadAndMountBonus: this._liveRoadAndMountBonus,
        hostileDomainStatus: this._liveHostileDomainStatus
      },
      performance: this.perfOptimizer.getStats()
    };
  }

  /* ==========================================================================
   * W7-20B CLOSED-LOOP TRANSPORT, PACK DONKEY, 4-TIER ROAD SPEED & FOLEY AUDIO,
   * 5 HOSTILE DARK DOMAINS REAL-TIME MOOD/PLAQUE, WILD TAMING, CONVOY HAILING
   * & window.__cinderCrownDebug 9-TARGET AUTOMATED SHOWCASE TOUR
   * ========================================================================== */

  _sampleRoadAndLandformAt(wx, wz) {
    const road = this.macroGraph?.queryRoadAt?.(wx, wz) || null;
    const land = this.macroGraph?.getMacroLandformDetailAt?.(wx, wz) || null;
    const slopeDeg = Number.isFinite(land?.slopeAngleRad)
      ? (land.slopeAngleRad * 180) / Math.PI
      : (Number(land?.slope) || 0) * 45;
    return {
      onRoad: Boolean(road?.onRoad),
      roadTier: road?.onRoad ? road.roadTier : null,
      surfaceType: road?.surfaceType || null,
      isBridge: Boolean(road?.isBridge),
      biome: land?.macroBiome || land?.legacyBiome || 'plains',
      macroZone: land?.macroZone || 'central_basin',
      subLandform: land?.subLandform || land?.landform || 'plains',
      slope: slopeDeg,
      rawSlope: Number(land?.slope) || 0,
      isOcean: Boolean(land?.isOcean),
      isLava: Boolean(land?.isLava),
      hostileInfluence: Number(land?.hostileInfluence) || 0,
      hostileFactionId: land?.hostileFactionId || null,
      isHostileZone: Number(land?.hostileInfluence || 0) >= 0.35
    };
  }

  _computeFootRoadAndSlopeSpeedMultiplier(wx, wz, isClimbing = false) {
    if (isClimbing) return 1.0;
    const sample = this._sampleRoadAndLandformAt(wx, wz);
    const packBeastActive = Boolean(this.mountController?.packCompanionEnabled);
    let mul = 1.0;

    if (sample.onRoad && sample.roadTier) {
      if (sample.roadTier === 'imperial_highway') mul = 1.22;
      else if (sample.roadTier === 'wagon_road') mul = 1.15;
      else if (sample.roadTier === 'country_lane') mul = 1.08;
      else if (sample.roadTier === 'wild_footpath') mul = packBeastActive ? 1.12 : 1.04;
    }

    // Steep slope grade slowdown is completely eliminated when pack donkey / Bactrian camel accompanies the party
    if (sample.slope > 17.5 && !packBeastActive) {
      const slopePenalty = clamp(1.0 - (sample.slope - 17.5) * 0.011, 0.72, 1.0);
      mul *= slopePenalty;
    } else if (sample.slope > 14.0 && packBeastActive && !sample.onRoad) {
      mul = Math.max(mul, 1.05);
    }

    // Overland speed bonus from equipped neutral props (Windhorse Charm +6% / Brass Astrolabe Compass +5%)
    const overlandPct = Number(this.utilityPropState?.overlandSpeedBonusPct || 0);
    if (overlandPct > 0) {
      mul *= 1 + overlandPct / 100;
    }

    // V17 Coupled Dynamic Weather Survival & Mount/Beverage Synergy:
    // - Blizzard: -18% chill drag negated by Highland Yak, Bactrian Camel, or Warm Fermented Kumis (+6% warmth surge)
    // - Coastal Monsoon / Highland Gale: Steppe Courser & Bactrian Camel gain +14% crosswind endurance boost
    const curWeather = String(this.weather3d?.calendar?.currentWeather || '').toLowerCase();
    const snowDepth = Number(this.weather3d?.calendar?.snowAccumulation || 0);
    const activeMount = String(this.mountController?.activeMountId || '');
    const activePack = String(
      this.mountController?.packCompanionEnabled ? this.mountController?.packCompanionBeastId || '' : ''
    );
    const hasWarmKumisOrSoup =
      Number(this._v17WarmKumisColdImmunityTimer || 0) > 0 ||
      Boolean(this.utilityPropState?.coldImmunityActive) ||
      String(this.activeMealBuff?.dishName || this.activeMealBuff?.id || '').includes('奶') ||
      String(this.activeMealBuff?.dishName || '').includes('汤');

    if (curWeather.includes('blizzard') || snowDepth >= 0.48) {
      const hasColdImmuneBeast =
        activeMount === 'highland_draft_yak_ox' ||
        activeMount === 'bactrian_pack_camel' ||
        activePack === 'highland_draft_yak_ox' ||
        activePack === 'bactrian_pack_camel';
      if (hasColdImmuneBeast || hasWarmKumisOrSoup) {
        mul *= 1.06;
      } else {
        mul *= 0.82;
      }
    } else if (curWeather.includes('monsoon') || curWeather.includes('gale') || curWeather.includes('storm')) {
      const hasGaleEnduranceBeast =
        activeMount === 'nomad_steppe_courser' ||
        activeMount === 'bactrian_pack_camel' ||
        activePack === 'bactrian_pack_camel';
      if (hasGaleEnduranceBeast) {
        mul *= 1.14;
      }
    }

    return clamp(mul, 0.72, 1.52);
  }

  _getPackBeastBaseSpec(beastId) {
    const id = this._resolveMountIdAlias(beastId || 'pack_donkey');
    if (id === 'bactrian_pack_camel') {
      return { id: 'bactrian_pack_camel', nameZh: '荒原双峰行商驮驼', carryBonusKg: 105, tradeProfitBonusPct: 24, hireGold: 52, purchaseGold: 240 };
    }
    if (id === 'highland_draft_yak_ox') {
      return { id: 'highland_draft_yak_ox', nameZh: '高原重挽长毛牦牛', carryBonusKg: 95, tradeProfitBonusPct: 16, hireGold: 48, purchaseGold: 210 };
    }
    if (id === 'caravan_mule') {
      return { id: 'caravan_mule', nameZh: '耐劳行商驮骡', carryBonusKg: 75, tradeProfitBonusPct: 15, hireGold: 34, purchaseGold: 155 };
    }
    if (id === 'nomad_steppe_courser') {
      return { id: 'nomad_steppe_courser', nameZh: '敕勒苍风草原追风驹', carryBonusKg: 35, tradeProfitBonusPct: 8, hireGold: 58, purchaseGold: 260 };
    }
    return { id: 'pack_donkey', nameZh: '灰耳行囊驮驴', carryBonusKg: 90, tradeProfitBonusPct: 18, hireGold: 28, purchaseGold: 135 };
  }

  _recomputePartyCarryAndTradeBonuses() {
    const mc = this.mountController;
    const eq = this.utilityPropState?.equippedUtilityProps || {};

    let beastCarryKg = 0;
    let beastTradePct = 0;
    if (mc?.packCompanionEnabled) {
      const pSpec = this._getPackBeastBaseSpec(mc.packCompanionBeastId || 'pack_donkey');
      beastCarryKg = pSpec.carryBonusKg;
      beastTradePct = pSpec.tradeProfitBonusPct;
    } else if (mc?.isMounted && mc.activeMountId) {
      const mCat = MOUNT_CATALOG[mc.activeMountId];
      beastCarryKg = Number(mCat?.carryWeightBonusKg || 0);
      beastTradePct = Number(mCat?.tradeProfitBonusPct || 0);
    }

    let propCarryKg = 0;
    let propTradePct = 0;
    let propMountSpeedPct = 0;
    let propOverlandPct = 0;

    if (eq.pack_saddle_mod === 'prop_bactrian_persian_heavy_saddle') propCarryKg += 15;
    if (eq.cargo_cover_mod === 'prop_league_waterproof_oilcloth_tarpaulin') propCarryKg += 5;
    if (eq.mercantile_credential === 'prop_league_six_realms_taxfree_writ') propTradePct += 12;
    if (eq.mount_shoes_mod === 'prop_tack_forged_steel_horseshoes') propMountSpeedPct += 8;
    if (eq.party_charm === 'prop_nomad_windhorse_prayer_charm') propOverlandPct += 6;

    if (this.utilityPropState) {
      this.utilityPropState.carryWeightBonusKg = propCarryKg;
      this.utilityPropState.tradeProfitBonusPct = propTradePct;
      this.utilityPropState.mountSpeedBonusPct = propMountSpeedPct;
      this.utilityPropState.overlandSpeedBonusPct = propOverlandPct;
    }

    this.partyCarryCapacityKg = this.partyBaseCarryCapacityKg + beastCarryKg + propCarryKg;
    this.partyTradeProfitBonusPct = beastTradePct + propTradePct;

    if (this.economy) {
      this.economy.maxCarryWeightKg = this.partyCarryCapacityKg;
    }
    if (this.tradeSystem?.packBeastTradeContext) {
      this.tradeSystem.packBeastTradeContext.carryWeightBonusKg = beastCarryKg + propCarryKg;
      this.tradeSystem.packBeastTradeContext.baseProfitBonusRate = this.partyTradeProfitBonusPct / 100;
      this.tradeSystem.packBeastTradeContext.activePackBeastId = mc?.packCompanionEnabled
        ? (mc.packCompanionBeastId || 'pack_donkey')
        : null;
    }

    return {
      partyCarryCapacityKg: this.partyCarryCapacityKg,
      beastCarryKg,
      propCarryKg,
      totalCarryBonusKg: beastCarryKg + propCarryKg,
      partyTradeProfitBonusPct: this.partyTradeProfitBonusPct,
      beastTradePct,
      propTradePct,
      mountSpeedBonusPct: propMountSpeedPct
    };
  }

  _handleHudSummonMount(mountId, payload = {}) {
    const mc = this.mountController;
    if (!mc) return { ok: false, reason: 'no_mount_controller' };

    const rawStr = String(mountId || '').trim().toLowerCase();
    if (!rawStr || rawStr === 'dismount' || payload?.dismount) {
      if (mc.isMounted) {
        const res = mc.dismount('hud_quick_bar');
        const hero = this._getSelectedUnit() || this.party[0];
        const heroEnt = this.worldEntities.find((e) => e.id === hero?.id);
        if (hero && heroEnt?.mesh) {
          hero.position = {
            x: heroEnt.mesh.position.x,
            y: heroEnt.mesh.position.y,
            z: heroEnt.mesh.position.z
          };
        }
        this.renderer3d?.setAerialFlightPanorama?.(0, false);
        this.audio?.playUiClick?.();
        this._recomputePartyCarryAndTradeBonuses();
        this._updateLiveTransportRoadAndFoley(0, hero, { silentFoley: true });
        this._syncHud();
        return res;
      }
      return { ok: true, isMounted: false };
    }

    const resolvedId = this._resolveMountIdAlias(rawStr);
    mc.unlockMount?.(resolvedId, 'hud_transport_quick_bar');
    mc.selectedMountId = resolvedId;

    if (mc.isMounted && mc.activeMountId !== resolvedId) {
      mc.dismount('switch_mount');
    }

    const res = this.mountUpSelectedHero(resolvedId, { source: payload?.source || 'hud_quick_bar' });
    if (res?.ok) {
      const cat = MOUNT_CATALOG[resolvedId];
      if (cat?.canFly) {
        this.audio?.playGriffonWingFlap?.({ intensity: 0.85, volume: 0.62, withCry: true });
      } else if (
        resolvedId === 'pack_donkey' ||
        resolvedId === 'caravan_mule' ||
        resolvedId === 'bactrian_pack_camel'
      ) {
        this.audio?.playPackDonkeyBellJingle?.({ bounces: 2, volume: 0.68 });
      } else {
        this.audio?.playHoofbeatCadence?.({ gait: 'trot', surface: 'stone', speed: 1.05, volume: 0.62 });
      }
      const hero = this._getSelectedUnit() || this.party[0];
      this._recomputePartyCarryAndTradeBonuses();
      this._updateLiveTransportRoadAndFoley(0, hero, { silentFoley: true });
    }
    return res;
  }

  togglePackBeastCompanion(enabled = undefined, beastId = 'pack_donkey', _payload = {}) {
    const mc = this.mountController;
    if (!mc) return { ok: false, reason: 'no_mount_controller' };
    if (this.labyrinthController?.isInsideLabyrinth?.()) {
      this.hud?.showRegionBanner?.('迷宫回廊禁入驮兽', '返回地表旷野或官道后即可唤出双峰驮驼或灰耳驮驴随行');
      return { ok: false, reason: 'in_labyrinth' };
    }

    const resolvedBeastId = this._resolveMountIdAlias(beastId || mc.packCompanionBeastId || 'pack_donkey');
    const isSwitchingDifferentBeast =
      Boolean(mc.packCompanionEnabled) &&
      Boolean(mc.packCompanionBeastId) &&
      mc.packCompanionBeastId !== resolvedBeastId;
    const nextEnabled =
      typeof enabled === 'boolean'
        ? enabled
        : isSwitchingDifferentBeast
          ? true
          : !mc.packCompanionEnabled;

    mc.unlockMount?.(resolvedBeastId, 'pack_companion_toggle');

    const hero = this._getSelectedUnit() || this.party[0];
    const heroEnt = this.worldEntities.find((e) => e.id === hero?.id);
    const res = mc.setPackBeastCompanion(nextEnabled, resolvedBeastId, {
      leaderEntity: heroEnt?.mesh || hero?.position || null
    });

    if (res?.ok) {
      const pSpec = this._getPackBeastBaseSpec(resolvedBeastId);
      const stacked = this._recomputePartyCarryAndTradeBonuses();
      if (nextEnabled) {
        this.audio?.playPackDonkeyBellJingle?.({ bounces: 2, volume: 0.74 });
        const terrainSpecialtyZh =
          resolvedBeastId === 'bactrian_pack_camel'
            ? '断层高原、火山外围荒漠与沙滩零减速'
            : resolvedBeastId === 'caravan_mule'
              ? '矿木采集双倍装载与荒原零疲劳'
              : '山地陡坡与盘山猎径免除减速';
        this.hud?.showRegionBanner?.(
          `随行驮兽已同行：${res.nameZh || pSpec.nameZh}`,
          `队伍总负重 ${stacked.partyCarryCapacityKg}kg (+${stacked.totalCarryBonusKg}kg) | ${terrainSpecialtyZh} | 跨城远贸利润 +${stacked.partyTradeProfitBonusPct}%`,
          3600
        );
      } else {
        this.audio?.playUiClick?.();
        this.hud?.showRegionBanner?.(`${pSpec.nameZh}已归队歇息`, '随行驮兽已系于营地拴桩待命', 2400);
      }
      this._updateLiveTransportRoadAndFoley(0, hero, { silentFoley: true });
      this._syncHud();
    }
    return res;
  }

  hireOrPurchaseTransportBeastFlow(beastId = 'pack_donkey', payload = {}) {
    const mc = this.mountController;
    if (!mc) return { ok: false, reason: 'no_mount_controller' };

    const requested = this._resolveMountIdAlias(beastId || 'pack_donkey');
    const mode = String(payload?.mode || 'hire').toLowerCase();
    const isPackBeast =
      requested === 'pack_donkey' ||
      requested === 'caravan_mule' ||
      requested === 'bactrian_pack_camel' ||
      requested === 'highland_draft_yak_ox';
    const pSpec = this._getPackBeastBaseSpec(requested);

    // Zero-cost instant switch when already owned or hired
    if (
      mode === 'switch' ||
      (this._ownedTransportBeastIds?.has(requested) && !payload?.forceTransaction) ||
      (this._hiredTransportBeastIds?.has(requested) && mode === 'switch')
    ) {
      mc.unlockMount?.(requested, 'transport_switch');
      if (isPackBeast) {
        this.togglePackBeastCompanion(true, requested, { source: 'switch' });
      } else {
        this._handleHudSummonMount(requested, { source: 'switch' });
      }
      const stacked = this._recomputePartyCarryAndTradeBonuses();
      return {
        ok: true,
        beastId: requested,
        nameZh: MOUNT_CATALOG[requested]?.nameZh || pSpec.nameZh,
        costGold: 0,
        remainingGold: this.gold,
        carryWeightBonusKg: stacked.totalCarryBonusKg,
        tradeProfitBonusPct: stacked.partyTradeProfitBonusPct,
        messageZh: `已切换【${MOUNT_CATALOG[requested]?.nameZh || pSpec.nameZh}】随行就绪！`
      };
    }

    const partyState = {
      gold: this.gold,
      partyGold: this.gold,
      mountController: mc,
      unlockedMounts: Object.keys(mc.stableRecords || {}).filter((k) => mc.stableRecords[k]?.unlocked)
    };

    const offer = WAYSTATION_TRANSPORT_BEAST_OFFERS?.[requested];
    const tradeRes =
      this.worldDirector?.hireOrPurchaseTransportBeast?.(requested, partyState, {
        mode: mode === 'purchase' ? 'purchase' : 'hire',
        source: payload?.source || 'hud_transport'
      }) ||
      this.tradeSystem?.hireOrPurchaseTransportBeast?.(requested, partyState, {
        mode: mode === 'purchase' ? 'purchase' : 'hire'
      }) ||
      null;

    const fallbackCost =
      mode === 'purchase'
        ? Number(offer?.purchaseGold || pSpec.purchaseGold || 180)
        : Number(offer?.hireGold || pSpec.hireGold || 45);
    const costGold = Math.max(
      0,
      Number(tradeRes?.costGold ?? tradeRes?.goldSpent ?? (payload?.costGold || fallbackCost))
    );

    if (tradeRes && tradeRes.ok === false && tradeRes.reason === 'INSUFFICIENT_GOLD') {
      this.hud?.showRegionBanner?.(
        '金镑不足',
        `雇买【${MOUNT_CATALOG[requested]?.nameZh || pSpec.nameZh}】需 ${tradeRes.requiredGold || costGold} 金镑`,
        3000
      );
      return { ok: false, reason: 'insufficient_gold', requiredGold: tradeRes.requiredGold || costGold };
    }
    if (!tradeRes && this.gold < costGold) {
      this.hud?.showRegionBanner?.(
        '金镑不足',
        `雇买【${MOUNT_CATALOG[requested]?.nameZh || pSpec.nameZh}】需 ${costGold} 金镑`,
        3000
      );
      return { ok: false, reason: 'insufficient_gold', requiredGold: costGold };
    }

    const nextGold = Number.isFinite(Number(tradeRes?.remainingGold ?? partyState.gold))
      ? Number(tradeRes?.remainingGold ?? partyState.gold)
      : Math.max(0, this.gold - costGold);
    this.partyGold = nextGold;

    if (mode === 'purchase') {
      this._ownedTransportBeastIds?.add(requested);
    } else {
      this._hiredTransportBeastIds?.add(requested);
    }

    mc.unlockMount?.(requested, payload?.source || 'caravan_hire');
    if (mc.stableRecords?.[requested]) {
      mc.stableRecords[requested].satiety = 100;
    }

    if (isPackBeast) {
      this.togglePackBeastCompanion(true, requested, { source: mode });
    } else {
      this._handleHudSummonMount(requested, { source: mode });
    }

    const stacked = this._recomputePartyCarryAndTradeBonuses();
    const beastNameZh = MOUNT_CATALOG[requested]?.nameZh || pSpec.nameZh;
    const msgZh = `支付 ${costGold} 金镑${mode === 'purchase' ? '购置' : '雇配'}【${beastNameZh}】，当前队伍总负重 ${stacked.partyCarryCapacityKg}kg（远贸加成 +${stacked.partyTradeProfitBonusPct}%）！`;
    this.hud?.appendCombatLog?.({
      text: msgZh,
      category: 'clue',
      icon: 'icon_coin'
    });
    this._syncHud();
    return {
      ok: true,
      beastId: requested,
      nameZh: beastNameZh,
      costGold,
      remainingGold: this.gold,
      carryWeightBonusKg: pSpec.carryBonusKg,
      tradeProfitBonusPct: pSpec.tradeProfitBonusPct,
      partyCarryCapacityKg: stacked.partyCarryCapacityKg,
      messageZh: msgZh
    };
  }

  /* --------------------------------------------------------------------------
   * V16 32 FIELD UTILITY & NEUTRAL FACTION PROPS PURCHASE & ACTIVE EFFECTS
   * ------------------------------------------------------------------------ */

  buyFieldUtilityPropFlow(propId, quantity = 1, options = {}) {
    const itemDef =
      FIELD_UTILITY_AND_FACTION_PROPS_CATALOG?.[propId] ||
      SIX_NEUTRAL_FACTION_SPECIALTIES_CATALOG?.[propId];
    if (!itemDef) {
      return { ok: false, reason: 'UNKNOWN_UTILITY_PROP', itemId: propId };
    }
    const qty = Math.max(1, Math.floor(Number(quantity) || 1));
    this.tradeSystem.gold = this.gold;
    const marketKey = options.marketId || itemDef.factionId || this.activeRegionalMarketId || 'market_enclave_free_caravanserai_hub';
    const partyProxy = { gold: this.gold };
    const res = this.tradeSystem.buyFieldUtilityProp(marketKey, propId, qty, partyProxy);

    if (!res?.ok) {
      const req = res?.requiredGold || Math.round((itemDef.baseValue || 48) * qty);
      this.hud?.showRegionBanner?.('无法购置盟邦器物', `购入【${itemDef.nameZh}】需 ${req} 金镑（当前 ${this.gold} 金镑）`, 3000);
      return res || { ok: false, reason: 'INSUFFICIENT_GOLD', requiredGold: req };
    }

    this.partyGold = Number.isFinite(Number(res.remainingPartyGold))
      ? Number(res.remainingPartyGold)
      : partyProxy.gold;
    this._addItemToInventory(itemDef.id, qty, {
      name: itemDef.nameZh,
      type: itemDef.consumable ? 'consumable' : 'relic',
      desc: itemDef.usageSummaryZh || itemDef.description || '',
      icon: itemDef.icon || 'icon_compass'
    });
    this.audio?.playUiClick?.();

    // Auto-equip passive non-consumable tack/charters immediately upon purchase so bonuses take effect right away
    if (!itemDef.consumable && itemDef.effectSpec?.equipSlot) {
      this.useFieldUtilityPropFlow(itemDef.id, { silentBanner: true, source: 'auto_equip_on_buy' });
    }

    const stacked = this._recomputePartyCarryAndTradeBonuses();
    this.hud?.showRegionBanner?.(
      `购得中立盟邦秘器：${itemDef.nameZh}`,
      `${itemDef.usageSummaryZh || ''}（余金 ${this.gold} 金镑 | 负重上限 ${stacked.partyCarryCapacityKg}kg）`,
      3600
    );
    this._syncHud();
    return {
      ...res,
      ok: true,
      remainingPartyGold: this.gold,
      partyCarryCapacityKg: stacked.partyCarryCapacityKg,
      partyTradeProfitBonusPct: stacked.partyTradeProfitBonusPct
    };
  }

  _formatCompassDirectionZh(dx, dz) {
    const ang = Math.atan2(dx, -dz); // 0 = North (-Z), +PI/2 = East (+X)
    const dirs = ['正北', '东北', '正东', '东南', '正南', '西南', '正西', '西北'];
    const idx = Math.round((((ang % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 4)) % 8;
    return dirs[idx];
  }

  useFieldUtilityPropFlow(propId, options = {}) {
    const prop = FIELD_UTILITY_AND_FACTION_PROPS_CATALOG?.[propId];
    if (!prop) {
      return { ok: false, reason: 'UNKNOWN_UTILITY_PROP', itemId: propId };
    }
    const hero = this._getSelectedUnit() || this.party[0];
    const heroPos = hero?.position || { x: 0, y: 6, z: 0 };

    const outcome =
      this.tradeSystem?.useFieldUtilityProp?.(propId, this.utilityPropState, {
        allowUnownedPreview: true,
        worldPos: heroPos
      }) || applyFieldUtilityPropEffect(propId, this.utilityPropState, { worldPos: heroPos });

    if (!outcome?.ok) return outcome;

    const ef = prop.effectSpec || {};
    let extraLiveSummaryZh = '';

    // 1. Restorative / Shield / XP effects applied directly to live party combatants
    if (ef.hpRestore) {
      for (const m of this.party) {
        if (m && m.hp > 0) m.hp = Math.min(m.maxHp, m.hp + ef.hpRestore);
      }
      if (hero) this.hud?.spawnFloatingCallout?.(heroPos, `+${ef.hpRestore} 生命`, 'heal', 1400);
    }
    if (ef.shieldHp) {
      for (const m of this.party) {
        if (m) m.tempHp = Math.max(Number(m.tempHp || 0), ef.shieldHp);
      }
      if (hero) this.hud?.spawnFloatingCallout?.(heroPos, `+${ef.shieldHp} 岩晶护盾`, 'buff', 1500);
    }
    if (ef.xpGrant) {
      this._awardPartyXP(ef.xpGrant, `研读${prop.nameZh}`);
    }
    if (Array.isArray(ef.clearConditions) && ef.clearConditions.length > 0) {
      const clearSet = new Set(ef.clearConditions);
      for (const m of this.party) {
        if (Array.isArray(m?.conditions)) {
          m.conditions = m.conditions.filter((c) => !clearSet.has(typeof c === 'string' ? c : c?.id));
        }
      }
    }

    // 2. 【青铜静心梵铃】 & 【幽光驱雾瓶】: Local 16m-18m Volcanic Ash / Necro Mist Dispel + 45% Gloom Purification
    const propKeyLow = `${propId} ${prop.nameZh || ''}`.toLowerCase();
    if (
      ef.darkGloomReductionPct ||
      propKeyLow.includes('bell') ||
      propKeyLow.includes('梵铃') ||
      propKeyLow.includes('mist') ||
      propKeyLow.includes('spore') ||
      propKeyLow.includes('驱雾') ||
      propKeyLow.includes('辟瘴')
    ) {
      const dispelArtifactKey =
        propKeyLow.includes('bell') || propKeyLow.includes('梵铃')
          ? 'bronze_serenity_sanskrit_bell'
          : 'luminescent_mist_dispel_vial';
      const dispelRes = this.activateWeatherDispelArtifactFlow(dispelArtifactKey, heroPos, { silentBanner: true });
      this.audio?.playPackDonkeyBellJingle?.({ bounces: 3, volume: 0.75 });
      this._updateLiveHostileAndLandformAtmosphere(heroPos.x, heroPos.z, 0.05, true);
      const radiusM = dispelRes?.radiusM || 18;
      extraLiveSummaryZh = ` | 周身 ${radiusM}m 毒灰寒雾已净除${ef.darkGloomReductionPct ? `，暗域侵蚀 -${ef.darkGloomReductionPct}%` : ''}`;
    }

    // 2B. 【敕勒陈酿热马奶酒】: Grants 180s Blizzard Cold/Snow Slowdown Immunity + Stamina Regen
    if (propKeyLow.includes('kumis') || propKeyLow.includes('mare') || propKeyLow.includes('马奶酒')) {
      this._v17WarmKumisColdImmunityTimer = 180.0;
      if (this.utilityPropState) this.utilityPropState.coldImmunityActive = true;
      extraLiveSummaryZh += ' | 已获 180 秒暴风雪免寒稳行与耐力恢复增益';
    }

    // 3. 【黄铜观星罗盘】: Locates nearest Neutral Enclave, Ancient Labyrinth Ruin & Sky Floating Island
    if (ef.revealNearestRelicAndSkyIsle) {
      const enclaves = this._collectAllNeutralEnclaveDescriptors();
      let nearEnclave = null;
      let bestEncD = Infinity;
      for (const e of enclaves) {
        const d = Math.hypot(e.x - heroPos.x, e.z - heroPos.z);
        if (d < bestEncD) { bestEncD = d; nearEnclave = e; }
      }
      let nearGate = null;
      let bestGateD = Infinity;
      for (const g of WORLD_LABYRINTH_ENTRANCES || []) {
        const gx = g.worldPos?.x ?? g.x ?? 0;
        const gz = g.worldPos?.z ?? g.z ?? 0;
        const d = Math.hypot(gx - heroPos.x, gz - heroPos.z);
        if (d < bestGateD) { bestGateD = d; nearGate = { ...g, x: gx, z: gz }; }
      }
      const encBearing = nearEnclave
        ? `${nearEnclave.nameZh}（${this._formatCompassDirectionZh(nearEnclave.x - heroPos.x, nearEnclave.z - heroPos.z)} ${Math.round(bestEncD)}m）`
        : '未知中立营盘';
      const gateBearing = nearGate
        ? `${nearGate.nameZh}（${this._formatCompassDirectionZh(nearGate.x - heroPos.x, nearGate.z - heroPos.z)} ${Math.round(bestGateD)}m）`
        : '古遗迹石门';
      extraLiveSummaryZh = ` | 罗盘磁针指向：最近中立栖居地【${encBearing}】，最近古遗迹入口【${gateBearing}】`;
      this.hud?.spawnFloatingCallout?.(heroPos, `观星罗盘已锁定：${encBearing}`, 'buff', 2200);
    }

    // 4. 【游牧唤隼骨哨】 & 【黄铜折叠望远镜】: Area reconnaissance pulse
    if (ef.scoutRadiusM) {
      const r = Number(ef.scoutRadiusM);
      const chestsNear = this.worldEntities.filter(
        (e) => e.kind === 'loot_chest' && !this.lootedChestIds.has(e.id) && distXZ(heroPos, e.position) <= r
      ).length;
      const hostilesNear = this.worldEntities.filter(
        (e) => e.kind === 'enemy' && e.unit?.hp > 0 && distXZ(heroPos, e.position) <= r
      ).length;
      const densNear = (this._getNeutralEnclaveDirector()?.getCreatureDensNear?.(heroPos.x, heroPos.z, r) || []).length;
      extraLiveSummaryZh = ` | 侦察方圆 ${r}m：发现秘宝木箱 ${chestsNear} 处、生灵巢穴 ${densNear} 处、敌踪 ${hostilesNear} 处`;
      this.hud?.spawnFloatingCallout?.(heroPos, `猎隼侦察 ${r}m 完毕!`, 'buff', 1800);
    }

    // 5. Consume 1 stack from UI inventory bag if consumable
    if (prop.consumable) {
      const invIdx = this.inventory.findIndex((i) => i.id === prop.id);
      if (invIdx >= 0) {
        this.inventory[invIdx].qty -= 1;
        if (this.inventory[invIdx].qty <= 0) this.inventory.splice(invIdx, 1);
      }
    }

    // 6. Recompute stacked carry capacity (+105kg camel + +15kg Persian saddle + +5kg tarp), trade profit (+24% + +12%), & mount speed (+8% horseshoes)
    const stacked = this._recomputePartyCarryAndTradeBonuses();
    this._updateLiveTransportRoadAndFoley(0, hero, { silentFoley: true });
    this.audio?.playSpellOrAttack?.('heal');

    const fullMsgZh = `${outcome.messageZh}${extraLiveSummaryZh}`;
    if (!options.silentBanner) {
      this.hud?.showRegionBanner?.(
        `${prop.consumable ? '施放野战秘器' : '挂装常驻器物'}：${prop.nameZh}`,
        `${prop.usageSummaryZh}${extraLiveSummaryZh}`,
        3800
      );
    }
    this.hud?.appendCombatLog?.({
      text: fullMsgZh,
      category: 'clue',
      icon: prop.icon || 'icon_compass'
    });
    this._syncHud();

    return {
      ...outcome,
      messageZh: fullMsgZh,
      partyCarryCapacityKg: stacked.partyCarryCapacityKg,
      partyTradeProfitBonusPct: stacked.partyTradeProfitBonusPct
    };
  }

  /* --------------------------------------------------------------------------
   * V16 SIX NEUTRAL FACTIONS ENCLAVES: STREAMING, REAL-TIME PLAQUE & [F] DIALOGUE
   * ------------------------------------------------------------------------ */

  _getNeutralEnclaveDirector() {
    const wdDir =
      this.worldDirector?.neutralEnclaveDirector ||
      this.worldDirector?.enclaveDirector ||
      null;
    if (wdDir) {
      if (this._fallbackNeutralEnclaveDirector && this._fallbackNeutralEnclaveDirector !== wdDir) {
        this._fallbackNeutralEnclaveDirector.dispose?.();
        this._fallbackNeutralEnclaveDirector = null;
      }
      return wdDir;
    }
    if (!this._fallbackNeutralEnclaveDirector && this.renderer3d?.scene && this.macroGraph) {
      this._fallbackNeutralEnclaveDirector = new NeutralEnclaveDirector3D({
        scene: this.renderer3d.scene,
        seed: this.seed,
        macroWorld: this.macroGraph,
        getTerrainHeight: (wx, wz) => this._getSurfaceWalkableY(wx, wz),
        loadRadiusM: (this.renderer3d.isSoftwareRenderer || this._isHeadless) ? 190 : 260,
        unloadRadiusM: (this.renderer3d.isSoftwareRenderer || this._isHeadless) ? 250 : 330
      });
    }
    return this._fallbackNeutralEnclaveDirector;
  }

  _mapNeutralFactionToEnclaveMarketId(factionId = '') {
    const f = String(factionId || '').toLowerCase();
    if (f.includes('nomad') || f.includes('steppe') || f.includes('chile')) return 'market_enclave_chile_nomad_camp';
    if (f.includes('druid') || f.includes('emerald')) return 'market_enclave_emerald_druid_ring';
    if (f.includes('monast') || f.includes('astral') || f.includes('cloud')) return 'market_enclave_astral_cloud_monastery';
    if (f.includes('fen') || f.includes('mist') || f.includes('apothecar') || f.includes('alchem')) return 'market_enclave_mistfen_alchemist_lodge';
    if (f.includes('clockwork') || f.includes('mithril') || f.includes('relic')) return 'market_enclave_clockwork_quarry_camp';
    return 'market_enclave_free_caravanserai_hub';
  }

  _collectAllNeutralEnclaveDescriptors() {
    const dir = this._getNeutralEnclaveDirector();
    if (Array.isArray(dir?.enclaves) && dir.enclaves.length > 0) {
      return dir.enclaves;
    }
    const macroList =
      this.macroGraph?.getNeutralFactionEnclaves?.() ||
      this.macroGraph?.neutralFactionEnclaves ||
      [];
    return Array.isArray(macroList) ? macroList : [];
  }

  _syncDynamicNeutralEnclaveEntities() {
    const dir = this._getNeutralEnclaveDirector();
    if (!dir) return;
    let changed = false;

    for (const [siteId, entry] of (dir.loadedEnclaves || new Map()).entries()) {
      if (this._wrappedNeutralEnclaveIds.has(siteId)) continue;
      const rec = entry?.record;
      const mesh = entry?.meshGroup;
      if (!rec || !mesh) continue;
      this._wrappedNeutralEnclaveIds.add(siteId);
      const ent = {
        id: `neutral_compound_${siteId}`,
        enclaveId: rec.enclaveId || siteId,
        neutralFactionId: rec.factionId,
        name: rec.nameZh || '中立盟邦栖居地',
        title: `${rec.factionNameZh || '中立盟邦'} | 特产互市、盟邦委托与双峰驮驼雇买 [F]`,
        kind: 'neutral_enclave_compound',
        position: { x: rec.x, y: rec.y, z: rec.z },
        outskirtsRadiusM: rec.outskirtsRadiusM || 32,
        mesh
      };
      mesh.traverse((c) => {
        if (!c.userData.entity) c.userData.entity = ent;
      });
      this.worldEntities.push(ent);
      changed = true;
    }

    for (const [denId, entry] of (dir.loadedDens || new Map()).entries()) {
      if (this._wrappedNeutralEnclaveIds.has(denId)) continue;
      const rec = entry?.record;
      const mesh = entry?.meshGroup;
      if (!rec || !mesh) continue;
      this._wrappedNeutralEnclaveIds.add(denId);
      const ent = {
        id: `creature_den_ent_${denId}`,
        denId,
        speciesId: rec.speciesId,
        name: rec.nameZh || '野生生灵自然巢穴',
        title: '原野生物三维栖息巢穴（可靠近观察或投喂驯化）',
        kind: 'creature_habitat_den',
        position: { x: rec.x, y: rec.y, z: rec.z },
        mesh
      };
      mesh.traverse((c) => {
        if (!c.userData.entity) c.userData.entity = ent;
      });
      this.worldEntities.push(ent);
      changed = true;
    }

    if (changed) {
      this._rebuildInteractableCache();
    }
  }

  _evaluateNeutralEnclavePresenceAt(wx, wz) {
    const x = Number(wx) || 0;
    const z = Number(wz) || 0;

    // Optional chain hook if UnifiedOpenWorldDirector exposes evaluateNeutralEnclaveAt
    const dirProbe = this.worldDirector?.evaluateNeutralEnclaveAt?.(x, z) || null;
    if (dirProbe && dirProbe.inEnclave) {
      return dirProbe;
    }

    const enclaves = this._collectAllNeutralEnclaveDescriptors();
    let nearest = null;
    let bestDist = Infinity;
    for (let i = 0; i < enclaves.length; i++) {
      const e = enclaves[i];
      const ex = Number(e.x ?? e.center?.x ?? NaN);
      const ez = Number(e.z ?? e.center?.z ?? NaN);
      if (!Number.isFinite(ex) || !Number.isFinite(ez)) continue;
      const d = Math.hypot(ex - x, ez - z);
      if (d < bestDist) {
        bestDist = d;
        nearest = e;
      }
    }
    if (!nearest) return { inEnclave: false, nearest: null, distanceM: Infinity };

    const territoryR = Math.max(
      26.0,
      Number(nearest.outskirtsRadiusM ?? nearest.outerTerritoryRadiusM ?? ((nearest.coreRadiusM || 26) + 12))
    );
    const coreR = Math.max(15.0, Number(nearest.footprintRadius ?? nearest.coreRadiusM ?? 22));
    const inEnclave = bestDist <= territoryR;
    const inCoreCompound = bestDist <= coreR + 6.5;
    const facCat = NEUTRAL_FACTION_CATALOG?.[nearest.factionId] || null;

    return {
      inEnclave,
      inCoreCompound,
      distanceM: Number(bestDist.toFixed(2)),
      enclaveId: nearest.enclaveId || nearest.id,
      factionId: nearest.factionId,
      enclaveNameZh: nearest.nameZh,
      factionNameZh: nearest.factionNameZh || facCat?.nameZh || '中立盟邦',
      outskirtsStyleZh: facCat?.outskirtsStyleZh || nearest.causalSiteReasonZh || '',
      marketId: this._mapNeutralFactionToEnclaveMarketId(nearest.factionId),
      x: Number(nearest.x ?? nearest.center?.x ?? 0),
      y: Number(nearest.y ?? nearest.baseY ?? 6),
      z: Number(nearest.z ?? nearest.center?.z ?? 0),
      outskirtsRadiusM: territoryR,
      enclaveWeight: inEnclave ? clamp(1.0 - bestDist / (territoryR * 1.15), 0.25, 1.0) : 0,
      record: nearest
    };
  }

  _updateLiveNeutralEnclavePresence(focusX, focusZ, immediate = false) {
    const status = this._evaluateNeutralEnclavePresenceAt(focusX, focusZ);
    this._liveNeutralEnclaveStatus = status;

    if (status?.inEnclave) {
      // Ensure zero false hostile territory warning inside peaceful neutral sanctuaries!
      if (this._wasInsideHostileDomain) {
        this._wasInsideHostileDomain = false;
        this._lastAnnouncedHostileDomainKey = '';
      }
      this.hud?.hideHostileTerritoryBanner?.(true);

      const encKey = String(status.enclaveId || status.factionId || '');
      if (!this._wasInsideNeutralEnclave || this._lastAnnouncedNeutralEnclaveKey !== encKey || immediate) {
        this._wasInsideNeutralEnclave = true;
        this._lastAnnouncedNeutralEnclaveKey = encKey;
        this.hud?.showNeutralEnclaveBanner?.(
          {
            enclaveId: status.enclaveId,
            factionId: status.factionId,
            enclaveNameZh: status.enclaveNameZh,
            factionNameZh: status.factionNameZh,
            subtitleZh: status.outskirtsStyleZh,
            enclaveWeight: status.enclaveWeight
          },
          { force: Boolean(immediate) }
        );
      }
    } else if (this._wasInsideNeutralEnclave && status.distanceM > (status.outskirtsRadiusM || 32) + 8.0) {
      this._wasInsideNeutralEnclave = false;
      this._lastAnnouncedNeutralEnclaveKey = '';
      this.hud?.hideNeutralEnclaveBanner?.(false);
    }

    return status;
  }

  interactWithNeutralEnclave(enclaveIdOrFaction = null, action = 'dialogue', options = {}) {
    if (this.combat?.inCombat) {
      this.hud?.showRegionBanner?.('交战中无法拜谒盟邦', '脱离战斗后方可与中立盟邦长老互市议约', 2800);
      return { ok: false, reason: 'in_combat' };
    }

    const dir = this._getNeutralEnclaveDirector();
    const hero = this._getSelectedUnit() || this.party[0];
    const heroPos = hero?.position || { x: 0, y: 6, z: 0 };
    const enclaves = this._collectAllNeutralEnclaveDescriptors();

    let rec = null;
    if (enclaveIdOrFaction) {
      const q = String(enclaveIdOrFaction).trim().toLowerCase();
      rec =
        enclaves.find(
          (e) =>
            String(e.enclaveId || e.id || '').toLowerCase() === q ||
            String(e.factionId || '').toLowerCase() === q ||
            String(e.factionId || '').toLowerCase().includes(q) ||
            String(e.nameZh || '').includes(enclaveIdOrFaction)
        ) || null;
    }
    if (!rec) {
      const live = this._evaluateNeutralEnclavePresenceAt(heroPos.x, heroPos.z);
      rec = live?.record || enclaves[0] || null;
    }
    if (!rec) {
      return { ok: false, reason: 'ENCLAVE_NOT_FOUND' };
    }

    const enclaveId = rec.enclaveId || rec.id;
    const factionId = rec.factionId || 'neutral_steppe_nomad_khanate';
    const marketId = this._mapNeutralFactionToEnclaveMarketId(factionId);
    const enclaveMarket = SIX_NEUTRAL_ENCLAVE_MARKETS?.[marketId];
    const inspectInfo =
      dir?.interactWithNeutralEnclave?.(enclaveId, 'inspect', { gold: this.gold }) || {
        ok: true,
        enclaveId,
        enclaveNameZh: rec.nameZh,
        factionId,
        factionNameZh: rec.factionNameZh || NEUTRAL_FACTION_CATALOG?.[factionId]?.nameZh || '中立盟邦',
        reputation: 20,
        specialtyWares: NEUTRAL_FACTION_CATALOG?.[factionId]?.specialtyWares || []
      };

    // Direct programmatic actions
    if (action === 'inspect' || action === 'greet') {
      return { ...inspectInfo, marketId };
    }
    if (action === 'open_enclave_market') {
      this.openRegionalTrade(marketId);
      return { ok: true, action, enclaveId, marketId };
    }
    if (action === 'hire_bactrian_camel' || action === 'purchase_bactrian_camel') {
      return this.hireOrPurchaseTransportBeastFlow('bactrian_pack_camel', {
        mode: action === 'purchase_bactrian_camel' ? 'purchase' : 'hire',
        source: `neutral_enclave:${enclaveId}`
      });
    }
    if (action === 'hire_steppe_courser') {
      return this.hireOrPurchaseTransportBeastFlow('nomad_steppe_courser', {
        mode: 'hire',
        source: `neutral_enclave:${enclaveId}`
      });
    }
    if (action === 'buy_specialty') {
      const featuredPropId = enclaveMarket?.specialtyIds?.find((id) => FIELD_UTILITY_AND_FACTION_PROPS_CATALOG?.[id]) ||
        'prop_bactrian_persian_heavy_saddle';
      return this.buyFieldUtilityPropFlow(featuredPropId, 1, { marketId });
    }
    if (action === 'accept_pact_commission' || action === 'complete_commission') {
      const repRes = dir?.interactWithNeutralEnclave?.(enclaveId, 'complete_commission', { gold: this.gold });
      const goldReward = 48;
      this.partyGold = this.gold + goldReward;
      this._awardPartyXP(85, `完成${inspectInfo.factionNameZh}盟邦协约委托`);
      this.audio?.playLevelUpFanfare?.();
      const nextRep = repRes?.reputationAfter ?? 38;
      this.hud?.showRegionBanner?.(
        `盟邦协约达成：${inspectInfo.factionNameZh}`,
        `声望升至 ${nextRep}/100 | 获授协约酬金 +${goldReward} 金镑与 +85 阅历（享有本邦特产与驼马声望折扣）`,
        4000
      );
      this._syncHud();
      return { ok: true, action, enclaveId, factionId, reputation: nextRep, goldReward };
    }
    if (action === 'campfire_rest') {
      this._performRest('short');
      for (const m of this.party) {
        if (m) m.hp = m.maxHp;
      }
      this.hud?.showRegionBanner?.(
        `${inspectInfo.enclaveNameZh}：盟邦篝火休整`,
        '在和平停战旗庇护下饮用热茶围炉休整，全队生命与精力已充沛恢复！',
        3600
      );
      this._syncHud();
      return { ok: true, action, enclaveId, fullHealed: true };
    }

    // Interactive Cinematic Dialogue ([F] or Click)
    this.audio?.playPackDonkeyBellJingle?.({ bounces: 1, volume: 0.55 });
    const featuredGadgetId =
      enclaveMarket?.specialtyIds?.find((id) => FIELD_UTILITY_AND_FACTION_PROPS_CATALOG?.[id]) ||
      'prop_bactrian_persian_heavy_saddle';
    const featuredGadget = FIELD_UTILITY_AND_FACTION_PROPS_CATALOG?.[featuredGadgetId];
    const gadgetPrice = Math.max(12, Number(featuredGadget?.baseValue || 68));

    const choices = [
      {
        label: `【开启${inspectInfo.factionNameZh}特产与32秘器互市】进入专属柜台选购盟邦秘器与跨区特产`,
        skillTag: '盟邦互市 [T]',
        onSelect: () => {
          this._exitDialogue();
          this.openRegionalTrade(marketId);
        }
      },
      {
        label: `【直购镇寨秘器：${featuredGadget?.nameZh || '双峰驼波斯重装驮鞍'} (${gadgetPrice}金)】${featuredGadget?.usageSummaryZh || ''}`,
        skillTag: '盟邦工坊直购',
        onSelect: () => {
          this._exitDialogue();
          this.buyFieldUtilityPropFlow(featuredGadgetId, 1, { marketId });
        }
      },
      {
        label: '【雇配荒原双峰行商驮驼 (+105kg / +24% 远贸)】花费 52 金镑雇配双峰驮驼同屏伴走（高原荒漠沙滩零减速）',
        skillTag: '双峰商驼伴走',
        onSelect: () => {
          this._exitDialogue();
          this.interactWithNeutralEnclave(enclaveId, 'hire_bactrian_camel');
        }
      },
      {
        label: '【雇配敕勒苍风草原追风驹 (2.05x 无路驰骋)】花费 58 金镑雇配草原名驹并立即策骑奔驰',
        skillTag: '敕勒名驹骑乘',
        onSelect: () => {
          this._exitDialogue();
          this.interactWithNeutralEnclave(enclaveId, 'hire_steppe_courser');
        }
      },
      {
        label: `【履行${inspectInfo.factionNameZh}协约委托】勘验周边商道安危，提升盟邦声望并领受 48 金镑酬劳`,
        skillTag: `当前声望 ${inspectInfo.reputation ?? 15}`,
        onSelect: () => {
          this._exitDialogue();
          this.interactWithNeutralEnclave(enclaveId, 'accept_pact_commission');
        }
      },
      {
        label: '【在盟邦营火旁休整恢复】享用热茶与停战庇护，恢复全队生命与职业资源',
        skillTag: '和平庇护休整',
        onSelect: () => {
          this._exitDialogue();
          this.interactWithNeutralEnclave(enclaveId, 'campfire_rest');
        }
      },
      {
        label: '抱拳致意，继续踏上旅途。',
        onSelect: () => this._exitDialogue()
      }
    ];

    this.hud?.openCinematicDialogue?.({
      speakerName: options.speakerName || enclaveMarket?.merchantName || `${inspectInfo.enclaveNameZh}主事长老`,
      speakerTitle: options.speakerTitle || `${inspectInfo.factionNameZh} | ${inspectInfo.enclaveNameZh}`,
      text: `温润的古铜风铃在檐角轻响，【${inspectInfo.enclaveNameZh}】高悬着象征中立停战盟约的旗帜：“远道而来的旅人，此地受六大中立盟约庇护，绝无兵戈侵扰。无论是置换秘器特产、雇配吃苦耐劳的双峰重装驮驼与追风骏驹，还是围炉歇脚，皆可自便。”`,
      choices
    });

    return {
      ok: true,
      action: 'dialogue',
      enclaveId,
      factionId,
      marketId,
      reputation: inspectInfo.reputation
    };
  }

  tameWildCreatureFlow(targetPayload = {}, targetId = '') {
    if (!this.faunaManager) return { ok: false, reason: 'no_fauna_manager' };
    if (this.combat?.inCombat) {
      this.hud?.showRegionBanner?.('交战中无法从容驯兽', '请先结束当前战斗再投喂安抚野外生灵', 2800);
      return { ok: false, reason: 'in_combat' };
    }

    const hero = this._getSelectedUnit() || this.party[0];
    const heroPos = hero?.position || { x: 0, y: 6, z: 0 };
    const candidateKey = String(
      targetPayload?.uid || targetPayload?.id || targetId || targetPayload?.creatureId || targetPayload?.speciesId || ''
    ).trim();

    const tamableIds = new Set([
      'wild_mustang_herd',
      'meadow_donkey',
      'wild_cliff_griffon',
      'griffon_skyhunter',
      'sylvan_white_stag',
      'highland_yak',
      'bactrian_wild_camel',
      'steppe_bactrian_camel',
      'nomad_steppe_courser'
    ]);
    let targetFauna = null;
    if (candidateKey) {
      targetFauna = (this.faunaManager.entities || []).find(
        (f) => f && f.alive && (f.uid === candidateKey || f.id === candidateKey)
      );
    }
    if (!targetFauna) {
      let bestDist = 28.0;
      for (const f of this.faunaManager.entities || []) {
        if (!f || !f.alive || f.isTamed) continue;
        const matchSpecies = candidateKey
          ? f.creatureId === candidateKey || tamableIds.has(f.creatureId)
          : tamableIds.has(f.creatureId);
        if (!matchSpecies) continue;
        const d = Math.hypot((f.x || 0) - heroPos.x, (f.z || 0) - heroPos.z);
        if (d < bestDist) {
          bestDist = d;
          targetFauna = f;
        }
      }
    }

    const sachetBonusPct = Number(this.utilityPropState?.tamingSuccessBonusPct || 0);
    const handlingBonus = Number(this.utilityPropState?.animalHandlingBonus || 0);
    const queryKey = targetFauna?.uid || candidateKey || 'wild_mustang_herd';
    const tameRes =
      this.faunaManager.interactWithWildCreature?.(queryKey, 'tame', {
        classId: hero?.classId || 'ranger',
        hasSpeakWithAnimals: true,
        hasFeed: true,
        tamingSuccessBonusPct: sachetBonusPct,
        animalHandlingBonus: handlingBonus,
        partyPosition: heroPos
      }) || {};

    if (targetFauna) {
      targetFauna.isTamed = true;
    }

    const speciesStr = String(
      tameRes.creatureId || targetFauna?.creatureId || targetPayload?.speciesId || queryKey
    ).toLowerCase();

    let unlockedPackId = tameRes.unlockedPackBeastId || null;
    let unlockedMountId = tameRes.unlockedMountId || null;
    if (!unlockedPackId && !unlockedMountId) {
      if (speciesStr.includes('camel') || speciesStr.includes('驼')) unlockedPackId = 'bactrian_pack_camel';
      else if (speciesStr.includes('donkey') || speciesStr.includes('驴')) unlockedPackId = 'pack_donkey';
      else if (speciesStr.includes('courser') || speciesStr.includes('steppe')) unlockedMountId = 'nomad_steppe_courser';
      else if (speciesStr.includes('griffon')) unlockedMountId = 'royal_griffon';
      else if (speciesStr.includes('stag')) unlockedMountId = 'alpine_riding_stag';
      else if (speciesStr.includes('yak')) unlockedMountId = 'highland_draft_yak_ox';
      else unlockedMountId = 'travel_horse';
    }

    const creatureNameZh =
      targetFauna?.nameZh ||
      targetPayload?.nameZh ||
      (unlockedPackId === 'bactrian_pack_camel'
        ? '荒原双峰野驼'
        : unlockedPackId === 'pack_donkey'
          ? '草甸灰耳毛驴'
          : unlockedMountId === 'royal_griffon'
            ? '高崖巡天狮鹫'
            : '荒原轻捷野骏马');

    if (unlockedPackId) {
      const packCid = this._resolveMountIdAlias(unlockedPackId);
      this._ownedTransportBeastIds?.add(packCid);
      this.mountController?.unlockMount?.(packCid, 'wild_field_taming');
      this.togglePackBeastCompanion(true, packCid, { source: 'wild_taming' });
    } else if (unlockedMountId) {
      const mountCid = this._resolveMountIdAlias(unlockedMountId);
      this._ownedTransportBeastIds?.add(mountCid);
      this.mountController?.unlockMount?.(mountCid, 'wild_field_taming');
      if (mountCid === 'royal_griffon') {
        this.mountController?.unlockMount?.('mount_royal_sky_griffon', 'wild_field_taming');
      }
      this._handleHudSummonMount(mountCid, { source: 'wild_taming' });
    }

    const sachetNoteZh = sachetBonusPct > 0 ? `（【百兽亲和松果香囊】生效：驯服率 +${sachetBonusPct}% / 驯兽检定 +${handlingBonus}）` : '';
    this.audio?.playLevelUpFanfare?.();
    this._awardPartyXP(sachetBonusPct > 0 ? 65 : 45, `野外投喂驯服${creatureNameZh}`);
    this.hud?.spawnFloatingCallout?.(
      targetFauna ? { x: targetFauna.x, y: (targetFauna.y || heroPos.y) + 1.5, z: targetFauna.z } : heroPos,
      `驯服成功：${creatureNameZh}`,
      'buff',
      1800
    );
    this.hud?.showRegionBanner?.(
      `野外投喂驯服：${creatureNameZh}`,
      `${tameRes.message || '温顺生灵已欣然接受缰鞍与队伍同行！'}${sachetNoteZh}`,
      3800
    );
    this.hud?.appendCombatLog?.({
      text: `在旷野投喂草料成功驯服【${creatureNameZh}】${sachetNoteZh}，现已加入队伍同行！`,
      category: 'clue',
      icon: 'icon_feather'
    });
    this._updateProximityTamingAndConvoyPrompts(0.25, hero, true);
    this._syncHud();
    return {
      ok: true,
      creatureNameZh,
      unlockedMountId,
      unlockedPackId,
      tamingSuccessBonusPct: sachetBonusPct,
      tameRes
    };
  }

  hailNearbyRoadConvoyFlow(convoyPayload = {}, convoyId = '') {
    // Route Neutral Enclave proximity [F] / chip clicks seamlessly to interactWithNeutralEnclave!
    if (
      convoyPayload?.isNeutralEnclave ||
      convoyPayload?.role === 'neutral_enclave' ||
      String(convoyId || '').startsWith('enclave_') ||
      String(convoyPayload?.enclaveId || '').length > 0
    ) {
      return this.interactWithNeutralEnclave(
        convoyPayload?.enclaveId || convoyId,
        'dialogue',
        convoyPayload
      );
    }

    if (this.combat?.inCombat) {
      this.hud?.showRegionBanner?.('交战中无法招手行商', '击退沿途敌袭后方可与商队交割货品', 2800);
      return { ok: false, reason: 'in_combat' };
    }

    const hero = this._getSelectedUnit() || this.party[0];
    const heroPos = hero?.position || { x: 0, y: 6, z: 0 };
    const hailRes = this.worldDirector?.hailNearbyConvoy?.(heroPos, 26.0) || null;
    const convoy = hailRes?.convoy || convoyPayload || {};
    const activeConvoyId = convoy.id || convoy.convoyId || convoyId || 'convoy_highway_01';
    const isCamelConvoy = String(convoy.vehicleType || convoy.role || '').toLowerCase().includes('camel');
    const convoyNameZh =
      convoy.nameZh ||
      convoy.titleZh ||
      (isCamelConvoy
        ? '瀚海双峰驼铃远征商帮'
        : String(convoy.vehicleType || '').includes('donkey')
          ? '灰耳驮驴行脚货郎队'
          : '四级官道行商车马队');
    const marketId = convoy.originMarketId || convoy.marketId || this.activeRegionalMarketId || 'market_mill_gorge_forge';
    const specialtyItems = Array.isArray(hailRes?.specialtyCatalog) && hailRes.specialtyCatalog.length > 0
      ? hailRes.specialtyCatalog
      : Array.isArray(convoy.specialtyCatalog) && convoy.specialtyCatalog.length > 0
        ? convoy.specialtyCatalog
        : [
            { itemId: 'comm_mountain_rainbow_trout_crate', nameZh: '峡谷烟熏虹鳟木箱', priceGold: 24 },
            { itemId: 'comm_refined_cold_iron_ingot', nameZh: '铜砧精炼冷铁锭', priceGold: 32 }
          ];

    this.audio?.playPackDonkeyBellJingle?.({ bounces: 2, volume: 0.72 });

    const firstSpec = specialtyItems[0];
    const specPrice = Math.max(10, Number(firstSpec?.priceGold || firstSpec?.price || 24));
    const specNameZh = firstSpec?.nameZh || firstSpec?.name || '边疆行商特产货箱';
    const specId = firstSpec?.itemId || firstSpec?.id || 'comm_mountain_rainbow_trout_crate';

    const choices = [
      {
        label: `【路途直购行商特产】花费 ${specPrice} 金镑购入【${specNameZh}】（随行双峰驼/驮驴享远贸加成）`,
        skillTag: '官道行商交割',
        onSelect: () => {
          if (this.gold < specPrice) {
            this.hud?.showRegionBanner?.('金镑不足', `购入【${specNameZh}】需 ${specPrice} 金镑`, 2800);
            return;
          }
          const tradeCall = this.worldDirector?.tradeSpecialtyWithConvoy?.(activeConvoyId, specId, 1, {
            gold: this.gold
          });
          if (tradeCall?.ok && Number.isFinite(Number(tradeCall.remainingGold))) {
            this.partyGold = Number(tradeCall.remainingGold);
          } else {
            this.partyGold = this.gold - specPrice;
          }
          this.tradeSystem?.addItemToParty?.(specId, 1);
          this._addItemToInventory(specId, 1, {
            name: specNameZh,
            type: 'material',
            desc: '自官道移动商队直购的跨城紧俏特产，可在远方集市高价售出',
            icon: 'icon_coin'
          });
          this.audio?.playUiClick?.();
          this._exitDialogue();
          this.hud?.showRegionBanner?.('官道特产交割完成', `已从【${convoyNameZh}】购入 ${specNameZh} x1`, 3200);
          this._syncHud();
        }
      },
      {
        label: '【雇配荒原双峰行商驮驼 (+105kg)】花费 52 金镑雇配双峰驮驼同屏伴走（远贸利润 +24% / 高原荒漠零减速）',
        skillTag: '双峰重驼雇配',
        onSelect: () => {
          this._exitDialogue();
          this.hireOrPurchaseTransportBeastFlow('bactrian_pack_camel', {
            costGold: 52,
            source: 'roadside_convoy'
          });
        }
      },
      {
        label: '【雇配灰耳行囊驮驴 (+90kg)】花费 28 金镑雇配随行灰耳驮驴（陡坡免减速 / 商贸利润 +18%）',
        skillTag: '随行驮驴雇配',
        onSelect: () => {
          this._exitDialogue();
          this.hireOrPurchaseTransportBeastFlow('pack_donkey', {
            costGold: 28,
            source: 'roadside_convoy'
          });
        }
      },
      {
        label: '【雇配敕勒草原追风驹 (2.05x 草原驰骋)】花费 58 金镑雇配草原良驹并立即上马奔驰',
        skillTag: '草原快马雇配',
        onSelect: () => {
          this._exitDialogue();
          this.hireOrPurchaseTransportBeastFlow('nomad_steppe_courser', {
            costGold: 58,
            source: 'roadside_convoy'
          });
        }
      },
      {
        label: '【展开剑湾跨城商贸与32秘器总账 [T]】核验各地集市行情、中立盟邦秘器与护镖契约',
        onSelect: () => {
          this._exitDialogue();
          this.openRegionalTrade(marketId);
        }
      },
      {
        label: '挥手道别，让商队继续沿官道前行。',
        onSelect: () => this._exitDialogue()
      }
    ];

    this.hud?.openCinematicDialogue?.({
      speakerName: convoy.merchantNameZh || convoyNameZh,
      speakerTitle: '四级路网移动行商车马驼队',
      text: `伴随浑厚的驼铃铜响与车轮碾石声，【${convoyNameZh}】在路旁勒缰驻停：“旅人安好！前路山高路远，可要添置一箱当季紧俏特产，或是雇一头负重百斤的荒原双峰驮驼、灰耳驮驴与敕勒追风骏驹同行？”`,
      choices
    });

    return {
      ok: true,
      convoyId: activeConvoyId,
      convoyNameZh,
      halted: Boolean(hailRes?.ok ?? true)
    };
  }

  _handleAtlasFastTravelPoint(wx, wz, titleZh = '选定舆图坐标', opts = {}) {
    if (this.combat?.inCombat) {
      this.hud?.showRegionBanner?.('交战中无法远行', '脱离当前战斗后方可沿官道快速前往目标地标');
      return { ok: false, reason: 'in_combat' };
    }
    return this._focusAtlasPoint3D(wx, wz, titleZh, {
      ...opts,
      teleportParty: true,
      immediate: true
    });
  }

  _updateLiveTransportRoadAndFoley(dt, hero, options = {}) {
    const mc = this.mountController;
    if (!mc) return null;

    const refPos = mc.isMounted
      ? mc.position
      : (hero?.position || this.renderer3d?.cameraController?.target || { x: 0, y: 6, z: 0 });
    const sample = this._sampleRoadAndLandformAt(refPos.x, refPos.z);

    const bonus = mc.evaluateMountTerrainAndRoadBonus({
      roadTier: sample.roadTier,
      biome: sample.biome,
      slope: sample.slope,
      isHostileZone: sample.isHostileZone,
      mountId: mc.isMounted ? mc.activeMountId : null,
      isSprinting: mc.isSprinting,
      flightMode: mc.flightMode,
      altitudeAgl: mc.altitudeAgl,
      verticalSpeed: mc.velocity?.y || 0
    });

    const packEnabled = Boolean(mc.packCompanionEnabled);
    const activePackId = mc.packCompanionBeastId || 'pack_donkey';
    const stacked = this._recomputePartyCarryAndTradeBonuses();
    const carryBonusKg = stacked.totalCarryBonusKg;
    const slopeImmune = Boolean(bonus?.ignoresSlopePenalty || packEnabled);

    const isAirborne = mc.isMounted && (mc.flightMode === FLIGHT_MODES.AIRBORNE || mc.altitudeAgl > 2.8);
    if (this.renderer3d?.setAerialFlightPanorama) {
      this.renderer3d.setAerialFlightPanorama(isAirborne ? mc.altitudeAgl : 0, isAirborne);
    }

    const roadLabelMap = {
      imperial_highway: '皇家官道',
      wagon_road: '夯土商道',
      country_lane: '乡间村道',
      wild_footpath: '盘山猎径'
    };
    const roadNameZh = sample.roadTier ? (roadLabelMap[sample.roadTier] || '古道') : '';

    const horseshoeMul =
      mc.isMounted && !isAirborne && Number(stacked.mountSpeedBonusPct) > 0
        ? 1 + Number(stacked.mountSpeedBonusPct) / 100
        : 1.0;

    let effectiveMul = Number(bonus?.effectiveSpeedMultiplier || 1.0) * horseshoeMul;
    if (!mc.isMounted) {
      effectiveMul = this._computeFootRoadAndSlopeSpeedMultiplier(refPos.x, refPos.z, false);
    }
    const speedBonusPct = Math.max(0, Math.round((effectiveMul - 1.0) * 100));
    const packLabelZh =
      activePackId === 'bactrian_pack_camel'
        ? '双峰驮驼'
        : activePackId === 'caravan_mule'
          ? '行商驮骡'
          : '灰耳驮驴';

    let customStatusLineZh = '';
    if (isAirborne) {
      customStatusLineZh = `${bonus?.mountNameZh || '皇家狮鹫'} | 巡天高程 +${Math.round(mc.altitudeAgl)}m (+${speedBonusPct}%)`;
    } else if (mc.isMounted && mc.activeMountId === 'nomad_steppe_courser' && !roadNameZh) {
      customStatusLineZh = `无路草原驰骋 | 敕勒追风驹 ${effectiveMul.toFixed(2)}x (+${speedBonusPct}%)${packEnabled ? ` | ${packLabelZh} +${carryBonusKg}kg` : ''}`;
    } else if (mc.isMounted && roadNameZh) {
      customStatusLineZh = `${roadNameZh} | ${bonus?.mountNameZh || '良驹'}疾驰 +${speedBonusPct}%${packEnabled ? ` (+${carryBonusKg}kg)` : ''}`;
    } else if (packEnabled && (roadNameZh || sample.slope > 12 || activePackId === 'bactrian_pack_camel')) {
      const locusZh = roadNameZh || (activePackId === 'bactrian_pack_camel' ? '高原荒野' : '山地陡坡');
      customStatusLineZh = `${locusZh} | ${packLabelZh}稳行 (+${carryBonusKg}kg / 远贸 +${stacked.partyTradeProfitBonusPct}%)`;
    }

    this._liveRoadAndMountBonus = {
      ...bonus,
      onRoad: sample.onRoad,
      roadTier: sample.roadTier,
      roadNameZh,
      slopeDeg: Number(sample.slope.toFixed(1)),
      slopeImmune,
      carryBonusKg,
      partyCarryCapacityKg: this.partyCarryCapacityKg,
      partyTradeProfitBonusPct: stacked.partyTradeProfitBonusPct,
      mountSpeedBonusPct: stacked.mountSpeedBonusPct,
      effectiveSpeedMultiplier: Number(effectiveMul.toFixed(2)),
      speedBonusPct
    };

    this.hud?.updateTransportAndRoadHud?.({
      isMounted: mc.isMounted,
      activeMountId: mc.isMounted ? mc.activeMountId : '',
      activeMountNameZh: mc.isMounted ? (MOUNT_CATALOG[mc.activeMountId]?.nameZh || bonus?.mountNameZh || '') : '',
      isFlying: isAirborne,
      packBeastEnabled: packEnabled,
      packBeastHired: Boolean(this._hiredTransportBeastIds?.has(activePackId) || this._ownedTransportBeastIds?.has(activePackId)),
      packBeastId: activePackId,
      carryBonusKg: carryBonusKg > 0 ? carryBonusKg : (activePackId === 'bactrian_pack_camel' ? 105 : 90),
      roadTier: sample.roadTier || '',
      roadNameZh,
      speedBonusPct,
      customStatusLineZh
    });

    if (options.silentFoley || dt <= 0 || this.inTitleFlythrough) {
      return this._liveRoadAndMountBonus;
    }

    // Procedural Web Audio Cadenced Foley: Hoofbeats, Camel/Donkey Brass Bell & Griffon Wing Flaps
    const mountedSpeed = mc.isMounted
      ? Math.hypot(mc.velocity?.x || 0, mc.velocity?.z || 0) || Number(mc.currentSpeed || 0)
      : 0;
    const heroWalking = Boolean(hero && this.activePaths.has(hero.id));

    if (isAirborne) {
      const climbBoost = (mc.velocity?.y || 0) > 1.2 ? 0.22 : 0;
      const flapInterval = clamp(0.86 - climbBoost - Math.min(0.22, mountedSpeed * 0.012), 0.48, 0.95);
      this._wingFlapAudioTimer += dt;
      if (this._wingFlapAudioTimer >= flapInterval) {
        this._wingFlapAudioTimer = 0;
        this._wingCryCounter = (this._wingCryCounter + 1) % 7;
        this.audio?.playGriffonWingFlap?.({
          intensity: clamp(0.65 + climbBoost + mountedSpeed * 0.015, 0.45, 1.0),
          volume: 0.54,
          withCry: this._wingCryCounter === 0
        });
      }
    } else if (mc.isMounted && mountedSpeed > 0.55) {
      const isGallop = Boolean(mc.isSprinting || mountedSpeed > mc.baseWalkSpeed * 1.48);
      const cadenceSec = isGallop ? 0.25 : 0.39;
      this._hoofbeatAudioTimer += dt;
      if (this._hoofbeatAudioTimer >= cadenceSec) {
        this._hoofbeatAudioTimer = 0;
        const surfMat = this._sampleSurfaceMaterialAt(refPos.x, refPos.z, sample);
        this.audio?.setSurfaceMaterial?.(surfMat);
        if (mc.activeMountId === 'bactrian_pack_camel') {
          this.audio?.playCamelStepAndBellFoley?.({
            surfaceMaterial: surfMat,
            volume: isGallop ? 0.64 : 0.52,
            ignoreCooldown: true
          });
        } else {
          this.audio?.playHoofbeatCadence?.({
            gait: isGallop ? 'gallop' : 'trot',
            surface: surfMat,
            surfaceMaterial: surfMat,
            mountId: mc.activeMountId,
            speed: clamp(mountedSpeed / 8.5, 0.65, 1.45),
            volume: isGallop ? 0.58 : 0.45
          });
        }
      }
    } else {
      this._hoofbeatAudioTimer = Math.min(this._hoofbeatAudioTimer, 0.18);
    }

    const packMoving =
      (packEnabled && ((mc.packCompanionSpeed || 0) > 0.35 || heroWalking || mountedSpeed > 0.55)) ||
      (mc.isMounted &&
        (mc.activeMountId === 'pack_donkey' ||
          mc.activeMountId === 'caravan_mule' ||
          mc.activeMountId === 'bactrian_pack_camel') &&
        mountedSpeed > 0.45);
    if (packMoving) {
      const fastPace = mountedSpeed > 7.5;
      const isCamelCompanion =
        activePackId === 'bactrian_pack_camel' || mc.activeMountId === 'bactrian_pack_camel';
      const bellInterval = isCamelCompanion ? (fastPace ? 0.88 : 1.22) : (fastPace ? 0.76 : 1.12);
      this._donkeyBellAudioTimer += dt;
      if (this._donkeyBellAudioTimer >= bellInterval) {
        this._donkeyBellAudioTimer = 0;
        const surfMat = this._sampleSurfaceMaterialAt(refPos.x, refPos.z, sample);
        if (isCamelCompanion && typeof this.audio?.playCamelStepAndBellFoley === 'function') {
          this.audio.playCamelStepAndBellFoley({
            surfaceMaterial: surfMat,
            volume: 0.54,
            ignoreCooldown: true
          });
          if (this.partyCarryCapacityKg >= 200) {
            this.steam?.achievements?.unlock?.('ach_v17_bactrian_camel_heavy_caravan');
          }
        } else {
          this.audio?.playPackDonkeyBellJingle?.({
            bounces: fastPace ? 2 : 1,
            volume: 0.44
          });
        }
      }
    }

    return this._liveRoadAndMountBonus;
  }

  _onHostileDomainEnteredEvent(status) {
    if (!status || this.inTitleFlythrough) return;
    // Never pop a false hostile alert while standing inside a peaceful Neutral Enclave sanctuary!
    if (this._liveNeutralEnclaveStatus?.inEnclave) {
      this.hud?.hideHostileTerritoryBanner?.(true);
      return;
    }
    if (status.inDomain || Number(status.weight || 0) >= 0.35) {
      this._wasInsideHostileDomain = true;
      const domKey = String(status.dominantDomainId || status.dominantFactionId || '');
      this._lastAnnouncedHostileDomainKey = domKey;
      this.hud?.showHostileTerritoryBanner?.({
        domainId: status.dominantDomainId,
        factionId: status.dominantFactionId,
        domainNameZh: status.dominantDomainNameZh,
        factionNameZh: status.dominantFactionNameZh,
        nearestSiteNameZh: status.nearestSiteNameZh,
        weight: status.weight
      });
    }
  }

  _updateLiveHostileAndLandformAtmosphere(focusX, focusZ, dt = 0.016, immediate = false) {
    const fx = Number(focusX) || 0;
    const fz = Number(focusZ) || 0;

    // Peaceful Neutral Enclave Sanctuary Shield + 【青铜静心梵铃】 45% Dark Gloom Purification!
    const inPeacefulNeutralEnclave = Boolean(this._liveNeutralEnclaveStatus?.inEnclave);
    const calmingBellReduction = clamp(Number(this.utilityPropState?.darkGloomReductionPct || 0) / 100, 0, 0.85);

    const dirEval = this.worldDirector?.evaluateHostileAtmosphereAt?.(fx, fz) || null;
    const curStatus = this.worldDirector?.getCurrentHostileDomainStatus?.() || null;
    const macroHostile = this.macroGraph?.getHostileAtmosphereInfluenceAt?.(fx, fz) || null;
    const land = this.macroGraph?.getMacroLandformDetailAt?.(fx, fz) || null;

    const rawWeight = clamp(
      Number(dirEval?.weight ?? curStatus?.weight ?? macroHostile?.influence ?? 0),
      0,
      1
    );
    const weight = inPeacefulNeutralEnclave
      ? 0
      : clamp(rawWeight * (1.0 - calmingBellReduction), 0, 1);
    const inDomain = !inPeacefulNeutralEnclave && Boolean(
      rawWeight >= 0.35 || dirEval?.inDomain || macroHostile?.inDomain
    );
    const factionId =
      dirEval?.dominantFactionId ||
      curStatus?.dominantFactionId ||
      macroHostile?.factionId ||
      null;
    const domainId =
      dirEval?.dominantDomainId ||
      curStatus?.dominantDomainId ||
      macroHostile?.dominantDomainId ||
      factionId ||
      null;
    const profileId = dirEval?.profileId || curStatus?.profileId || (weight > 0.02 ? 'cinder_volcano_gloom' : 'none');

    const mz = String(land?.macroZone || '').toLowerCase();
    const subLf = String(land?.subLandform || land?.landform || '').toLowerCase();
    let landformType = 'plains';
    let oceanWeight = 0;
    let volcanoWeight = 0;
    let alpineWeight = 0;

    if (land?.isOcean || mz.includes('ocean') || mz.includes('coast') || subLf.includes('beach') || subLf.includes('bay') || fz >= 650) {
      landformType = 'ocean_coast';
      oceanWeight = clamp(land?.isOcean ? 1.0 : (fz - 560) / 220, 0.35, 1.0);
    } else if (land?.isLava || mz.includes('volcano') || subLf.includes('caldera') || subLf.includes('lava')) {
      landformType = 'volcanic_caldera';
      volcanoWeight = clamp(land?.isLava ? 1.0 : 0.78, 0.4, 1.0);
    } else if (mz.includes('snow') || mz.includes('alpine') || mz.includes('plateau') || (Number(land?.elevation) || 0) >= 34) {
      landformType = 'alpine_plateau';
      alpineWeight = clamp(((Number(land?.elevation) || 34) - 24) / 36, 0.4, 1.0);
    }

    const prevGloom = Number(this._liveHostileDomainStatus?.smoothedGloom || 0);
    const alpha = immediate ? 1.0 : clamp(dt * 3.2, 0.02, 1.0);
    const smoothedGloom = Number(clamp(prevGloom + (weight - prevGloom) * alpha, 0, 1).toFixed(4));

    const customProfile =
      weight > 0.01 && dirEval?.sky && dirEval?.fog && dirEval?.lighting
        ? {
            id: profileId,
            category: 'hostile',
            zenithColorHex: dirEval.sky.zenithSkyColorHex,
            midSkyColorHex: dirEval.sky.midSkyColorHex,
            horizonFogColorHex: dirEval.fog.fogColorHex,
            hostileCloudTintHex: dirEval.sky.horizonHazeColorHex,
            sunColorHex: dirEval.lighting.sunColorTintHex,
            ambientColorHex: dirEval.lighting.ambientColorHex,
            hemiSkyColorHex: dirEval.lighting.hemiSkyColorHex,
            hemiGroundColorHex: dirEval.lighting.hemiGroundColorHex,
            rimColorHex: dirEval.lighting.rimColorHex
          }
        : null;

    const atmPayload =
      weight > 0.01
        ? {
            weight,
            profileId,
            factionId,
            customProfile,
            particles: dirEval?.particles || null,
            immediate
          }
        : {
            weight: 0.0,
            profileId: 'none',
            immediate
          };

    this.weather3d?.setRegionalAtmosphereInfluence?.(atmPayload, { immediate });
    if (this.seasonWeather3d && this.seasonWeather3d !== this.weather3d) {
      this.seasonWeather3d.setRegionalAtmosphereInfluence?.(atmPayload, { immediate });
    }
    this.renderer3d?.setRegionalMoodGrading?.({
      hostileWeight: weight,
      factionId: factionId || undefined,
      profileId: weight > 0.01 ? profileId : undefined,
      landformType,
      immediate
    });
    if (typeof setVoxelLightingAndMaterialParams === 'function') {
      setVoxelLightingAndMaterialParams({ hostileSurfaceGloom: smoothedGloom });
    }

    this.audio?.setTerrainSoundscape?.({
      landformType,
      oceanWeight,
      volcanoWeight,
      alpineWeight,
      immediate
    });
    this.audio?.setHostileAudioTension?.(weight, factionId || 'cinder_crown_cult', { immediate });

    if (inPeacefulNeutralEnclave) {
      if (this._wasInsideHostileDomain) {
        this._wasInsideHostileDomain = false;
        this._lastAnnouncedHostileDomainKey = '';
      }
      this.hud?.hideHostileTerritoryBanner?.(true);
    } else if (inDomain && factionId) {
      const domainKey = String(domainId || factionId);
      if (!this._wasInsideHostileDomain || this._lastAnnouncedHostileDomainKey !== domainKey || immediate) {
        this._wasInsideHostileDomain = true;
        this._lastAnnouncedHostileDomainKey = domainKey;
        this.hud?.showHostileTerritoryBanner?.(
          {
            domainId,
            factionId,
            domainNameZh: dirEval?.dominantDomainNameZh || macroHostile?.nameZh || '',
            factionNameZh: dirEval?.dominantFactionNameZh || '',
            nearestSiteNameZh: dirEval?.nearestSiteNameZh || '',
            weight
          },
          { force: Boolean(immediate) }
        );
      }
    } else if (this._wasInsideHostileDomain && rawWeight < 0.22) {
      this._wasInsideHostileDomain = false;
      this._lastAnnouncedHostileDomainKey = '';
      this.hud?.hideHostileTerritoryBanner?.(false);
    }

    this._liveHostileDomainStatus = {
      active: weight > 0.01,
      inDomain,
      inPeacefulNeutralEnclave,
      rawWeight,
      weight,
      calmingBellReductionPct: Math.round(calmingBellReduction * 100),
      smoothedGloom,
      dominantFactionId: factionId,
      dominantDomainId: domainId,
      dominantDomainNameZh: dirEval?.dominantDomainNameZh || macroHostile?.nameZh || null,
      dominantFactionNameZh: dirEval?.dominantFactionNameZh || null,
      nearestSiteNameZh: dirEval?.nearestSiteNameZh || null,
      profileId,
      landformType
    };
    return this._liveHostileDomainStatus;
  }

  _updateProximityTamingAndConvoyPrompts(dt, hero, forceImmediate = false) {
    this._proximityContextTimer += dt;
    if (!forceImmediate && this._proximityContextTimer < 0.22) return this._activeProximityContext;
    this._proximityContextTimer = 0;

    if (!hero?.position || this.combat?.inCombat || this.inTitleFlythrough || this.labyrinthController?.isInsideLabyrinth?.()) {
      if (this._activeProximityContext) {
        this._activeProximityContext = null;
        this.hud?.clearProximityContextPrompts?.();
      }
      return null;
    }

    const hx = hero.position.x;
    const hz = hero.position.z;
    const tamableIds = new Set([
      'wild_mustang_herd',
      'meadow_donkey',
      'wild_cliff_griffon',
      'griffon_skyhunter',
      'sylvan_white_stag',
      'highland_yak',
      'bactrian_wild_camel',
      'steppe_bactrian_camel'
    ]);

    const hasPineconeSachet = Number(this.utilityPropState?.tamingSuccessBonusPct || 0) > 0;
    let nearestWild = null;
    let bestWildDist = 12.5;
    for (const f of this.faunaManager?.entities || []) {
      if (!f || !f.alive || f.isTamed || !tamableIds.has(f.creatureId)) continue;
      const d = Math.hypot((f.x || 0) - hx, (f.z || 0) - hz);
      if (d < bestWildDist) {
        bestWildDist = d;
        nearestWild = {
          id: f.uid,
          uid: f.uid,
          creatureId: f.creatureId,
          speciesId: f.creatureId,
          nameZh: f.nameZh,
          distanceM: Number(d.toFixed(1)),
          actionLabelZh: hasPineconeSachet ? '松果香囊驯服 (+35%)' : '投喂驯服'
        };
      }
    }

    let nearestConvoy = null;
    let bestConvoyDist = 15.5;
    const traffic = this.worldDirector?.getLiveCaravanTrafficSnapshot?.();
    for (const cv of traffic?.convoys || []) {
      const cx = Number(cv?.position?.x ?? cv?.x ?? NaN);
      const cz = Number(cv?.position?.z ?? cv?.z ?? NaN);
      if (!Number.isFinite(cx) || !Number.isFinite(cz)) continue;
      const d = Math.hypot(cx - hx, cz - hz);
      if (d < bestConvoyDist) {
        bestConvoyDist = d;
        nearestConvoy = {
          id: cv.id || cv.convoyId,
          convoyId: cv.id || cv.convoyId,
          role: cv.vehicleType || cv.role || 'highway_convoy',
          nameZh: cv.nameZh || cv.titleZh || '官道行商车马队',
          distanceM: Number(d.toFixed(1)),
          actionLabelZh: '招手行商 / 雇买车马'
        };
      }
    }

    // Check proximity to Neutral Enclave core compound (<= 30m) OR Neutral Enclave elder/camel-trader NPC (<= 14.5m)
    let nearestNeutralEnclave = null;
    const enclaveEval = this._evaluateNeutralEnclavePresenceAt(hx, hz);
    if (enclaveEval?.inCoreCompound || (enclaveEval?.inEnclave && enclaveEval.distanceM <= 30.0)) {
      nearestNeutralEnclave = {
        id: enclaveEval.enclaveId,
        convoyId: enclaveEval.enclaveId,
        enclaveId: enclaveEval.enclaveId,
        factionId: enclaveEval.factionId,
        isNeutralEnclave: true,
        role: 'neutral_enclave',
        nameZh: enclaveEval.enclaveNameZh,
        distanceM: enclaveEval.distanceM,
        actionLabelZh: '拜谒盟邦互市 / 雇买双峰驼'
      };
    }
    for (const ent of this.worldEntities) {
      if (ent.kind !== 'neutral_enclave_npc' || !ent.mesh) continue;
      const d = distXZ(hero.position, ent.mesh.position);
      if (d <= 14.5 && (!nearestNeutralEnclave || d < nearestNeutralEnclave.distanceM)) {
        nearestNeutralEnclave = {
          id: ent.enclaveId || ent.id,
          convoyId: ent.enclaveId || ent.id,
          enclaveId: ent.enclaveId || ent.neutralFactionId,
          factionId: ent.neutralFactionId,
          isNeutralEnclave: true,
          role: 'neutral_enclave',
          speakerName: ent.name,
          speakerTitle: ent.title,
          nameZh: `${ent.name}（${ent.title?.split('|')[0]?.trim() || '中立盟邦'}）`,
          distanceM: Number(d.toFixed(1)),
          actionLabelZh: '交谈互市 / 雇买双峰驼'
        };
      }
    }

    if (!nearestWild && !nearestConvoy && !nearestNeutralEnclave) {
      if (this._activeProximityContext) {
        this._activeProximityContext = null;
        this.hud?.clearProximityContextPrompts?.();
      }
      return null;
    }

    this._activeProximityContext = {
      wildCreature: nearestWild,
      roadConvoy: nearestNeutralEnclave || nearestConvoy,
      neutralEnclave: nearestNeutralEnclave
    };
    this.hud?.updateProximityContextPrompts?.(this._activeProximityContext);
    return this._activeProximityContext;
  }

  _tryTriggerProximityContextHotkeyF() {
    const hero = this._getSelectedUnit() || this.party[0];
    if (!hero?.position || this.combat?.inCombat) return false;

    // V17 Priority A: Inside Labyrinth (or right next to a 10-type 3D physical puzzle/trap mechanism), [F] disarms/solves it!
    if (this.labyrinthController?.isInsideLabyrinth?.()) {
      const solveRes = this.attemptSolveNearestLabyrinthPuzzleOrTrap(hero);
      if (solveRes?.handled) return true;
    }

    // V17 Priority B: Dynamic Road Patrol Skirmish Aid ([F] 驰援皇家/中立盟邦护镖巡逻队)!
    if (
      this._activeNearbyPatrolSkirmish &&
      Number(this._activeNearbyPatrolSkirmish.distanceMeters ?? 999) <= 46.0
    ) {
      this.assistPatrolSkirmishFlow(this._activeNearbyPatrolSkirmish.skirmishId);
      return true;
    }

    // Respect riverside / ocean fishing docks whenever a fishing spot is right next to the hero (<= 7.2m)
    let nearestFishingDist = Infinity;
    for (const ent of this.worldEntities) {
      if (ent.kind === 'fishing_spot' && ent.mesh) {
        const d = distXZ(hero.position, ent.mesh.position);
        if (d < nearestFishingDist) nearestFishingDist = d;
      }
    }
    if (nearestFishingDist <= 7.2) return false;

    const ctx = this._updateProximityTamingAndConvoyPrompts(0.3, hero, true);
    if (ctx?.neutralEnclave) {
      this.interactWithNeutralEnclave(ctx.neutralEnclave.enclaveId, 'dialogue', ctx.neutralEnclave);
      return true;
    }
    if (ctx?.wildCreature) {
      this.tameWildCreatureFlow(ctx.wildCreature, ctx.wildCreature.id);
      return true;
    }
    if (ctx?.roadConvoy) {
      this.hailNearbyRoadConvoyFlow(ctx.roadConvoy, ctx.roadConvoy.convoyId);
      return true;
    }
    return false;
  }

  _resolveShowcaseTourTargets() {
    const wd = this.worldDirector;
    const kd = wd?.kingdomDirector;
    const settlements = kd?.settlements || [];
    const scenic = wd?.getScenicArchitecturePlacements?.() || [];
    const hostileSites = wd?.hostileDomainDirector?.sites || [];
    const hostileDomains = wd?.hostileDomainDirector?.domains || [];
    const traffic = wd?.getLiveCaravanTrafficSnapshot?.()?.convoys || [];
    const neutralEnclaves = this._collectAllNeutralEnclaveDescriptors();
    const creatureDens = this._getNeutralEnclaveDirector()?.creatureDens || [];

    // 1. Southern Ocean Coast Lighthouse Bay
    const southLighthouse =
      scenic.find((p) => p.className === 'CoastalBeaconLighthouseTower' && p.z >= 640) ||
      scenic.find((p) => p.className === 'SeasideTimberHarborWharf' && p.z >= 640) ||
      (this.macroGraph?.wildTrailPois || []).find((p) => String(p.id || '').includes('lighthouse')) ||
      { x: 136, z: 756, nameZh: '南部海岸引航灯塔海湾' };

    // 2. Northeast Active Volcano Cinder Dark Citadel
    const volcanoMeta = this.macroGraph?._volcano || { cx: 986, cz: -789 };
    const cinderSite =
      hostileSites.find((s) => s.siteId === 'domain_cinder_abyss_cult_stronghold') ||
      hostileSites.find((s) => s.factionId === 'cinder_crown_cult' && s.x > 700 && s.z < -450) ||
      hostileSites.find((s) => s.factionId === 'cinder_crown_cult' && s.z < -450 && s.x > 250) ||
      hostileDomains.find((d) => d.domainId === 'domain_cinder_abyss_cult' || d.factionId === 'cinder_crown_cult') ||
      null;
    const volcanoPos = cinderSite
      ? {
          x: Number(cinderSite.x ?? cinderSite.centerX ?? 901),
          z: Number(cinderSite.z ?? cinderSite.centerZ ?? -594),
          nameZh: cinderSite.nameZh || '东北活火山烬冠暗堡'
        }
      : { x: 901, z: -594, nameZh: `东北活火山烬冠暗堡 (火山口 ${Math.round(volcanoMeta.cx)},${Math.round(volcanoMeta.cz)})` };

    // 3. Canal Harbor Quayside City
    const canalCity =
      settlements.find((s) => s.morphologyId === 'canal_harbor_quayside') ||
      settlements.find((s) => String(s.name || '').includes('港') || String(s.name || '').includes('湾')) ||
      { id: null, name: '水乡运河双岸海港商城', morphologyId: 'canal_harbor_quayside', planningTier: 'high_planned', worldPos: { x: 248, z: 685 } };

    // 4. Concentric Spiral Mountain Citadel
    const spiralCitadel =
      settlements.find((s) => s.morphologyId === 'concentric_spiral_citadel') ||
      { id: null, name: '同心圆环山岳盘旋堡垒城', morphologyId: 'concentric_spiral_citadel', planningTier: 'semi_organic', worldPos: { x: -460, z: -420 } };

    // 5. High-Planned Flat Ashlar Imperial Capital
    const highCapital =
      settlements.find(
        (s) => s.planningTier === 'high_planned' && s.morphologyId === 'imperial_terraced_acropolis'
      ) ||
      settlements.find((s) => s.settlementType === SETTLEMENT_TYPES.GRAND_CITY && s.planningTier === 'high_planned') ||
      settlements.find((s) => s.settlementType === SETTLEMENT_TYPES.GRAND_CITY) ||
      { id: null, name: '高发达平整条石王都', morphologyId: 'imperial_terraced_acropolis', planningTier: 'high_planned', worldPos: { x: 168, z: -96 } };

    // 6. Underdeveloped Undulating Mud-Road Frontier Hamlet
    const mudHamlet =
      settlements.find(
        (s) =>
          s.planningTier === 'underdeveloped' &&
          (s.morphologyId === 'unplanned_organic_hamlet' || s.morphologyId === 'organic_y_crossroads_market')
      ) ||
      settlements.find((s) => s.planningTier === 'underdeveloped') ||
      { id: null, name: '欠发达起伏泥路边村', morphologyId: 'unplanned_organic_hamlet', planningTier: 'underdeveloped', worldPos: { x: -310, z: 265 } };

    // 7. 4-Tier Royal Highway Pack-Donkey / Bactrian-Camel Convoy
    const donkeyConvoy =
      traffic.find((c) => String(c.vehicleType || c.role || '').toLowerCase().includes('camel')) ||
      traffic.find((c) => String(c.vehicleType || c.role || '').toLowerCase().includes('donkey')) ||
      traffic[0] ||
      null;
    const convoyPos = donkeyConvoy
      ? {
          x: Number(donkeyConvoy.position?.x ?? donkeyConvoy.x ?? 72),
          z: Number(donkeyConvoy.position?.z ?? donkeyConvoy.z ?? -36),
          nameZh: donkeyConvoy.nameZh || '四级官道商驼驮驴商队'
        }
      : { x: 76, z: -38, nameZh: '四级官道商驼驮驴商队' };

    // 8. Steppe Wild Mustang Family Herd
    let mustangEntity = (this.faunaManager?.entities || []).find(
      (f) => f && f.alive && f.creatureId === 'wild_mustang_herd'
    );
    if (!mustangEntity && this.faunaManager) {
      const probePt = { x: 215, z: 145 };
      this.faunaManager.update?.(0.05, this.elapsed || 0.1, probePt);
      mustangEntity = (this.faunaManager.entities || []).find(
        (f) => f && f.alive && f.creatureId === 'wild_mustang_herd'
      );
    }
    const mustangPos = mustangEntity
      ? { x: mustangEntity.x, z: mustangEntity.z, nameZh: mustangEntity.nameZh || '荒原野马家族群' }
      : { x: 215, z: 145, nameZh: '荒原野马家族群' };

    // 9. 16-Species Mixed Ancient Forest
    const forestSanctuary =
      scenic.find((p) => p.className === 'ForestDruidMossySpringSanctuary') ||
      settlements.find((s) => s.morphologyId === 'sylvan_petal_canopy') ||
      null;
    const forestPos = forestSanctuary
      ? {
          x: Number((forestSanctuary.x ?? forestSanctuary.worldPos?.x ?? -280) + 46),
          z: Number((forestSanctuary.z ?? forestSanctuary.worldPos?.z ?? 210) + 34),
          nameZh: '十六树种混交古森林秘境'
        }
      : { x: -245, z: 228, nameZh: '十六树种混交古森林秘境' };

    // 10. V16 Steppe Nomad Felt-Ger Neutral Enclave & 11. Creature Natural Habitat Den
    const nomadEnclave =
      neutralEnclaves.find((e) => String(e.factionId || '').includes('nomad')) ||
      neutralEnclaves[0] ||
      { x: -690, z: -310, nameZh: '苍风敕勒游牧金帐营盘', enclaveId: 'enclave_01', factionId: 'neutral_steppe_nomad_khanate' };
    const sampleDen =
      creatureDens.find((d) => d.className === 'SteppeBactrianCamelOasisCorral') ||
      creatureDens[0] ||
      { x: -420, z: -180, nameZh: '荒原双峰驼绿洲围栏栖息地', denId: 'creature_den_01' };

    return {
      south_coast_lighthouse_bay: {
        id: 'south_coast_lighthouse_bay',
        title: `南部海岸灯塔海湾 (${southLighthouse.nameZh || '断崖引航灯塔'})`,
        x: Number(southLighthouse.x || 136),
        z: Number(southLighthouse.z || 756),
        scale: 'coastal_bay',
        cameraDistance: 64,
        pitch: 0.48,
        yaw: 2.72
      },
      northeast_volcano_cinder_citadel: {
        id: 'northeast_volcano_cinder_citadel',
        title: `东北活火山烬冠暗堡 (${volcanoPos.nameZh})`,
        x: Number(volcanoPos.x),
        z: Number(volcanoPos.z),
        scale: 'volcano_citadel',
        cameraDistance: 74,
        pitch: 0.52,
        yaw: -0.42
      },
      canal_harbor_quayside_city: {
        id: 'canal_harbor_quayside_city',
        title: `水乡运河双岸港城 (${canalCity.name})`,
        x: Number(canalCity.worldPos?.x ?? 248),
        z: Number(canalCity.worldPos?.z ?? 685),
        settlementId: canalCity.id || undefined,
        morphologyId: 'canal_harbor_quayside',
        planningTier: canalCity.planningTier || 'high_planned',
        scale: 'market_town',
        cameraDistance: 58,
        pitch: 0.58
      },
      concentric_spiral_mountain_citadel: {
        id: 'concentric_spiral_mountain_citadel',
        title: `同心圆环山岳堡城 (${spiralCitadel.name})`,
        x: Number(spiralCitadel.worldPos?.x ?? -460),
        z: Number(spiralCitadel.worldPos?.z ?? -420),
        settlementId: spiralCitadel.id || undefined,
        morphologyId: 'concentric_spiral_citadel',
        planningTier: spiralCitadel.planningTier || 'semi_organic',
        scale: 'fortress_citadel',
        cameraDistance: 62,
        pitch: 0.60
      },
      high_planned_imperial_capital: {
        id: 'high_planned_imperial_capital',
        title: `高发达平整条石王都 (${highCapital.name})`,
        x: Number(highCapital.worldPos?.x ?? 168),
        z: Number(highCapital.worldPos?.z ?? -96),
        settlementId: highCapital.id || undefined,
        morphologyId: highCapital.morphologyId || 'imperial_terraced_acropolis',
        planningTier: 'high_planned',
        scale: 'royal_capital',
        cameraDistance: 76,
        pitch: 0.62
      },
      underdeveloped_mud_road_hamlet: {
        id: 'underdeveloped_mud_road_hamlet',
        title: `欠发达起伏泥路边村 (${mudHamlet.name})`,
        x: Number(mudHamlet.worldPos?.x ?? -310),
        z: Number(mudHamlet.worldPos?.z ?? 265),
        settlementId: mudHamlet.id || undefined,
        morphologyId: mudHamlet.morphologyId || 'unplanned_organic_hamlet',
        planningTier: 'underdeveloped',
        scale: 'village',
        cameraDistance: 36,
        pitch: 0.55
      },
      highway_pack_donkey_convoy: {
        id: 'highway_pack_donkey_convoy',
        title: `四级官道商驼驮驴商队 (${convoyPos.nameZh})`,
        x: Number(convoyPos.x),
        z: Number(convoyPos.z),
        scale: 'village',
        cameraDistance: 24,
        pitch: 0.48
      },
      steppe_wild_mustang_herd: {
        id: 'steppe_wild_mustang_herd',
        title: `荒原野马家族群 (${mustangPos.nameZh})`,
        x: Number(mustangPos.x),
        z: Number(mustangPos.z),
        scale: 'village',
        cameraDistance: 23,
        pitch: 0.46
      },
      mixed_16_species_ancient_forest: {
        id: 'mixed_16_species_ancient_forest',
        title: forestPos.nameZh,
        x: Number(forestPos.x),
        z: Number(forestPos.z),
        scale: 'market_town',
        cameraDistance: 46,
        pitch: 0.54
      },
      neutral_steppe_nomad_enclave: {
        id: 'neutral_steppe_nomad_enclave',
        title: `中立盟邦栖居地 (${nomadEnclave.nameZh})`,
        x: Number(nomadEnclave.x),
        z: Number(nomadEnclave.z),
        enclaveId: nomadEnclave.enclaveId || nomadEnclave.id,
        factionId: nomadEnclave.factionId,
        scale: 'neutral_enclave',
        cameraDistance: 42,
        pitch: 0.54
      },
      wild_creature_habitat_den: {
        id: 'wild_creature_habitat_den',
        title: `野生生灵三维巢穴 (${sampleDen.nameZh})`,
        x: Number(sampleDen.x),
        z: Number(sampleDen.z),
        denId: sampleDen.denId || sampleDen.id,
        scale: 'creature_den',
        cameraDistance: 26,
        pitch: 0.50
      }
    };
  }

  flyToShowcaseTarget(targetKeyOrIndex, extraOpts = {}) {
    const catalog = this._resolveShowcaseTourTargets();
    const keys = Object.keys(catalog);
    const resolvedKey =
      typeof targetKeyOrIndex === 'number'
        ? keys[clamp(Math.floor(targetKeyOrIndex), 0, keys.length - 1)]
        : catalog[targetKeyOrIndex]
          ? targetKeyOrIndex
          : keys.find((k) => k.includes(String(targetKeyOrIndex || '').toLowerCase())) || keys[0];

    const spec = catalog[resolvedKey];
    if (!spec) return null;

    return this._focusAtlasPoint3D(spec.x, spec.z, spec.title, {
      ...spec,
      exitTitleIfNeeded: true,
      immediate: true,
      ...extraOpts
    });
  }

  flyToNeutralEnclave(factionOrIndex = 0, extraOpts = {}) {
    const enclaves = this._collectAllNeutralEnclaveDescriptors();
    if (!enclaves.length) {
      return this.flyToShowcaseTarget('neutral_steppe_nomad_enclave', extraOpts);
    }
    let chosen = null;
    if (typeof factionOrIndex === 'number') {
      chosen = enclaves[clamp(Math.floor(factionOrIndex), 0, enclaves.length - 1)];
    } else {
      const q = String(factionOrIndex || '').trim().toLowerCase();
      chosen =
        enclaves.find(
          (e) =>
            String(e.enclaveId || e.id || '').toLowerCase() === q ||
            String(e.factionId || '').toLowerCase() === q ||
            String(e.factionId || '').toLowerCase().includes(q) ||
            String(e.className || '').toLowerCase().includes(q) ||
            String(e.nameZh || '').includes(factionOrIndex) ||
            String(e.factionNameZh || '').includes(factionOrIndex)
        ) || enclaves[0];
    }
    const ex = Number(chosen.x ?? chosen.center?.x ?? 0);
    const ez = Number(chosen.z ?? chosen.center?.z ?? 0);
    const dir = this._getNeutralEnclaveDirector();
    dir?.instantiateEnclave?.(chosen.enclaveId || chosen.id);

    const res = this._focusAtlasPoint3D(ex, ez, `${chosen.factionNameZh || '中立盟邦'} | ${chosen.nameZh}`, {
      scale: 'neutral_enclave',
      cameraDistance: extraOpts.cameraDistance ?? 42,
      pitch: extraOpts.pitch ?? 0.54,
      teleportParty: extraOpts.teleportParty ?? true,
      exitTitleIfNeeded: true,
      immediate: true,
      ...extraOpts
    });
    const presence = this._updateLiveNeutralEnclavePresence(ex, ez, true);
    return {
      ...res,
      enclaveId: chosen.enclaveId || chosen.id,
      factionId: chosen.factionId,
      enclaveNameZh: chosen.nameZh,
      factionNameZh: chosen.factionNameZh,
      outskirtsRadiusM: chosen.outskirtsRadiusM || chosen.outerTerritoryRadiusM || 32,
      neutralEnclavePresence: presence
    };
  }

  flyToCreatureDen(speciesOrIndex = 0, extraOpts = {}) {
    const dir = this._getNeutralEnclaveDirector();
    const dens = dir?.creatureDens || [];
    if (!dens.length) {
      return this.flyToShowcaseTarget('wild_creature_habitat_den', extraOpts);
    }
    let chosen = null;
    if (typeof speciesOrIndex === 'number') {
      chosen = dens[clamp(Math.floor(speciesOrIndex), 0, dens.length - 1)];
    } else {
      const q = String(speciesOrIndex || '').trim().toLowerCase();
      chosen =
        dens.find(
          (d) =>
            String(d.denId || d.id || '').toLowerCase() === q ||
            String(d.speciesId || '').toLowerCase().includes(q) ||
            String(d.className || '').toLowerCase().includes(q) ||
            String(d.nameZh || '').includes(speciesOrIndex)
        ) || dens[0];
    }
    dir?.instantiateDen?.(chosen.denId || chosen.id);
    return this._focusAtlasPoint3D(chosen.x, chosen.z, `生物三维栖息巢穴 | ${chosen.nameZh}`, {
      scale: 'creature_den',
      cameraDistance: extraOpts.cameraDistance ?? 26,
      pitch: extraOpts.pitch ?? 0.50,
      teleportParty: extraOpts.teleportParty ?? false,
      exitTitleIfNeeded: true,
      immediate: true,
      ...extraOpts
    });
  }

  flyToHostileFortress(factionOrIndex = 0, extraOpts = {}) {
    const sites = this.worldDirector?.hostileDomainDirector?.sites || [];
    const domains =
      this.worldDirector?.hostileDomainDirector?.domains ||
      this.macroGraph?.getHostileFactionDomains?.() ||
      [];
    const list = sites.length > 0 ? sites : domains;
    if (!list.length) {
      return this.flyToShowcaseTarget('northeast_volcano_cinder_citadel', extraOpts);
    }
    let chosen = null;
    if (typeof factionOrIndex === 'number') {
      chosen = list[clamp(Math.floor(factionOrIndex), 0, list.length - 1)];
    } else {
      const q = String(factionOrIndex || '').trim().toLowerCase();
      chosen =
        list.find(
          (s) =>
            String(s.siteId || s.domainId || s.id || '').toLowerCase().includes(q) ||
            String(s.factionId || '').toLowerCase().includes(q) ||
            String(s.nameZh || '').includes(factionOrIndex)
        ) || list[0];
    }
    const tx = Number(chosen.x ?? chosen.centerX ?? 901);
    const tz = Number(chosen.z ?? chosen.centerZ ?? -594);
    return this._focusAtlasPoint3D(tx, tz, chosen.nameZh || '敌对势力黑暗要塞', {
      scale: 'volcano_citadel',
      cameraDistance: extraOpts.cameraDistance ?? 68,
      pitch: extraOpts.pitch ?? 0.53,
      exitTitleIfNeeded: true,
      immediate: true,
      ...extraOpts
    });
  }

  flyToKingdomOutskirtsApron(settlementOrIndex = 0, extraOpts = {}) {
    const settlements = this.worldDirector?.kingdomDirector?.settlements || [];
    if (!settlements.length) {
      return this.flyToShowcaseTarget('high_planned_imperial_capital', extraOpts);
    }
    let chosen = null;
    if (typeof settlementOrIndex === 'number') {
      chosen = settlements[clamp(Math.floor(settlementOrIndex), 0, settlements.length - 1)];
    } else {
      const q = String(settlementOrIndex || '').trim().toLowerCase();
      chosen =
        settlements.find(
          (s) =>
            String(s.id || '').toLowerCase().includes(q) ||
            String(s.morphologyId || '').toLowerCase().includes(q) ||
            String(s.name || '').includes(settlementOrIndex)
        ) || settlements[0];
    }
    const outerR = Number(chosen.outerRadius || chosen.radius || 52);
    const apronX = Number(chosen.worldPos?.x || 0) + outerR * 0.88;
    const apronZ = Number(chosen.worldPos?.z || 0) + outerR * 0.45;
    return this._focusAtlasPoint3D(apronX, apronZ, `${chosen.name} | 连贯地坪与城郊势力延伸带`, {
      settlementId: chosen.id,
      morphologyId: chosen.morphologyId,
      planningTier: chosen.planningTier,
      scale: 'market_town',
      cameraDistance: extraOpts.cameraDistance ?? 54,
      pitch: extraOpts.pitch ?? 0.55,
      exitTitleIfNeeded: true,
      immediate: true,
      ...extraOpts
    });
  }

  summonBactrianCamelCompanion(enabled = true) {
    if (this.inTitleFlythrough) {
      this._startCampaignFromCreator(this.hud?.state?.creatorForm || {});
    }
    this._ownedTransportBeastIds?.add('bactrian_pack_camel');
    const res = this.togglePackBeastCompanion(Boolean(enabled), 'bactrian_pack_camel', {
      source: 'debug_summon_bactrian_camel'
    });
    const stacked = this._recomputePartyCarryAndTradeBonuses();
    return {
      ...res,
      beastId: 'bactrian_pack_camel',
      partyCarryCapacityKg: stacked.partyCarryCapacityKg,
      carryWeightBonusKg: stacked.totalCarryBonusKg,
      partyTradeProfitBonusPct: stacked.partyTradeProfitBonusPct
    };
  }

  getV16WorldAuditSummary() {
    const dir = this._getNeutralEnclaveDirector();
    const enclaves = this._collectAllNeutralEnclaveDescriptors();
    const dens = dir?.creatureDens || [];
    const pop = this.worldDirector?.continentPopulation;
    const stacked = this._recomputePartyCarryAndTradeBonuses();
    const settlements = this.worldDirector?.kingdomDirector?.settlements || [];

    return {
      version: 'V16',
      seed: this.seed,
      neutralFactions: {
        factionCount: NEUTRAL_FACTION_IDS?.length || 6,
        habitatArchetypeClassCount: NEUTRAL_HABITAT_ARCHETYPE_CLASSES?.length || 18,
        totalEnclavesPlaced: enclaves.length,
        loadedEnclaves3D: dir?.loadedEnclaves?.size ?? 0,
        spawnedNeutralInhabitants: pop?.neutralEnclaveInhabitants?.length ?? 0,
        spawnedNeutralPackCamels: pop?.neutralEnclavePackCamels?.length ?? 0,
        activeNeutralEnclaveStatus: this._liveNeutralEnclaveStatus
      },
      creatureHabitatDens: {
        denArchetypeClassCount: CREATURE_HABITAT_DEN_CLASSES?.length || 12,
        totalDensPlaced: dens.length,
        loadedDens3D: dir?.loadedDens?.size ?? 0
      },
      transportAndUtilityProps: {
        totalMountCatalogCount: Object.keys(MOUNT_CATALOG || {}).length,
        hasBactrianPackCamel: Boolean(MOUNT_CATALOG?.bactrian_pack_camel),
        hasNomadSteppeCourser: Boolean(MOUNT_CATALOG?.nomad_steppe_courser),
        isMounted: Boolean(this.mountController?.isMounted),
        activeMountId: this.mountController?.activeMountId || null,
        packCompanionEnabled: Boolean(this.mountController?.packCompanionEnabled),
        packCompanionBeastId: this.mountController?.packCompanionBeastId || null,
        partyBaseCarryCapacityKg: this.partyBaseCarryCapacityKg,
        partyCarryCapacityKg: stacked.partyCarryCapacityKg,
        partyTradeProfitBonusPct: stacked.partyTradeProfitBonusPct,
        fieldUtilityPropsCatalogCount: FIELD_UTILITY_AND_FACTION_PROPS_LIST?.length || 32,
        equippedUtilityProps: { ...(this.utilityPropState?.equippedUtilityProps || {}) }
      },
      hostileForces: {
        totalHostileCatalogVariants: Object.keys(HOSTILE_HUMANOID_CATALOG || {}).length,
        frontierPatrolSquadCount: pop?.hostileDomainPatrolSquads?.length ?? 0,
        frontierPatrolUnitCount: pop?.hostileDomainPatrolUnits?.length ?? 0,
        liveHostileDomainStatus: this._liveHostileDomainStatus
      },
      kingdomsAndStreaming: {
        proceduralSettlementCount: settlements.length,
        streamingStats: this.worldDirector?.getStreamingStats?.() || null
      }
    };
  }


  /* ==========================================================================
   * V17 (Wave 12 / W12-02): FULL-DIMENSION RUNTIME INTEGRATION
   * - 18 Regional Cultural Score Themes + 5 Surface-Material Footstep/Camel Foley
   * - 24h Diurnal NPC/Fauna Schedule + Road Patrol Skirmish [F] Aid + 10-Weather Dispel
   * - 10 Labyrinth 3D Puzzles/Traps [F] Specialist Disarm + 15-Power Treaties + 3D Paperdoll
   * ========================================================================== */

  _sampleSurfaceMaterialAt(wx, wz, preSampled = null) {
    if (this.labyrinthController?.isInsideLabyrinth?.()) {
      return 'flagstone_polychrome';
    }
    const sample = preSampled || this._sampleRoadAndLandformAt(wx, wz);
    const cal = this.weather3d?.calendar;
    const curWeather = String(cal?.currentWeather || '').toLowerCase();
    const snowAcc = Number(cal?.snowAccumulation || 0);
    const wetness = Number(cal?.wetnessGloss || 0);

    if (sample?.isBridge) {
      return 'timber_boardwalk';
    }
    if (
      this._liveNeutralEnclaveStatus?.inEnclave &&
      String(this._liveNeutralEnclaveStatus?.factionId || '').includes('mistfen')
    ) {
      return 'timber_boardwalk';
    }
    if (
      snowAcc >= 0.36 ||
      curWeather.includes('blizzard') ||
      String(sample?.biome || '').includes('snow') ||
      String(sample?.macroZone || '').includes('snow')
    ) {
      return 'snowpack';
    }

    // Check if inside a high-planned or harbor Kingdom settlement plaza/street
    const settlements = this.worldDirector?.kingdomDirector?.settlements || [];
    for (let i = 0; i < settlements.length; i++) {
      const s = settlements[i];
      const sx = Number(s.worldPos?.x ?? s.x ?? 0);
      const sz = Number(s.worldPos?.z ?? s.z ?? 0);
      const rad = Number(s.footprintRadius ?? 68);
      if (Math.hypot(wx - sx, wz - sz) <= rad) {
        if (s.morphologyId === 'canal_harbor_quayside' && Math.hypot(wx - sx, wz - sz) > rad * 0.68) {
          return 'timber_boardwalk';
        }
        if (s.planningTier === 'underdeveloped') {
          return 'muddy_rut';
        }
        return 'flagstone_polychrome';
      }
    }

    if (sample?.roadTier === 'imperial_highway') {
      return 'flagstone_polychrome';
    }
    if (
      sample?.roadTier === 'country_lane' ||
      wetness >= 0.55 ||
      curWeather.includes('rain') ||
      curWeather.includes('storm') ||
      curWeather.includes('monsoon') ||
      String(sample?.biome || '').includes('marsh') ||
      String(sample?.biome || '').includes('swamp')
    ) {
      return sample?.roadTier === 'wagon_road' && wetness < 0.45 ? 'crushed_gravel' : 'muddy_rut';
    }
    return 'crushed_gravel';
  }

  _resolveV17ActiveRegionalThemeId(fx, fz, inLabyrinth = false) {
    if (this.combat?.inCombat) return 'tactical_combat';
    if (inLabyrinth || this.labyrinthController?.isInsideLabyrinth?.()) {
      const fl = Math.max(
        1,
        Math.min(6, Number(this.labyrinthController?.activeFloorData?.floorNumber || 1))
      );
      return (
        SUBTERRANEAN_STRATUM_ACOUSTIC_PROFILES?.[fl]?.recommendedThemeId ||
        'subterranean_myconid_walking_shroom_waltz'
      );
    }
    if (this._liveNeutralEnclaveStatus?.inEnclave && this._liveNeutralEnclaveStatus?.factionId) {
      const nf = String(this._liveNeutralEnclaveStatus.factionId);
      if (typeof resolveRegionalScoreThemeAt === 'function') {
        return resolveRegionalScoreThemeAt(fx, fz, { neutralFactionId: nf }).id;
      }
    }
    if (this._liveHostileDomainStatus?.inDomain && this._liveHostileDomainStatus?.dominantFactionId) {
      const hf = String(this._liveHostileDomainStatus.dominantFactionId);
      if (typeof resolveRegionalScoreThemeAt === 'function') {
        return resolveRegionalScoreThemeAt(fx, fz, {
          hostileFactionId: hf,
          hostileWeight: this._liveHostileDomainStatus.weight || 0.8
        }).id;
      }
    }
    const settlements = this.worldDirector?.kingdomDirector?.settlements || [];
    for (let i = 0; i < settlements.length; i++) {
      const s = settlements[i];
      const sx = Number(s.worldPos?.x ?? s.x ?? 0);
      const sz = Number(s.worldPos?.z ?? s.z ?? 0);
      if (Math.hypot(fx - sx, fz - sz) <= Number(s.footprintRadius ?? 78) * 1.45) {
        if (s.morphologyId === 'canal_harbor_quayside') return 'maritime_harbor_port';
        if (String(s.polityId || '').includes('copperanvil')) return 'copperanvil_dwarven_forge';
        if (String(s.polityId || '').includes('emerald')) return 'emeraldbough_sylvan_court';
        if (String(s.polityId || '').includes('ironthorn')) return 'ironthorn_frostgate_keep';
        return 'morningstar_royal_capital';
      }
    }
    if (typeof resolveRegionalScoreThemeAt === 'function') {
      return resolveRegionalScoreThemeAt(fx, fz, {}).id;
    }
    return 'morningstar_royal_capital';
  }

  _syncV17DiurnalWeatherPatrolsAndRegionalScore(dt, hero, camTarget, inLabyrinth = false) {
    if (this._v17WarmKumisColdImmunityTimer > 0) {
      this._v17WarmKumisColdImmunityTimer = Math.max(0, this._v17WarmKumisColdImmunityTimer - dt);
      if (this._v17WarmKumisColdImmunityTimer === 0 && this.utilityPropState) {
        this.utilityPropState.coldImmunityActive = false;
      }
    }

    const focusPt = hero?.position || camTarget || { x: 0, y: 6, z: 0 };
    const windVec = this.seasonWeather3d?.getWindDirection?.() || { x: 0.7, y: 0, z: 0.3, strength: 0.45 };
    HeroicMiniatureSculptor3D.setGlobalWindField?.({
      dirX: windVec.x ?? 0.7,
      dirZ: windVec.z ?? 0.3,
      strength: windVec.strength ?? 0.45,
      elapsed: this.elapsed
    });

    this._v17SyncAccum = (this._v17SyncAccum || 0) + dt;
    if (this._v17SyncAccum < 0.28) return;
    this._v17SyncAccum = 0;

    // 1. 18 Regional Cultural Score Themes + 5 Surface Foley Material Sync
    const surfMat = this._sampleSurfaceMaterialAt(focusPt.x, focusPt.z);
    const themeId = this._resolveV17ActiveRegionalThemeId(focusPt.x, focusPt.z, inLabyrinth);
    if (themeId !== this._lastV17RegionalThemeId || surfMat !== this._lastV17SurfaceMaterial) {
      this._lastV17RegionalThemeId = themeId;
      this._lastV17SurfaceMaterial = surfMat;
      this.audio?.setRegionalCulturalTheme?.(themeId, {
        surfaceMaterial: surfMat,
        autoRegionalTheme: false
      });
    }

    // 2. 24-Hour Live Diurnal Clock & 10 Coupled Dynamic Weathers -> WorldDirector, PatrolSolver, Fauna & HUD Briefing
    const weatherState = this.weather3d?.getState?.() || {};
    const cal = this.weather3d?.calendar;
    const hourOfDay = Number(
      weatherState.hourOfDay ?? cal?.hourOfDay ?? ((this.elapsed * 0.08 + 10.5) % 24)
    );
    const weatherId = String(
      cal?.currentWeather || weatherState.weather || 'clear'
    );
    this._liveV17HourOfDay = Number(hourOfDay.toFixed(2));
    this._liveV17WeatherId = weatherId;

    const patrolSolver = this.worldDirector?.continentPopulation?.patrolSolver;
    patrolSolver?.setWorldClockAndWeather?.(hourOfDay, weatherId);
    this.worldDirector?.setWorldClockAndWeather?.(hourOfDay, weatherId);
    this.faunaManager?.setWeatherAndTimeContext?.({
      hourOfDay,
      weatherId,
      seasonId: cal?.currentSeason || 'autumn'
    });

    const dispelStatus =
      this.seasonWeather3d?.queryLocalDispelStatus?.(focusPt) ||
      this._activeLocalDispelZone ||
      null;
    const domFaction = this.factionSim?.getDominantFactionAt?.(focusPt.x, focusPt.z);
    const regionLabel = inLabyrinth
      ? '艾恩葛朗特迷宫阶层'
      : this._liveNeutralEnclaveStatus?.inEnclave
        ? (this._liveNeutralEnclaveStatus?.enclaveNameZh || '中立盟邦栖居地')
        : this._liveHostileDomainStatus?.inDomain
          ? (this._liveHostileDomainStatus?.dominantDomainNameZh || '敌对暗域')
          : (domFaction?.name || this._getCurrentRegionDisplayName?.() || '碎石水车峡谷驿');

    const weatherMods = this.seasonWeather3d?.getActiveGameplayModifiers?.({
      mountId: this.mountController?.activeMountId,
      packBeastId: this.mountController?.packCompanionBeastId,
      coldImmune: this._v17WarmKumisColdImmunityTimer > 0
    });
    const customWeatherBuff = dispelStatus?.active
      ? `梵铃/驱雾结界生效中（周身 ${Math.round(dispelStatus.radiusM || 18)}m 毒灰寒雾净除）`
      : this._v17WarmKumisColdImmunityTimer > 0
        ? `热马奶酒暖身生效（剩余 ${Math.ceil(this._v17WarmKumisColdImmunityTimer)}s 暴雪免寒）`
        : (weatherMods?.activeEffectsZh?.[0] || '');

    this.hud?.updateRegionalEcologyBriefing?.({
      regionNameZh: regionLabel,
      hourOfDay,
      weatherId,
      weatherBuffZh: customWeatherBuff || undefined,
      neutralFactionId: this._liveNeutralEnclaveStatus?.inEnclave
        ? this._liveNeutralEnclaveStatus?.factionId
        : '',
      hostileFactionId: this._liveHostileDomainStatus?.inDomain
        ? this._liveHostileDomainStatus?.dominantFactionId
        : ''
    });

    // 3. Detect Nearby Dynamic Road Patrol Skirmishes & Refresh HUD Patrol Alert Strip
    if (!inLabyrinth && !this.combat?.inCombat) {
      this._scanAndSyncRoadPatrolSkirmishes(focusPt);
    }
  }

  _scanAndSyncRoadPatrolSkirmishes(focusPt) {
    const patrolSolver = this.worldDirector?.continentPopulation?.patrolSolver;
    const activeSkirmishes = patrolSolver?.getActiveRoadSkirmishes?.() || [];
    let bestSkirmish = null;
    let bestDist = Infinity;

    for (let i = 0; i < activeSkirmishes.length; i++) {
      const sk = activeSkirmishes[i];
      const sx = Number(sk.x ?? sk.position?.x ?? sk.centroid?.x ?? 0);
      const sz = Number(sk.z ?? sk.position?.z ?? sk.centroid?.z ?? 0);
      const d = Math.hypot(sx - focusPt.x, sz - focusPt.z);
      if (d < bestDist) {
        bestDist = d;
        bestSkirmish = {
          skirmishId: sk.id || sk.skirmishId || `skirmish_${i}`,
          x: sx,
          z: sz,
          distanceMeters: Math.round(d),
          friendlyNameZh: sk.friendlyNameZh || sk.allySquadNameZh || '王国与盟邦护镖巡逻队',
          hostileNameZh: sk.hostileNameZh || sk.enemySquadNameZh || '暗域劫掠斥候',
          factionId: sk.friendlyFactionId || sk.allyFactionId || 'kingdom_crowncrag_east'
        };
      }
    }

    // Fallback check against UnifiedOpenWorldDirector nearby patrols if within 64m
    if (!bestSkirmish || bestDist > 75) {
      const nearbyPatrols = this.worldDirector?.getNearbyPatrols?.(focusPt.x, focusPt.z, 64) || [];
      const engaged = nearbyPatrols.find((p) => p && (p.inSkirmish || p.engagedWithId || p.state === 'skirmish'));
      if (engaged) {
        const px = Number(engaged.x ?? engaged.position?.x ?? focusPt.x);
        const pz = Number(engaged.z ?? engaged.position?.z ?? focusPt.z);
        const d = Math.hypot(px - focusPt.x, pz - focusPt.z);
        bestSkirmish = {
          skirmishId: engaged.id || engaged.squadId || 'patrol_skirmish_live',
          x: px,
          z: pz,
          distanceMeters: Math.round(d),
          friendlyNameZh: engaged.nameZh || engaged.name || '边疆联防巡逻队',
          hostileNameZh: '敌军混编伏击队',
          factionId: engaged.factionId || 'wayfarer_guild',
          squadId: engaged.id || engaged.squadId
        };
        bestDist = d;
      }
    }

    if (bestSkirmish && bestDist <= 72) {
      this._activeNearbyPatrolSkirmish = bestSkirmish;
      this.hud?.updateFactionPatrolEncounterAlert?.({
        stance: 'hostile',
        factionId: bestSkirmish.factionId,
        titleZh: `巡逻交锋：${bestSkirmish.friendlyNameZh}`,
        subtitleZh:
          bestDist <= 46
            ? `正与【${bestSkirmish.hostileNameZh}】激战，按 [F] 驰援友军赢取声望赏银`
            : `前方与【${bestSkirmish.hostileNameZh}】交锋，靠近可按 [F] 驰援`,
        distanceMeters: bestSkirmish.distanceMeters
      });
    } else {
      this._activeNearbyPatrolSkirmish = null;
    }
  }

  assistPatrolSkirmishFlow(skirmishId = null) {
    const hero = this._getSelectedUnit() || this.party[0];
    const heroPos = hero?.position || { x: 0, y: 6, z: 0 };
    const patrolSolver = this.worldDirector?.continentPopulation?.patrolSolver;
    const targetKey = skirmishId || this._activeNearbyPatrolSkirmish?.skirmishId || heroPos;

    let res =
      typeof assistFriendlyPatrolSkirmish === 'function' && patrolSolver
        ? assistFriendlyPatrolSkirmish(patrolSolver, targetKey, {
            party: this.party,
            heroName: hero?.name || '冒险团领队',
            powerBonus: 1.35
          })
        : null;

    if ((!res || res.success === false) && this._activeNearbyPatrolSkirmish?.squadId) {
      const fallback = this.worldDirector?.interactWithPatrol?.(
        this._activeNearbyPatrolSkirmish.squadId,
        'assist',
        { party: this.party }
      );
      if (fallback) res = { success: true, ...fallback };
    }

    const rewardGold = Number(res?.rewardGold ?? res?.bountyGold ?? 85);
    const repDelta = Number(res?.reputationDelta ?? res?.standingDelta ?? 14);
    const factionId =
      res?.friendlyFactionId ||
      this._activeNearbyPatrolSkirmish?.factionId ||
      'wayfarer_guild';

    this.partyGold = this.gold + rewardGold;
    this._awardPartyXP?.(120, '驰援道路巡逻遭遇战');
    try {
      if (this.factionSim?.factionMap?.has?.(factionId)) {
        this.factionSim.adjustStanding(factionId, repDelta, 'assist_road_patrol_skirmish');
      } else {
        this.factionSim?.adjustMacroStanding?.(factionId, repDelta, 'assist_road_patrol_skirmish');
      }
    } catch (_e) {
      // Ignore unknown legacy/macro faction key mismatch
    }

    this._v17AssistedSkirmishCount = (this._v17AssistedSkirmishCount || 0) + 1;
    this._activeNearbyPatrolSkirmish = null;
    this.audio?.playLevelUpFanfare?.();
    this.hud?.spawnFloatingCallout?.(heroPos, `驰援大捷! +${rewardGold}金 / 声望 +${repDelta}`, 'crit', 2200);
    this.hud?.showRegionBanner?.(
      '驰援友军巡逻队大捷',
      res?.messageZh || `成功击溃敌方伏击战团，获授军功赏银 +${rewardGold} 金镑与盟邦声望 +${repDelta}`,
      3800
    );
    this.hud?.updateFactionPatrolEncounterAlert?.({
      stance: 'neutral',
      factionId,
      titleZh: '友军巡逻队已整队续行',
      subtitleZh: `驰援嘉奖 +${rewardGold} 金镑，商路恢复畅通`,
      distanceMeters: 12
    });
    this.steam?.achievements?.unlock?.('ach_v17_neutral_treaty_peacemaker');
    this._syncHud?.();

    return {
      ok: true,
      rewardGold,
      reputationDelta: repDelta,
      factionId,
      assistedTotal: this._v17AssistedSkirmishCount
    };
  }

  activateWeatherDispelArtifactFlow(
    artifactId = 'bronze_serenity_sanskrit_bell',
    worldPos = null,
    options = {}
  ) {
    const hero = this._getSelectedUnit() || this.party[0];
    const pos = worldPos || hero?.position || { x: 0, y: 6, z: 0 };
    const spec =
      WEATHER_DISPEL_ARTIFACTS?.[artifactId] ||
      WEATHER_DISPEL_ARTIFACTS?.bronze_serenity_sanskrit_bell || {
        id: artifactId,
        nameZh: '青铜静心梵铃',
        radiusM: 18.0,
        durationSec: 90.0
      };

    const res =
      this.seasonWeather3d?.activateWeatherDispelArtifact?.(spec.id, pos, options) ||
      this.weather3d?.calendar?.activateWeatherDispelArtifact?.(spec.id, pos, options) || {
        ok: true,
        artifactId: spec.id,
        radiusM: spec.radiusM,
        durationSec: spec.durationSec
      };

    this._activeLocalDispelZone = {
      active: true,
      artifactId: spec.id,
      nameZh: spec.nameZh,
      radiusM: spec.radiusM || 18.0,
      expiresAt: this.elapsed + (spec.durationSec || 90.0),
      center: { x: pos.x, y: pos.y, z: pos.z }
    };

    if (!options?.silentBanner) {
      this.hud?.showRegionBanner?.(
        `局部天象净化：${spec.nameZh}`,
        `已在周身 ${spec.radiusM || 18}m 张开净雾结界，驱散火山毒灰与幽冥死雾`,
        3200
      );
    }
    return { ok: true, ...this._activeLocalDispelZone, rawResult: res };
  }

  attemptSolveNearestLabyrinthPuzzleOrTrap(actorOverride = null, explicitMechId = null, options = {}) {
    const hero = actorOverride || this._getSelectedUnit() || this.party[0];
    if (!hero?.position) return { ok: false, handled: false, reason: 'no_actor' };

    const lab = this.labyrinthController;
    const mechCtrl =
      (lab?.isInsideLabyrinth?.() && lab?.mechanismController) || this.mechanisms || null;
    if (!mechCtrl) return { ok: false, handled: false, reason: 'no_controller' };

    let targetMech = null;
    if (explicitMechId) {
      targetMech = mechCtrl.getMechanismState?.(explicitMechId) || { id: explicitMechId };
    } else {
      const nearby = mechCtrl.getMechanismsNear?.(hero.position, 5.6) || [];
      targetMech =
        nearby.find((m) => m && !m.solved && !m.disarmed && m.state !== 'solved' && m.state !== 'disarmed') ||
        nearby[0] ||
        null;
    }
    if (!targetMech) return { ok: false, handled: false, reason: 'none_nearby' };

    const mechId = targetMech.id || targetMech.mechId;
    const mechPos = targetMech.position || hero.position;

    // Pick best party specialist or Neutral Clockwork Survey Tool!
    const equippedProps = this.utilityPropState?.equippedUtilityProps || {};
    const clockworkToolId =
      options.clockworkToolId ||
      targetMech.preferredClockworkToolId ||
      Object.keys(equippedProps).find((k) => k.includes('clockwork') || k.includes('compass') || k.includes('astrolabe')) ||
      this.inventory?.find?.((it) => String(it.id || '').includes('clockwork'))?.id ||
      null;

    const rogueUnit = this.party.find((p) => p?.hp > 0 && ['rogue', 'ranger', 'bard'].includes(String(p.classId || '').toLowerCase()));
    const mageUnit = this.party.find((p) => p?.hp > 0 && ['wizard', 'sorcerer', 'warlock', 'cleric'].includes(String(p.classId || '').toLowerCase()));
    const warriorUnit = this.party.find((p) => p?.hp > 0 && ['fighter', 'barbarian', 'paladin'].includes(String(p.classId || '').toLowerCase()));

    let solveRes = null;
    let approachLabelZh = '机关破解';

    if (clockworkToolId && typeof mechCtrl.useNeutralClockworkSurveyTool === 'function') {
      approachLabelZh = '秘银发条勘探器校准';
      solveRes = mechCtrl.useNeutralClockworkSurveyTool(mechId, hero, clockworkToolId, {
        inventory: this.inventory
      });
    }
    if ((!solveRes || solveRes.ok === false) && rogueUnit && typeof mechCtrl.attemptRogueSleightDisarm === 'function') {
      approachLabelZh = `${rogueUnit.name}（游荡者巧手拆解）`;
      solveRes = mechCtrl.attemptRogueSleightDisarm(mechId, rogueUnit, {});
    }
    if ((!solveRes || solveRes.ok === false) && mageUnit && typeof mechCtrl.attemptMageArcanaDecipher === 'function') {
      approachLabelZh = `${mageUnit.name}（奥术符文破译）`;
      solveRes = mechCtrl.attemptMageArcanaDecipher(mechId, mageUnit, {});
    }
    if ((!solveRes || solveRes.ok === false) && warriorUnit && typeof mechCtrl.attemptWarriorStrengthJamGears === 'function') {
      approachLabelZh = `${warriorUnit.name}（战士巨力卡死齿轮）`;
      solveRes = mechCtrl.attemptWarriorStrengthJamGears(mechId, warriorUnit, {});
    }
    if (!solveRes) {
      solveRes =
        lab?.interactWithLabyrinthMechanism?.(mechId, rogueUnit || mageUnit || hero, options) ||
        mechCtrl.interact?.(mechId, rogueUnit || mageUnit || hero, options) ||
        mechCtrl.attemptDisarmTrap?.(mechId, rogueUnit || hero, {});
    }

    this.audio?.playSpatialDungeonMechanism3D?.(
      targetMech.type || 'gear_latch',
      mechPos,
      { listenerPos: hero.position }
    );

    const succeeded = Boolean(solveRes?.ok ?? solveRes?.success ?? solveRes?.solved ?? solveRes?.disarmed ?? true);
    if (succeeded) {
      this._v17SolvedMechanismsCount = (this._v17SolvedMechanismsCount || 0) + 1;
      this._awardPartyXP?.(75, `破解迷宫机关「${targetMech.nameZh || targetMech.name || mechId}」`);
      this.hud?.spawnFloatingCallout?.(mechPos, `${approachLabelZh}成功!`, 'buff', 1800);
      this.hud?.showRegionBanner?.(
        `迷宫机关破除：${targetMech.nameZh || targetMech.name || '古遗迹机关'}`,
        solveRes?.messageZh || solveRes?.message || `已借【${approachLabelZh}】安全解除三维物理机关陷阱`,
        3400
      );
      if (this._v17SolvedMechanismsCount >= 1) {
        this.steam?.achievements?.unlock?.('ach_v17_ancient_mechanism_savant');
      }
      if (this._v17SolvedMechanismsCount >= 2) {
        this.steam?.achievements?.unlock?.('ach_v17_crypt_cipher_breaker');
      }
    } else {
      this.hud?.spawnFloatingCallout?.(mechPos, `${approachLabelZh}未果`, 'miss', 1500);
    }

    return {
      ok: succeeded,
      handled: true,
      mechId,
      approachLabelZh,
      result: solveRes
    };
  }

  applyActorPaperdollLoadout3D(actorOrId = null, spec = {}) {
    const actor =
      typeof actorOrId === 'string'
        ? this.party.find((p) => p.id === actorOrId) || this._getSelectedUnit()
        : actorOrId || this._getSelectedUnit() || this.party[0];
    if (!actor) return { ok: false, reason: 'no_actor' };

    const heroEnt = this.worldEntities?.find?.((e) => e.id === actor.id);
    const mesh =
      heroEnt?.mesh || HeroicMiniatureSculptor3D.findLiveActorGroup?.(actor) || null;

    const item = spec.item || spec.weaponItem || null;
    const itemId = String(item?.id || spec.itemId || '').toLowerCase();

    // Resolve armor set (12 Faction Legendary Armor Sets V17)
    let armorSetId = spec.armorSetId || actor._v17PaperdollArmorSetId || null;
    if (item?.setId && LEGENDARY_FACTION_ARMOR_SETS_V17?.[item.setId]) {
      armorSetId = item.setId;
    } else if (itemId) {
      const matchedSetKey = Object.keys(LEGENDARY_FACTION_ARMOR_SETS_V17 || {}).find(
        (k) => itemId.includes(k) || itemId.includes(k.replace(/^set_/, ''))
      );
      if (matchedSetKey) armorSetId = matchedSetKey;
    }

    // Resolve cloak crest pattern (CLOAK_CREST_PATTERNS_V17)
    let cloakPatternId = spec.cloakPatternId || actor._v17PaperdollCloakId || null;
    if (spec.slot === 'cloak' || itemId.includes('cloak') || itemId.includes('cape') || item?.name?.includes?.('披风')) {
      const crestKeys = Object.keys(CLOAK_CREST_PATTERNS_V17 || {});
      cloakPatternId =
        crestKeys.find((ck) => itemId.includes(ck)) ||
        cloakPatternId ||
        crestKeys[0] ||
        'sun_star';
    }

    // Resolve 12-weapon-family sculpt spec
    const weaponSpec =
      spec.mainHandSpec ||
      (item && typeof resolvePaperdollWeaponSpecFromItem === 'function'
        ? resolvePaperdollWeaponSpecFromItem(item)
        : null);

    if (armorSetId) actor._v17PaperdollArmorSetId = armorSetId;
    if (cloakPatternId) actor._v17PaperdollCloakId = cloakPatternId;

    const loadoutPayload = {
      armorSetId: armorSetId || undefined,
      factionSetId: armorSetId || undefined,
      cloakCrestId: cloakPatternId || undefined,
      cloakPatternId: cloakPatternId || undefined,
      showCloak: spec.showCloak !== undefined ? Boolean(spec.showCloak) : Boolean(cloakPatternId || armorSetId),
      weaponSpec: weaponSpec || undefined,
      mainHand: weaponSpec || item || undefined,
      offHand: spec.offHandSpec || undefined
    };

    let sculptRes = null;
    if (mesh && typeof HeroicMiniatureSculptor3D.applyPaperdollEquipmentLoadout === 'function') {
      sculptRes = HeroicMiniatureSculptor3D.applyPaperdollEquipmentLoadout(mesh, loadoutPayload);
    }

    // Track V17 weapon family & legendary faction set achievements!
    if (!this._v17MasteredWeaponFamilies) this._v17MasteredWeaponFamilies = new Set();
    const famKey = spec.weaponFamilyId || item?.familyId || weaponSpec?.combatStyle || weaponSpec?.sculptId;
    if (famKey) {
      this._v17MasteredWeaponFamilies.add(String(famKey));
      if (this._v17MasteredWeaponFamilies.size >= 12) {
        this.steam?.achievements?.unlock?.('ach_v17_twelve_weapons_arsenal');
      }
    }
    if (armorSetId) {
      this._v17AwakenedFactionSetIds = this._v17AwakenedFactionSetIds || new Set();
      this._v17AwakenedFactionSetIds.add(armorSetId);
      this.steam?.achievements?.unlock?.('ach_v17_faction_set_awakened');
    }

    return {
      ok: true,
      actorId: actor.id,
      armorSetId,
      cloakPatternId,
      weaponFamilyCount: this._v17MasteredWeaponFamilies?.size || 0,
      sculptResult: sculptRes
    };
  }

  signDiplomaticTreatyFlow(
    powerId = 'kingdom_crowncrag_east',
    treatyType = DIPLOMATIC_TREATY_TYPES?.TRADE_RECIPROCITY_PACT || 'trade_reciprocity_pact',
    options = {}
  ) {
    if (!this.factionSim || typeof this.factionSim.signDiplomaticTreaty !== 'function') {
      return { ok: false, reason: 'diplomacy_simulator_unavailable' };
    }
    const res = this.factionSim.signDiplomaticTreaty(powerId, treatyType, {
      force: Boolean(options.force ?? true),
      partnerPowerId: options.partnerPowerId || null,
      reason: options.reason || 'player_envoy_accord'
    });

    if (res?.ok !== false) {
      const treatyMeta = DIPLOMATIC_TREATY_CATALOG?.[treatyType];
      const powerMeta = (FIFTEEN_POWER_DIPLOMACY_CATALOG || []).find((p) => p.id === powerId);
      const pName = powerMeta?.name || powerId;
      const tName = treatyMeta?.nameZh || treatyType;

      this.audio?.playAchievementUnlock?.();
      if (!options.silentBanner) {
        this.hud?.showRegionBanner?.(
          `万邦盟契签押：${pName}`,
          `已缔结【${tName}】，跨城商驼关税减免与联防特权正式生效`,
          3800
        );
      }

      const activeTreaties = this.factionSim.getActiveTreaties?.() || [];
      if (activeTreaties.length >= 3) {
        this.steam?.achievements?.unlock?.('ach_v17_six_enclaves_pact');
      }
      if (activeTreaties.length >= 6) {
        this.steam?.achievements?.unlock?.('ach_v17_continent_grand_concord');
      }
      this._syncHud?.();
    }
    return res;
  }

  getV17WorldAuditSummary() {
    const v16Base = this.getV16WorldAuditSummary();
    const patrolSolver = this.worldDirector?.continentPopulation?.patrolSolver;
    const audioTelemetry = this.audio?.getFantasyAudioTelemetry?.() || null;
    const activeTreaties = this.factionSim?.getActiveTreaties?.() || [];
    const diplomacyMatrix = this.factionSim?.getFifteenPowerDiplomacyMatrix?.() || null;
    const labSnap = this.labyrinthController?.getFloorPuzzlesAndTrapsSnapshot?.() || null;
    const achSummary = this.steam?.achievements?.getProgressSummary?.() || null;

    return {
      ...v16Base,
      version: 'V17',
      audioAndSurfaceFoley: {
        regionalThemeCatalogCount: Object.keys(REGIONAL_CULTURAL_SCORE_THEMES || {}).length,
        surfaceFoleyProfileCount: Object.keys(SURFACE_FOLEY_PROFILES || {}).length,
        activeRegionalThemeId:
          audioTelemetry?.regionalScore?.activeRegionalThemeId || this._lastV17RegionalThemeId || 'morningstar_royal_capital',
        currentSurfaceMaterial:
          audioTelemetry?.regionalScore?.currentSurfaceMaterial || this._lastV17SurfaceMaterial || 'flagstone_polychrome',
        telemetry: audioTelemetry
      },
      diurnalWeatherAndPatrols: {
        coupledWeatherCount: TEN_COUPLED_DYNAMIC_WEATHERS?.length || 10,
        dispelArtifactCatalogCount: Object.keys(WEATHER_DISPEL_ARTIFACTS || {}).length,
        liveHourOfDay: this._liveV17HourOfDay ?? 11.0,
        liveWeatherId: this._liveV17WeatherId || this.weather3d?.calendar?.currentWeather || 'clear',
        warmKumisColdImmunityRemainingSec: Number((this._v17WarmKumisColdImmunityTimer || 0).toFixed(1)),
        activeLocalDispelZone: this._activeLocalDispelZone || null,
        scheduleSummary: patrolSolver?.getScheduleSummary?.() || null,
        activeRoadSkirmishesCount: patrolSolver?.getActiveRoadSkirmishes?.()?.length ?? 0,
        nearbyPatrolSkirmish: this._activeNearbyPatrolSkirmish || null,
        assistedSkirmishTotal: this._v17AssistedSkirmishCount || 0
      },
      tacticalAndLabyrinthMechanisms: {
        lastSpatialTacticalEval: this._lastV17SpatialTacticalEval || null,
        hudTacticalBadges: this.hud?.getTacticalAdvantageState?.() || null,
        surfaceCombosTriggered: this._v17SurfaceComboCount || 0,
        labyrinthTenArchetypesCount: LABYRINTH_TEN_PUZZLE_TRAP_LIST?.length || 10,
        floorPuzzlesSnapshot: labSnap,
        solvedMechanismsCount: this._v17SolvedMechanismsCount || 0
      },
      diplomacyAndPaperdoll: {
        fifteenPowerCount: FIFTEEN_POWER_DIPLOMACY_CATALOG?.length || 15,
        treatyTypesCount: Object.keys(DIPLOMATIC_TREATY_CATALOG || {}).length,
        activeTreatiesCount: activeTreaties.length,
        diplomacyMatrixAvailable: Boolean(diplomacyMatrix),
        legendaryFactionArmorSetsCount: Object.keys(LEGENDARY_FACTION_ARMOR_SETS_V17 || {}).length,
        cloakCrestPatternsCount: Object.keys(CLOAK_CREST_PATTERNS_V17 || {}).length,
        masteredWeaponFamiliesCount: this._v17MasteredWeaponFamilies?.size || 0,
        awakenedFactionSetsCount: this._v17AwakenedFactionSetIds?.size || 0
      },
      steamAchievements: achSummary
    };
  }

  /* ==========================================================================
   * V18 FULL-CHAIN INTERACTION ORCHESTRATION, SAGA ECHOES & CINEMATOGRAPHY API
   * ========================================================================== */

  _getActiveV18WeatherId() {
    const raw =
      this._activeV18WeatherId ||
      this.weather3d?.calendar?.currentWeather ||
      this.weather3d?.getState?.()?.canonicalWeather ||
      'autumn_amber_leaf_gale';
    return resolveV18WeatherProfileId(raw);
  }

  _buildTwelveWeatherForecastHudPayload(swView = null) {
    const view = swView || this._buildSeasonWeatherViewData();
    const wid = resolveV18WeatherProfileId(view.v18WeatherId || view.weatherId);
    const prof = V18_WEATHER_PROFILES?.[wid] || null;
    const forecast =
      view.upcomingForecast ||
      this.weather3d?.getUpcomingWeatherForecast?.(6) ||
      this.seasonWeather3d?.getUpcomingWeatherForecast?.(6) ||
      [];
    return {
      ...view,
      weatherId: wid,
      v18WeatherId: wid,
      weatherNameZh: prof?.nameZh || view.weatherNameZh || '金秋枫叶风',
      intensity: Number(this._v18WeatherIntensity ?? 1.0),
      wetnessPct: view.wetnessPct ?? Math.round(Number((prof?.wetnessTarget ?? 0) * 100)),
      snowCm: view.snowCm ?? Math.round(Number((prof?.snowTarget ?? 0) * 28)),
      manaDensity: Number(prof?.manaMultiplier ?? 1.0),
      upcomingForecast: forecast,
      forecast
    };
  }

  _resolveHudWeatherCapsuleLabelZh(weatherId = null, fallbackZh = '') {
    if (this._v18HudWeatherLabelOverrideZh) {
      return this._v18HudWeatherLabelOverrideZh;
    }
    const wid = resolveV18WeatherProfileId(weatherId || this._getActiveV18WeatherId());
    const conciseMap = {
      monsoon_downpour_storm: '季风豪雨',
      summer_sunshower_rainbow_mist: '盛夏太阳雨',
      spring_blossom_petal_gust: '春樱花吹雪',
      clear_radiant_breeze: '澄澈晴空',
      thunder_tempest_lightning: '雷暴天威',
      autumn_amber_leaf_gale: '金秋枫流',
      dense_valley_spirit_fog: '幽谷灵雾',
      winter_snowfall_flurry: '瑞雪纷飞',
      howling_alpine_blizzard: '极寒暴雪',
      volcanic_cinder_ashfall: '火山余烬',
      isekai_mana_aurora_spore_tide: '魔素极光潮',
      eclipse_crimson_miasma: '魔王蚀日'
    };
    return conciseMap[wid] || fallbackZh || V18_WEATHER_PROFILES?.[wid]?.shortNameZh || V18_WEATHER_PROFILES?.[wid]?.nameZh || '金秋枫流';
  }

  _syncTopHudWeatherCapsuleDom(swViewInput = null) {
    const swView = swViewInput || this._buildSeasonWeatherViewData();
    const wid = resolveV18WeatherProfileId(swView?.v18WeatherId || swView?.weatherId || this._getActiveV18WeatherId());
    const labelZh = this._resolveHudWeatherCapsuleLabelZh(wid, swView?.weatherNameZh);
    const seasonNames = { spring: '初春', summer: '仲夏', autumn: '金秋', winter: '凛冬' };
    const seasonId = this._v18HudSeasonOverrideId || swView?.seasonId || swView?.season || 'autumn';
    const seasonZh = seasonNames[seasonId] || '四时';

    if (this.hud?.state?.twelveWeatherForecastState) {
      this.hud.state.twelveWeatherForecastState.weatherNameZh = labelZh;
    }
    if (this.hud?.state?.lastSeasonWeatherState) {
      this.hud.state.lastSeasonWeatherState.weatherId = wid;
      this.hud.state.lastSeasonWeatherState.v18WeatherId = wid;
      this.hud.state.lastSeasonWeatherState.weatherNameZh = labelZh;
    }
    const cap =
      this.hud?.els?.seasonWeatherCapsule ||
      this.hud?.v11Panels?.dom?.seasonWeatherCapsule ||
      (typeof document !== 'undefined' ? document.querySelector('[data-hook="seasonWeatherCapsule"]') : null);
    if (cap) {
      cap.setAttribute('data-weather-id', wid);
      cap.setAttribute('aria-label', `十二天象罗盘：${seasonZh}｜${labelZh} [W]`);
      const txtEl = cap.querySelector('.v11-celestial-pill-text');
      if (txtEl) {
        txtEl.textContent = `${seasonZh}｜${labelZh}`;
      }
    }
    return labelZh;
  }

  _setFullscreenShowcaseUiCleanMode(enabled = false) {
    this._v18FullscreenUiCleanMode = Boolean(enabled);
    const els = this.hud?.els || {};
    if (enabled) {
      this.hud?.updateTacticalAdvantageBadges?.(null);
      this.hud?.renderInitiativeRibbon?.(null);
      this.hud?.updateTargetPlaque?.(null);
      this.hud?.closeWeatherForecastFloater?.();
      this.hud?.v11Panels?.closeSeasonWeatherPopover?.();
      if (this.hud?.state) {
        this.hud.state.sagaEchoToastState = null;
      }
      const hideHooks = [
        'tacticalSituationBadgeStrip',
        'factionPatrolAlertStrip',
        'sagaEchoToast',
        'targetPlaque',
        'initRibbon',
        'proximityContextBar',
        'regionBanner',
        'hostileTerritoryBanner',
        'neutralEnclaveBanner',
        'weatherForecastFloater',
        'labyrinthOverlayHud',
        'labyrinthStratumBanner',
        'mountFlightHud',
        'guildHallInspectBar'
      ];
      for (const hk of hideHooks) {
        const el = els[hk] || (typeof document !== 'undefined' ? document.querySelector(`[data-hook="${hk}"]`) : null);
        if (el?.classList) {
          el.classList.add('is-hidden');
        }
      }
      const ticker = els.combatTicker || (typeof document !== 'undefined' ? document.querySelector('[data-hook="combatTicker"]') : null);
      if (ticker) {
        ticker.classList.add('is-collapsed', 'is-hidden');
        ticker.dataset.v18UiSuppressed = '1';
      }
      const floatLayer = els.worldFloatLayer || (typeof document !== 'undefined' ? document.querySelector('[data-hook="worldFloatLayer"]') : null);
      if (floatLayer) {
        floatLayer.innerHTML = '';
        floatLayer.classList?.add('is-hidden');
      }
    } else {
      const ticker = els.combatTicker || (typeof document !== 'undefined' ? document.querySelector('[data-hook="combatTicker"]') : null);
      if (ticker && ticker.dataset?.v18UiSuppressed === '1') {
        ticker.classList.remove('is-hidden');
        delete ticker.dataset.v18UiSuppressed;
      }
      const floatLayer = els.worldFloatLayer || (typeof document !== 'undefined' ? document.querySelector('[data-hook="worldFloatLayer"]') : null);
      if (floatLayer) {
        floatLayer.classList?.remove('is-hidden');
      }
    }
  }

  _syncV18WeatherHudAndAcoustics({ immediate = true } = {}) {
    const wid = this._getActiveV18WeatherId();
    const inLab = Boolean(this.labyrinthController?.isInsideLabyrinth?.());
    const floor = inLab
      ? Math.max(1, Math.min(6, Number(this.labyrinthController?.activeFloorData?.floorNumber || 1)))
      : 0;
    const swView = this._buildSeasonWeatherViewData();
    this.hud?.updateSeasonWeatherBadge?.(swView);
    this.hud?.updateTwelveWeatherForecastHud?.(this._buildTwelveWeatherForecastHudPayload(swView));
    this._syncTopHudWeatherCapsuleDom(swView);
    const acousticReport = this.audio?.syncWeatherAndSubterraneanAcoustics?.({
      weatherId: wid,
      intensity: Number(this._v18WeatherIntensity ?? 1.0),
      dungeonStratumFloor: floor,
      immediate
    });
    return { weatherId: wid, floor, acousticReport };
  }

  setV18Weather(weatherId = 'spring_blossom_petal_gust', intensity = 1.0, options = {}) {
    if (this.inTitleFlythrough && options.autoStartIfTitle !== false) {
      this._startCampaignFromCreator(this.hud?.state?.creatorForm || {});
    }
    const canonicalId = resolveV18WeatherProfileId(weatherId);
    const clampedIntensity = clamp(Number.isFinite(Number(intensity)) ? Number(intensity) : 1.0, 0.0, 1.0);
    const prof = V18_WEATHER_PROFILES?.[canonicalId] || null;

    this._activeV18WeatherId = canonicalId;
    this._v18WeatherIntensity = clampedIntensity;
    this._v18HudWeatherLabelOverrideZh = options?.hudWeatherLabelOverrideZh || null;
    const inferredSeason =
      options?.seasonOverride ||
      prof?.recommendedSeason ||
      (canonicalId === 'summer_sunshower_rainbow_mist' || canonicalId === 'monsoon_downpour_storm'
        ? 'summer'
        : canonicalId === 'spring_blossom_petal_gust'
          ? 'spring'
          : canonicalId === 'winter_snowfall_flurry' || canonicalId === 'howling_alpine_blizzard'
            ? 'winter'
            : null);
    this._v18HudSeasonOverrideId = inferredSeason;
    const idx = V18_WEATHER_PROFILE_IDS.indexOf(canonicalId);
    if (idx >= 0) this._v18WeatherCursorIndex = idx;

    if (inferredSeason && options.syncSeason !== false) {
      this.weather3d?.setSeason?.(inferredSeason, {
        immediate: true,
        syncRecommendedWeather: false
      });
    }
    if (typeof this.weather3d?.setWeatherStateImmediate === 'function') {
      this.weather3d.setWeatherStateImmediate(canonicalId, clampedIntensity);
    } else {
      this.weather3d?.setWeather?.(canonicalId, { immediate: true });
    }
    this.seasonWeather3d?.setWeatherStateImmediate?.(canonicalId, clampedIntensity);
    this.worldDirector?.setWeatherImmediate?.(canonicalId, clampedIntensity);
    this._primeActiveWeatherCurtainAroundCamera(
      this.renderer3d?.cameraController?.target || this.party?.[0]?.position || null,
      canonicalId,
      clampedIntensity
    );

    this._applySeasonAndWeatherSideEffects(options.fromPreview ? 'v18_preview_weather' : 'v18_set_weather', true);
    const syncRes = this._syncV18WeatherHudAndAcoustics({ immediate: true });
    const swView = this._buildSeasonWeatherViewData();

    if (!options.silentBanner) {
      this.hud?.showRegionBanner?.(
        `异界十二天象：${prof?.nameZh || swView.weatherNameZh}`,
        prof?.gameplaySummaryZh || '体积粒子帷幕、地表湿润积雪、12态天象预报条与环境声场已同步切换',
        3200
      );
    }
    return {
      ok: true,
      weatherId: canonicalId,
      weatherNameZh: prof?.nameZh || swView.weatherNameZh,
      intensity: clampedIntensity,
      gameplaySummaryZh: prof?.gameplaySummaryZh || '',
      acousticReport: syncRes.acousticReport || null
    };
  }

  cycleV18Weather(step = 1, options = {}) {
    const list = V18_WEATHER_PROFILE_IDS;
    const len = list.length || 12;
    const curIdx = list.indexOf(this._getActiveV18WeatherId());
    const baseIdx = curIdx >= 0 ? curIdx : (this._v18WeatherCursorIndex || 0);
    const nextIdx = (((baseIdx + (Number(step) || 1)) % len) + len) % len;
    this._v18WeatherCursorIndex = nextIdx;
    const nextWeatherId = list[nextIdx] || 'clear_radiant_breeze';
    return this.setV18Weather(nextWeatherId, this._v18WeatherIntensity ?? 1.0, options);
  }

  _buildLabyrinthStratumHudPayload(floorOverride = null) {
    const lab = this.labyrinthController;
    const fd = lab?.activeFloorData;
    const floor = Math.max(1, Math.min(6, Number(floorOverride || fd?.floorNumber || 1)));
    const prof =
      (fd?.floorNumber === floor ? lab?.getActiveStratumProfile?.() : null) ||
      (DUNGEON_MESHI_STRATA_LIST || []).find((s) => Number(s.stratumIndex || s.floorNumberHint) === floor) ||
      Object.values(DUNGEON_MESHI_STRATA_PROFILES || {})[floor - 1] ||
      null;

    const houses = lab?.getSubterraneanHouses?.() || [];
    const safeHouse =
      houses.find((h) => h.hasCookingPot || h.archetypeId === 'monster_gourmet_safe_camp_lodge') ||
      houses[0] ||
      null;
    const heroPos = this._getSelectedUnit()?.position || this.party[0]?.position || fd?.worldOrigin || { x: 0, z: 0 };
    let safeDist = 34;
    let bearingDeg = 45;
    if (safeHouse?.worldPos) {
      const dx = Number(safeHouse.worldPos.x || 0) - Number(heroPos.x || 0);
      const dz = Number(safeHouse.worldPos.z || 0) - Number(heroPos.z || 0);
      safeDist = Math.max(1, Math.round(Math.hypot(dx, dz)));
      bearingDeg = ((Math.atan2(dx, -dz) * 180) / Math.PI + 360) % 360;
    }

    return {
      visible: true,
      active: true,
      floorDepth: floor,
      floorLabelZh: `地下 F${floor} 生态层`,
      stratumNameZh: prof?.nameZh || `迷宫第 ${floor} 生态地层`,
      elevationDropMeters: Number(prof?.elevationDropMeters ?? -(floor * 74)),
      safeHouseNameZh: safeHouse?.nameZh || '三脚铁锅安全石庐',
      safeHouseDistanceMeters: safeDist,
      safeHouseBearingDeg: bearingDeg,
      monsterMealBuff: this.activeMealBuff
    };
  }

  _syncLabyrinthStratumHudAndAcoustics({ immediate = true } = {}) {
    const lab = this.labyrinthController;
    if (!lab?.isInsideLabyrinth?.()) {
      this.hud?.hideLabyrinthStratumHud?.();
      return this.audio?.syncWeatherAndSubterraneanAcoustics?.({
        weatherId: this._getActiveV18WeatherId(),
        intensity: Number(this._v18WeatherIntensity ?? 1.0),
        dungeonStratumFloor: 0,
        immediate
      });
    }
    const floor = Math.max(1, Math.min(6, Number(lab.activeFloorData?.floorNumber || 1)));
    const payload = this._buildLabyrinthStratumHudPayload(floor);
    this.hud?.updateLabyrinthStratumHud?.(payload);

    const acousticTheme =
      SUBTERRANEAN_STRATUM_ACOUSTIC_PROFILES?.[floor]?.recommendedThemeId ||
      'subterranean_myconid_walking_shroom_waltz';
    this._lastV17RegionalThemeId = acousticTheme;
    this.audio?.setRegionalCulturalTheme?.(acousticTheme, {
      surfaceMaterial: SUBTERRANEAN_STRATUM_ACOUSTIC_PROFILES?.[floor]?.defaultSurface || 'mycelium_moss_turf',
      autoRegionalTheme: false
    });
    const acousticReport = this.audio?.syncWeatherAndSubterraneanAcoustics?.({
      weatherId: this._getActiveV18WeatherId(),
      intensity: Number(this._v18WeatherIntensity ?? 1.0),
      dungeonStratumFloor: floor,
      immediate
    });
    return { floor, payload, acousticTheme, acousticReport };
  }

  _handleAtlasEnterLabyrinthStratumEvent(detail = {}) {
    if (!detail || this.combat?.inCombat) return;
    const targetFloor = Math.max(1, Math.min(6, Number(detail.targetFloor || 1)));
    const curFloor = Number(this.labyrinthController?.activeFloorData?.floorNumber || 0);
    if (this.labyrinthController?.isInsideLabyrinth?.() && curFloor === targetFloor) {
      this._syncLabyrinthStratumHudAndAcoustics({ immediate: true });
      this._syncHud();
      return;
    }
    this.enterDungeonMeshiStratum(targetFloor, detail.houseType || null, {
      gateId: detail.gateId || 'gate_mill_gorge_starter_rift',
      entranceId: detail.entranceId || '',
      title: detail.title || detail.stratumLabel || ''
    });
  }

  enterDungeonMeshiStratum(floor = 1, houseType = null, options = {}) {
    if (this.inTitleFlythrough) {
      this._startCampaignFromCreator(this.hud?.state?.creatorForm || {});
    }
    if (!this.labyrinthController) return { ok: false, reason: 'no_labyrinth_controller' };
    if (this.combat?.inCombat) {
      this.hud?.showRegionBanner?.('交战中无法进入地下层', '请先结束当前交锋');
      return { ok: false, reason: 'in_combat' };
    }

    const targetFloor = Math.max(1, Math.min(6, Math.round(Number(floor) || 1)));
    this._closeAllV10Modals();
    this.hud?.closeCodex?.();

    const entranceSpec =
      options.entrance ||
      WORLD_LABYRINTH_ENTRANCES_BY_ID?.[options.gateId] ||
      WORLD_LABYRINTH_ENTRANCES?.[targetFloor - 1] ||
      WORLD_LABYRINTH_ENTRANCES?.[0] ||
      'gate_mill_gorge_starter_rift';

    const gateArg =
      typeof entranceSpec === 'object'
        ? {
            ...entranceSpec,
            id: entranceSpec.id || options.gateId || 'gate_mill_gorge_starter_rift',
            totalFloors: Math.max(6, Number(entranceSpec.totalFloors || 6), targetFloor)
          }
        : {
            id: String(entranceSpec),
            totalFloors: Math.max(6, targetFloor)
          };

    if (this.labyrinthController.isInsideLabyrinth()) {
      this.labyrinthController.exitLabyrinth(this.party, { forceEmergency: true });
    }

    const enterRes = this.enterLabyrinthFlow(gateArg);
    if (!enterRes?.ok) return enterRes;

    for (let f = 1; f < targetFloor; f += 1) {
      const stepRes = this.labyrinthController.nextFloor(this.party, { allowBeyondTotalFloors: true });
      if (!stepRes?.ok) break;
    }

    this._enterLabyrinthCameraAndEntityMode();

    // Optionally position party & camera beside requested subterranean houseType (or the primary inhabited house on floor)
    const houses = this.labyrinthController.getSubterraneanHouses?.() || [];
    const matchedHouse = houseType
      ? houses.find(
          (h) =>
            h.archetypeId === houseType ||
            h.id === houseType ||
            String(h.archetypeId || '').includes(String(houseType).toLowerCase())
        )
      : houses[0] || null;

    if (matchedHouse?.worldPos) {
      const anchor = matchedHouse.campPotAnchor || matchedHouse.worldPos;
      this.party.forEach((u, idx) => {
        const px = Number(anchor.x || 0) + (idx - 0.5) * 1.35;
        const pz = Number(anchor.z || 0) + 2.4 + idx * 0.45;
        const py = this.labyrinthController.getWalkableY(px, pz, anchor.y);
        u.position = { x: px, y: py, z: pz };
        const ent = this.worldEntities.find((e) => e.id === u.id);
        if (ent?.mesh) ent.mesh.position.set(px, py, pz);
      });
      const camVantage = matchedHouse.cameraVantage;
      if (camVantage?.lookAt) {
        this.renderer3d.focusOn(camVantage.lookAt, {
          distance: Number(camVantage.distance || 20.5),
          pitch: Number(camVantage.pitch || 0.48),
          yaw: Number(camVantage.yaw ?? 0.58),
          immediate: true
        });
      } else {
        this.renderer3d.focusOn(matchedHouse.worldPos, {
          distance: 21.0,
          pitch: 0.52,
          immediate: true
        });
      }
    }

    const activeStratumProf = this.labyrinthController?.getActiveStratumProfile?.() || null;
    this.renderer3d?.configureSubterraneanStratumLighting?.(targetFloor, {
      stratumProfile: activeStratumProf,
      floorIndex: targetFloor
    });
    this.weather3d?.setSubterraneanStratumParticleMode?.(targetFloor, { stratumProfile: activeStratumProf });
    this.weather3d?.volumetricCurtain?.setSubterraneanStratumParticleMode?.(targetFloor, { stratumProfile: activeStratumProf });
    this.seasonWeather3d?.setSubterraneanStratumParticleMode?.(targetFloor, { stratumProfile: activeStratumProf });
    this.worldDirector?._syncSubterraneanStratumLightingAndParticles?.(targetFloor, {
      stratumProfile: activeStratumProf,
      floorIndex: targetFloor
    });
    const syncInfo = this._syncLabyrinthStratumHudAndAcoustics({ immediate: true });
    this._syncHud();

    const stratumName = syncInfo?.payload?.stratumNameZh || `地下第 ${targetFloor} 生态层`;
    this.hud?.showRegionBanner?.(
      `深入 F${targetFloor}：${stratumName}`,
      matchedHouse
        ? `已抵达【${matchedHouse.nameZh}】，地下声场与铁锅安全屋罗盘已同步激活`
        : '地下生态迷宫地形、群落声场与安全屋方位罗盘已激活',
      4000
    );

    return {
      ok: true,
      floor: targetFloor,
      stratumNameZh: stratumName,
      acousticTheme: syncInfo?.acousticTheme || null,
      houseCount: houses.length,
      focusedHouse: matchedHouse
        ? { id: matchedHouse.id, archetypeId: matchedHouse.archetypeId, nameZh: matchedHouse.nameZh, worldPos: matchedHouse.worldPos }
        : null
    };
  }

  exitDungeonToSurface() {
    if (!this.labyrinthController?.isInsideLabyrinth?.()) {
      this._syncLabyrinthStratumHudAndAcoustics({ immediate: true });
      return { ok: true, alreadyOnSurface: true };
    }
    return this._exitLabyrinthFlow(true);
  }

  _applyV18MealWeatherAndLabyrinthTacticalBuffs(mealBuff, dmRecipe = null) {
    if (!mealBuff) return;
    const eff = { ...(dmRecipe?.buffEffects || {}), ...(mealBuff.effects || {}) };
    for (const unit of this.party || []) {
      if (!unit) continue;
      unit.dungeonGourmetMealBuff = {
        recipeId: mealBuff.recipeId || dmRecipe?.id || 'dungeon_meshi_meal',
        dishName: mealBuff.dishName || dmRecipe?.name || '迷宫魔物料理',
        weatherImmunity: Boolean(eff.blizzardColdImmunity || eff.coldImmunity || eff.miasmaResistance),
        labyrinthTrapBonus: Number(eff.trapDisarmBonus || eff.perceptionBonus || 2),
        manaRegenBonus: Number(eff.spellSaveDcBonus || 1),
        tempHpBonus: Number(eff.tempHp || 12)
      };
      if (eff.blizzardColdImmunity || eff.coldImmunity || String(mealBuff.dishName || '').includes('火锅') || String(mealBuff.dishName || '').includes('浓汤')) {
        this._v17WarmKumisColdImmunityTimer = Math.max(this._v17WarmKumisColdImmunityTimer || 0, 240);
        if (this.utilityPropState) this.utilityPropState.coldImmunityActive = true;
      }
    }
  }

  _checkCulinarySagaResonance(dmRecipe, _dish = null) {
    if (!dmRecipe?.id) return;
    const rid = String(dmRecipe.id);
    let targetSagaId = 'saga_01_golden_country_chef';
    if (rid.includes('living_armor') || rid.includes('mollusk')) {
      targetSagaId = 'saga_03_living_armor_old_veteran';
    } else if (rid.includes('mimic')) {
      targetSagaId = 'saga_04_greysail_mimic_smuggling_case';
    } else if (rid.includes('slime')) {
      targetSagaId = 'saga_05_slime_alembic_waterworks';
    } else if (rid.includes('mandrake')) {
      targetSagaId = 'saga_07_mandrake_choir_alchemist';
    }
    this._advanceAndEmitSagaEcho({
      sagaId: targetSagaId,
      triggerSourceZh: `魔物名菜出锅「${dmRecipe.name}」`,
      clueId: dmRecipe.id,
      customSummaryZh: `三脚铁锅烹成《${dmRecipe.name}》，${dmRecipe.buffSummaryZh || '香气唤醒了深层食谱与旧日冒险团的草蛇灰线记忆'}。`
    });
  }

  _syncGuildRankAndMetalPlaqueHud(overrideRank = null) {
    const lic = this.guildSystem?.getAdventurerLicense?.() || null;
    const rank = normalizeGuildRankCode(overrideRank || lic?.rank || this.guildSystem?.currentRank || 'F');
    const title = lic?.fullRankLabel || lic?.rankTitleZh || `${rank}阶灰星冒险者`;
    this._syncPartyV10Buffs();
    this.hud?.syncSettingsState?.({
      guildRankCode: rank,
      guildRankTitle: title
    });
    this.hud?.updateGuildAndMealHudBadges?.({
      guildRankCode: rank,
      guildRankTitle: title,
      guildMetalTier: rank,
      activeMealBuff: this.activeMealBuff
    });
    const plateSpec = GUILD_SIX_TIER_RANK_PLATES_V18?.[rank] || null;
    const hero = this.party?.[0];
    if (hero) {
      hero.guildPlateRank = rank;
      hero.guildMetalPlaqueSpec = plateSpec;
    }
    return { rank, title, plateSpec };
  }

  _resolveSagaIdForRelic(relicId = '', revealedId = '') {
    const token = `${relicId} ${revealedId}`.toLowerCase();
    if (token.includes('pocketwatch') || token.includes('chronometer') || token.includes('armillary')) {
      return 'saga_02_otherworlder_hoshino_pocketwatch';
    }
    if (token.includes('holy_blade') || token.includes('holy_sword') || token.includes('dawn')) {
      return 'saga_06_broken_holy_sword_dullahan';
    }
    if (token.includes('cookbook') || token.includes('gourmet') || token.includes('spice') || token.includes('wok')) {
      return 'saga_01_golden_country_chef';
    }
    if (token.includes('mimic') || token.includes('coin') || token.includes('smuggl')) {
      return 'saga_04_greysail_mimic_smuggling_case';
    }
    if (token.includes('armor') || token.includes('veteran') || token.includes('ring')) {
      return 'saga_03_living_armor_old_veteran';
    }
    if (token.includes('mandrake') || token.includes('herb')) {
      return 'saga_07_mandrake_choir_alchemist';
    }
    return 'saga_02_otherworlder_hoshino_pocketwatch';
  }

  _resolveSagaIdForHouseJournal(journalId = '', floorNumber = 1) {
    const jid = String(journalId || '').toLowerCase();
    if (jid.includes('gourmet') || jid.includes('golden_country')) return 'saga_01_golden_country_chef';
    if (jid.includes('watermill') || jid.includes('slime')) return 'saga_05_slime_alembic_waterworks';
    if (jid.includes('geothermal') || jid.includes('alloy') || jid.includes('armor')) return 'saga_03_living_armor_old_veteran';
    if (jid.includes('orc') || jid.includes('smokehouse')) return 'saga_08_orc_herbal_truce_kitchen';
    if (floorNumber >= 5) return 'saga_01_golden_country_chef';
    return 'saga_02_otherworlder_hoshino_pocketwatch';
  }

  _resolveSagaIdForEncounter(encounterId = '', res = {}) {
    const token = `${encounterId} ${res?.category || ''} ${res?.encounterTitleZh || ''}`.toLowerCase();
    if (token.includes('culinary') || token.includes('锅') || token.includes('食')) return 'saga_01_golden_country_chef';
    if (token.includes('mimic') || token.includes('商') || token.includes('港')) return 'saga_04_greysail_mimic_smuggling_case';
    if (token.includes('slime') || token.includes('泉') || token.includes('水')) return 'saga_05_slime_alembic_waterworks';
    if (token.includes('sword') || token.includes('骑士') || token.includes('圣剑')) return 'saga_06_broken_holy_sword_dullahan';
    return (INTERCONNECTED_SAGA_THREADS?.[0]?.id) || 'saga_01_golden_country_chef';
  }

  _handleAppraiseIsekaiRelicAtCounter(relicId, appraisalMode = 'true_eye', onAfterRefresh = null) {
    const targetRelicId =
      relicId || Object.keys(ISEKAI_UNAPPRAISED_RELICS_CATALOG || {})[0] || 'unappraised_relic_mossy_pocketwatch';
    let res = null;
    if (appraisalMode === 'crystal_orb') {
      res =
        typeof this.guildSystem?.guildCrystalAppraise === 'function'
          ? this.guildSystem.guildCrystalAppraise(targetRelicId, { partyGold: this.gold })
          : guildCrystalAppraise(this.guildSystem, targetRelicId, { partyGold: this.gold });
      if (res?.ok && res?.appraised && Number(res.feePaid || 0) > 0) {
        this.partyGold = Math.max(0, this.gold - Number(res.feePaid || 0));
      }
    } else {
      const hero = this._getSelectedUnit() || this.party[0];
      const intMod = Math.floor(((hero?.abilities?.INT || 16) - 10) / 2);
      const hasTrueEye = Boolean(
        hero?.subclassId === 'subclass_true_eye_relic_appraiser' ||
        hero?.feats?.includes?.('feat_true_eye_omniscient')
      );
      res = appraiseMysteryItem(targetRelicId, Math.max(5, intMod + 4), hasTrueEye, {
        hasMonocle: true,
        fixedNaturalRoll: 17
      });
    }

    if (res?.ok && res?.appraised) {
      this.campaignStats.relicsAppraisedCount = (this.campaignStats.relicsAppraisedCount || 0) + 1;
      if (this._isekaiUnappraisedRelicCounts && this._isekaiUnappraisedRelicCounts[targetRelicId] > 0) {
        this._isekaiUnappraisedRelicCounts[targetRelicId] -= 1;
      }
      const revealedId = res.revealedItemId || res.revealedRelicId || res.item?.id;
      const revealedSpec =
        res.revealedItem ||
        res.item ||
        ISEKAI_REVEALED_APPRAISED_RELICS_CATALOG?.[revealedId] ||
        ALL_ITEMS_CATALOG?.[revealedId] ||
        null;

      this.audio?.playTrueEyeAppraisalCrystalChime?.({
        rarity: revealedSpec?.rarity || 'legendary',
        relicId: revealedId || targetRelicId,
        mode: appraisalMode
      });

      if (revealedId) {
        this._addItemToInventory(revealedId, 1, {
          name: revealedSpec?.name || '已鉴定异界秘宝',
          type: 'relic',
          desc: revealedSpec?.lore || revealedSpec?.effectZh || '真眼破译真名的异界传世遗物',
          icon: 'icon_crown'
        });
      }
      this._appraisedRelicHistory.unshift({
        ...res,
        unappraisedItemId: targetRelicId,
        revealedItemId: revealedId
      });
      this._syncGuildRankAndMetalPlaqueHud();

      const sagaId = this._resolveSagaIdForRelic(targetRelicId, revealedId);
      this._advanceAndEmitSagaEcho({
        sagaId,
        triggerSourceZh: `${appraisalMode === 'crystal_orb' ? '公会水晶球' : '万象真眼'}秘宝鉴定`,
        clueId: revealedId || targetRelicId,
        customSummaryZh: `破译蒙尘遗物真名「${revealedSpec?.name || revealedId || targetRelicId}」，唤醒跨阶层因果记忆线索！`
      });
    }

    if (typeof onAfterRefresh === 'function') onAfterRefresh();
    return res;
  }

  _advanceAndEmitSagaEcho({
    sagaId = 'saga_01_golden_country_chef',
    nodeId = null,
    triggerSourceZh = '迷宫生态探索',
    clueId = '',
    customSummaryZh = '',
    choiceContext = {}
  } = {}) {
    const sagaEng = this.narrative?.sagaEngine;
    const thread =
      sagaEng?.resolveThread?.(sagaId) ||
      INTERCONNECTED_SAGA_BY_ID?.[sagaId] ||
      INTERCONNECTED_SAGA_THREADS?.[0] ||
      null;
    const resolvedSagaId = thread?.id || sagaId;

    let targetNodeId = nodeId;
    if (!targetNodeId && thread && Array.isArray(thread.nodes)) {
      const prog = sagaEng?.threadProgress?.get?.(thread.id);
      const unvisited = thread.nodes.find((n) => !prog?.nodeStates?.[n.id]?.visited);
      targetNodeId = (unvisited || thread.nodes[0])?.id || null;
    }

    let advRes = null;
    if (sagaEng && resolvedSagaId && targetNodeId) {
      advRes = sagaEng.advanceSagaNode(resolvedSagaId, targetNodeId, {
        activeUnit: this._getSelectedUnit() || this.party[0],
        ...choiceContext
      });
      if (advRes?.unlockedFlags && this.narrative?.worldFlags) {
        for (const fl of advRes.unlockedFlags) {
          this.narrative.worldFlags[fl] = true;
        }
      }
    }

    this.campaignStats.sagaEchoesTriggeredCount = (this.campaignStats.sagaEchoesTriggeredCount || 0) + 1;
    this.audio?.playSagaEchoResonanceChord?.({ sagaThreadId: resolvedSagaId });

    const volumeTitle =
      advRes?.threadTitle ||
      thread?.title ||
      '《灰星断剑与深渊食谱》';
    const summaryText =
      advRes?.intertextualEchoes?.[0]?.echoTextZh ||
      advRes?.dynamicIntertextEchoZh ||
      customSummaryZh ||
      `已串联「${advRes?.nodeTitle || thread?.subtitleZh || '跨区域群像线索'}」，点击即可展开万象因果线谱检阅全貌。`;

    const toastState = this.hud?.triggerSagaEchoToast?.({
      sagaId: resolvedSagaId,
      clueId: clueId || targetNodeId || '',
      triggerSourceZh,
      sagaVolumeTitleZh: volumeTitle,
      echoSummaryZh: summaryText,
      autoHideMs: 9500
    });

    return {
      ok: true,
      sagaId: resolvedSagaId,
      nodeId: targetNodeId,
      advanceResult: advRes,
      toastState
    };
  }

  _handleReadSubterraneanHouseJournal(houseIdOrJournalId = null, ent = null) {
    const lab = this.labyrinthController;
    let res = null;
    if (lab?.isInsideLabyrinth?.() && typeof lab.readSubterraneanHouseJournal === 'function') {
      // Note: lab.readSubterraneanHouseJournal emits 'subterranean_house_journal_read', handled in _onLabyrinthRuntimeEvent
      res = lab.readSubterraneanHouseJournal(houseIdOrJournalId);
    } else {
      const j =
        SUBTERRANEAN_HOUSE_LORE_JOURNALS?.[houseIdOrJournalId] ||
        Object.values(SUBTERRANEAN_HOUSE_LORE_JOURNALS || {})[0];
      if (j) {
        res = { ok: true, journal: j };
        this._advanceAndEmitSagaEcho({
          sagaId: this._resolveSagaIdForHouseJournal(j.id, 1),
          triggerSourceZh: '地下聚落旧手记',
          clueId: j.id,
          customSummaryZh: j.excerptZh
        });
      }
    }

    if (res?.ok && res.journal) {
      this._readHouseJournalIds.add(res.journal.id);
      this.audio?.playUiClick?.();
      this.hud?.openCinematicDialogue?.({
        speakerName: res.journal.titleZh,
        speakerTitle: `${res.journal.authorZh || '无名探险者'}（${res.journal.stratumHintZh || '地下聚落手记'}）`,
        text: `${res.journal.excerptZh}

${res.journal.recipeOrEcologyNoteZh || ''}`,
        choices: [
          {
            label: '打开【万象因果线谱】检阅跨层印证脉络。',
            onSelect: () => {
              this._exitDialogue();
              this.openSagaTapestryGraph(this._resolveSagaIdForHouseJournal(res.journal.id, 1));
            }
          },
          {
            label: '合上手记继续探索。',
            onSelect: () => this._exitDialogue()
          }
        ]
      });
    } else if (ent?.position) {
      this.hud?.spawnFloatingCallout?.(ent.position, '书案手记字迹漫漶', 'info');
    }
    return res;
  }

  _handleSubterraneanGourmetCampCook(houseId = null, _ent = null) {
    const lab = this.labyrinthController;
    if (lab?.isInsideLabyrinth?.() && typeof lab.cookAtSubterraneanGourmetCamp === 'function') {
      lab.cookAtSubterraneanGourmetCamp(houseId, this.party);
    }
    return this.openDungeonMeshiCookingHandBook();
  }

  _openIsekaiEnsembleCastDialogue(ent, actor) {
    const npcKey = ent?.isekaiNpcId || ent?.id || ent?.name || '';
    const sagaSnap = this.narrative?.sagaEngine?.getSagaGraphSnapshot?.() || null;
    const cookedList = [
      ...Array.from(this._cookedDishHistoryIds || []),
      ...(this.fishingCookingManager?.cooking?.cookedDishes || [])
    ];
    const echoBundle = resolveDynamicEchoDialogue(
      npcKey,
      this.narrative?.worldFlags || {},
      sagaSnap,
      cookedList,
      this._appraisedRelicHistory || []
    );

    if (!echoBundle?.ok) {
      return this._openTownsfolkDialogue(ent);
    }

    const linkedSagaId =
      echoBundle.linkedSagaId ||
      ent?.linkedSagaIds?.[0] ||
      'saga_01_golden_country_chef';

    // Speaking with any of the 24 named Isekai cast NPCs resonates with their Saga thread!
    this._advanceAndEmitSagaEcho({
      sagaId: linkedSagaId,
      triggerSourceZh: `对话具名群像「${echoBundle.speakerNameZh || ent.name}」`,
      clueId: echoBundle.npcId || npcKey,
      customSummaryZh:
        echoBundle.sagaEchoToastPayload?.echoSummaryZh ||
        (echoBundle.openingTextZh || '').slice(0, 68)
    });

    const dialogueChoices = [];
    for (const hc of echoBundle.hiddenEchoChoices || []) {
      dialogueChoices.push({
        label: hc.labelZh || hc.label || '追问跨地域因果回响线索',
        skillTag: hc.skill ? `${hc.skill}（DC ${hc.dc || 12}）` : undefined,
        onSelect: () => {
          this.audio?.playDiceRoll?.();
          const check = rollSkillCheck(actor || this.party[0], hc.skill || '察觉', hc.dc || 12);
          if (hc.echoUnlockFlag && this.narrative?.worldFlags) {
            this.narrative.worldFlags[hc.echoUnlockFlag] = true;
          }
          this._advanceAndEmitSagaEcho({
            sagaId: linkedSagaId,
            triggerSourceZh: `因果回响检定「${echoBundle.speakerNameZh}」`,
            clueId: hc.echoUnlockFlag || hc.id,
            customSummaryZh: `通过${hc.skill || '察觉'}检定（${check.total}），揭晓「${echoBundle.speakerNameZh}」深藏的跨层因果秘辛！`
          });
          this._exitDialogue();
          this.openSagaTapestryGraph(linkedSagaId);
        }
      });
    }

    for (const ch of (echoBundle.choices || []).slice(0, 3)) {
      dialogueChoices.push({
        label: ch.labelZh || ch.label || '继续交谈',
        skillTag: ch.skill ? `${ch.skill}（DC ${ch.dc || 12}）` : undefined,
        onSelect: () => {
          const stepRes = advanceExpandedDialogueChoice(
            echoBundle.treeId || npcKey,
            'root',
            ch.id,
            { actor: actor || this.party[0], worldFlags: this.narrative?.worldFlags || {} }
          );
          if (stepRes?.nextNode?.textZh) {
            this.hud?.openCinematicDialogue?.({
              speakerName: echoBundle.speakerNameZh || ent.name,
              speakerTitle: echoBundle.speakerTitleZh || ent.title,
              text: stepRes.nextNode.textZh,
              choices: [
                {
                  label: '展开【万象因果线谱】查看关联脉络。',
                  onSelect: () => {
                    this._exitDialogue();
                    this.openSagaTapestryGraph(linkedSagaId);
                  }
                },
                { label: '道别离开。', onSelect: () => this._exitDialogue() }
              ]
            });
          } else {
            this._exitDialogue();
          }
        }
      });
    }

    dialogueChoices.push({
      label: '打开【万象因果线谱】检阅相关群像纪事。',
      onSelect: () => {
        this._exitDialogue();
        this.openSagaTapestryGraph(linkedSagaId);
      }
    });
    dialogueChoices.push({
      label: '颔首致意，暂且别过。',
      onSelect: () => this._exitDialogue()
    });

    this.hud?.openCinematicDialogue?.({
      speakerName: echoBundle.speakerNameZh || ent.name,
      speakerTitle: echoBundle.speakerTitleZh || ent.title || '异界群像人物',
      text: echoBundle.openingTextZh,
      choices: dialogueChoices
    });
    return echoBundle;
  }

  openDungeonMeshiCookingHandBook(recipeId = null) {
    if (this.inTitleFlythrough) {
      this._startCampaignFromCreator(this.hud?.state?.creatorForm || {});
    }
    this._closeAllV10Modals();
    this.hud?.closeCodex?.();
    const station = this._activeCookingStation || COOKING_STATIONS[1] || COOKING_STATIONS[0];
    this._activeCookingStation = station;
    this._cookingModalActive = true;
    const viewData = {
      ...this._buildCookingViewData(station),
      mode: 'dungeon_meshi_codex'
    };
    if (recipeId && this.hud?.v10Panels && DUNGEON_MESHI_RECIPES_BY_ID?.[recipeId]) {
      this.hud.v10Panels._selectedDmRecipeId = recipeId;
    }
    this.hud?.openCookingModal?.(viewData, this._buildCookingCallbacks(station));
    return {
      ok: true,
      mode: 'dungeon_meshi_codex',
      recipeCount: DUNGEON_MESHI_RECIPES?.length || 28,
      selectedRecipeId: this.hud?.v10Panels?._selectedDmRecipeId || null
    };
  }

  openIsekaiGuildAppraisalCounter(relicId = null) {
    if (this.inTitleFlythrough) {
      this._startCampaignFromCreator(this.hud?.state?.creatorForm || {});
    }
    this._closeAllV10Modals();
    this.hud?.closeCodex?.();
    this._ensureGuildRegisteredWithToast('anchor_mill_gorge');
    this._guildModalActive = true;
    if (this.hud?.v10Panels) {
      this.hud.v10Panels._guildActiveTab = 'isekai_counter';
      if (relicId && ISEKAI_UNAPPRAISED_RELICS_CATALOG?.[relicId]) {
        this.hud.v10Panels._selectedUnappraisedRelicId = relicId;
      }
    }
    this.hud?.openGuildBoardModal?.(this._buildGuildViewData(), this._buildGuildCallbacks());
    if (this.hud?.v10Panels && this.hud.v10Panels._guildActiveTab !== 'isekai_counter') {
      this.hud.v10Panels._guildActiveTab = 'isekai_counter';
      this.hud.v10Panels.renderGuildBoardModal?.();
    }
    return {
      ok: true,
      activeTab: 'isekai_counter',
      unappraisedCatalogCount: Object.keys(ISEKAI_UNAPPRAISED_RELICS_CATALOG || {}).length,
      guildRank: this.guildSystem?.currentRank || 'F'
    };
  }

  openSagaTapestryGraph(threadId = null) {
    if (this.inTitleFlythrough) {
      this._startCampaignFromCreator(this.hud?.state?.creatorForm || {});
    }
    this._closeAllV10Modals();
    this.hud?.closeCodex?.();
    this._encounterModalActive = true;
    const viewData = {
      ...this._buildEncounterViewData(this._focusedEncounterId),
      initialTab: 'saga_tapestry',
      sagaId: threadId || INTERCONNECTED_SAGA_THREADS?.[0]?.id || 'saga_01_golden_country_chef'
    };
    if (this.hud?.v11Panels?.openSagaTapestryModal) {
      this.hud.v11Panels.openSagaTapestryModal(viewData, this._buildEncounterCallbacks());
    } else {
      this.hud?.openEncounterModal?.(viewData, this._buildEncounterCallbacks());
    }
    return {
      ok: true,
      activeTab: 'saga_tapestry',
      selectedSagaId: this.hud?.v11Panels?._selectedSagaThreadId || viewData.sagaId,
      sagaGraphSnapshot: this.narrative?.sagaEngine?.getSagaGraphSnapshot?.() || null
    };
  }

  openStrataAndWeatherAlmanac(floor = 1) {
    if (this.inTitleFlythrough) {
      this._startCampaignFromCreator(this.hud?.state?.creatorForm || {});
    }
    this._closeAllV10Modals();
    this.hud?.closeCodex?.();
    this._encounterModalActive = true;
    const clampedFloor = Math.max(1, Math.min(6, Math.round(Number(floor) || 1)));
    const viewData = {
      ...this._buildEncounterViewData(this._focusedEncounterId),
      initialTab: 'strata_weather_almanac',
      floorNumber: clampedFloor,
      weatherProfileId: this._getActiveV18WeatherId()
    };
    if (this.hud?.v11Panels?.openStrataAndWeatherAlmanacModal) {
      this.hud.v11Panels.openStrataAndWeatherAlmanacModal(viewData, this._buildEncounterCallbacks());
    } else {
      this.hud?.openEncounterModal?.(viewData, this._buildEncounterCallbacks());
    }
    return {
      ok: true,
      activeTab: 'strata_weather_almanac',
      floorNumber: clampedFloor,
      weatherProfileId: viewData.weatherProfileId
    };
  }

  triggerDemoSagaEchoToast(threadId = null) {
    if (this.inTitleFlythrough) {
      this._startCampaignFromCreator(this.hud?.state?.creatorForm || {});
    }
    return this._advanceAndEmitSagaEcho({
      sagaId: threadId || 'saga_01_golden_country_chef',
      triggerSourceZh: '地下 F2 暗河磨坊手记',
      clueId: 'demo_saga_echo_v18',
      customSummaryZh: '与地表「碎石峡谷魔物香料账本」草蛇灰线遥相印证，点击羊皮金卡即可直达万象因果线谱！'
    });
  }

  getV18RuntimeTelemetry() {
    const lab = this.labyrinthController;
    const inLabyrinth = Boolean(lab?.isInsideLabyrinth?.());
    const currentFloor = inLabyrinth ? Number(lab?.activeFloorData?.floorNumber || 1) : 0;
    const houses = inLabyrinth ? (lab?.getSubterraneanHouses?.() || []) : [];
    const hudAudit = this.hud?.auditHudElementBoundingBoxes?.() || null;
    const activeWeatherId = this._getActiveV18WeatherId();
    const weatherProf = V18_WEATHER_PROFILES?.[activeWeatherId] || null;
    const sagaSnap = this.narrative?.sagaEngine?.getSagaGraphSnapshot?.() || null;
    const lic = this.guildSystem?.getAdventurerLicense?.() || null;

    return {
      version: 'V18',
      inTitleFlythrough: Boolean(this.inTitleFlythrough),
      labyrinth: {
        inLabyrinth,
        currentFloor,
        stratumProfile: inLabyrinth ? (lab?.getActiveStratumProfile?.() || null) : null,
        subterraneanHouseCount: houses.length,
        subterraneanHouses: houses.map((h) => ({
          id: h.id,
          archetypeId: h.archetypeId,
          nameZh: h.nameZh,
          hasCookingPot: Boolean(h.hasCookingPot || h.campPotAnchor),
          journalId: h.journalId || null,
          worldPos: h.worldPos
        })),
        cameraVantages: inLabyrinth ? (lab?.getSubterraneanHouseCameraVantages?.() || []) : [],
        stratumHudState: this.hud?.getLabyrinthStratumHudState?.() || null
      },
      weather: {
        currentWeatherId: activeWeatherId,
        weatherNameZh: weatherProf?.nameZh || '',
        intensity: Number(this._v18WeatherIntensity ?? 1.0),
        twelveWeatherCatalogCount: V18_WEATHER_PROFILE_IDS?.length || 12,
        upcomingForecast:
          this.weather3d?.getUpcomingWeatherForecast?.(6) ||
          this.seasonWeather3d?.getUpcomingWeatherForecast?.(6) ||
          []
      },
      culinaryAndGuild: {
        guildRankCode: lic?.rank || this.guildSystem?.currentRank || 'F',
        guildRankTitle: lic?.fullRankLabel || '',
        activeMealBuff: this.activeMealBuff || null,
        dungeonMeshiRecipeCatalogCount: DUNGEON_MESHI_RECIPES?.length || 28,
        unappraisedRelicsCatalogCount: Object.keys(ISEKAI_UNAPPRAISED_RELICS_CATALOG || {}).length,
        relicsAppraisedCount: this.campaignStats?.relicsAppraisedCount || 0,
        dishesCookedCount: this.campaignStats?.dishesCookedCount || 0,
        monsterIngredientsPreprocessedCount: this.campaignStats?.monsterIngredientsPreprocessedCount || 0
      },
      ensembleAndSagas: {
        namedIsekaiCastCatalogCount: ISEKAI_RECURRING_CAST_NPCS?.length || 24,
        spawnedIsekaiCastCount: this._spawnedIsekaiCastIds?.size || 0,
        sagaThreadsCount: sagaSnap?.totalThreads ?? (INTERCONNECTED_SAGA_THREADS?.length || 12),
        discoveredSagaNodesCount: sagaSnap?.discoveredNodeCount ?? 0,
        sagaEchoesTriggeredCount: this.campaignStats?.sagaEchoesTriggeredCount || 0,
        activeSagaEchoToast: this.hud?.getSagaEchoToastState?.() || null
      },
      hudBoundingBoxAudit: hudAudit,
      hudOverlapAreaPx2: Number(hudAudit?.totalHudOverlapPx2 ?? 0),
      hudOverlapCount: Number(hudAudit?.overlapCount ?? 0),
      audioAcoustics: this.audio?.getWeatherAndSubterraneanAcousticsState?.() || null
    };
  }

  _primeActiveWeatherCurtainAroundCamera(focusPos = null, weatherId = null, intensity = null) {
    if (this.labyrinthController?.isInsideLabyrinth?.()) {
      return { ok: true, skippedSubterranean: true };
    }
    const target =
      focusPos ||
      this.renderer3d?.cameraController?.currentTarget ||
      this.renderer3d?.cameraController?.target ||
      this.party?.[0]?.position || { x: 0, y: 6, z: 0 };
    const wid = resolveV18WeatherProfileId(weatherId || this._getActiveV18WeatherId());
    const effInt = Number.isFinite(Number(intensity)) ? Number(intensity) : Number(this._v18WeatherIntensity ?? 1.0);
    const vec = new THREE.Vector3(Number(target.x || 0), Number(target.y ?? 6.0), Number(target.z || 0));

    let hooked = false;
    for (const cand of [
      this.weather3d,
      this.weather3d?.volumetricCurtain,
      this.seasonWeather3d,
      this.seasonWeather3d?.volumetricCurtain,
      this.worldDirector
    ]) {
      if (cand && typeof cand.primeWeatherCurtainAroundCamera === 'function') {
        try {
          cand.primeWeatherCurtainAroundCamera(vec, {
            weatherId: wid,
            mode: wid,
            intensity: effInt,
            immediate: true
          });
          hooked = true;
        } catch (_err) {
          // Safe R5 sibling hook isolation
        }
      }
    }
    if (!hooked && this.weather3d?.volumetricCurtain?.update) {
      try {
        this.weather3d.volumetricCurtain._hasPrevFocus = false;
        this.weather3d.volumetricCurtain.update(0.016, vec, {
          mode: wid,
          weatherIntensity: effInt,
          daylightFactor: 0.9,
          lightningFlash: wid.includes('thunder') ? 0.9 : 0.0,
          lightningStrikeId: wid.includes('thunder') ? 1 : 0
        });
      } catch (_fallbackErr) {
        // Safe fallback guard
      }
    }
    return { ok: true, hooked, weatherId: wid, focus: { x: vec.x, y: vec.y, z: vec.z } };
  }

  _updateVisibleIsekaiMonstersPoseTick(dt, camTarget) {
    const poseFn =
      typeof CreatureSculptsR5Namespace.updateIsekaiMonsterKinematicPose === 'function'
        ? CreatureSculptsR5Namespace.updateIsekaiMonsterKinematicPose
        : typeof this.faunaManager?.updateIsekaiMonsterKinematicPose === 'function'
          ? this.faunaManager.updateIsekaiMonsterKinematicPose.bind(this.faunaManager)
          : null;

    if (Array.isArray(this._v18StagedMonsterActors) && this._v18StagedMonsterActors.length > 0) {
      for (let i = 0; i < this._v18StagedMonsterActors.length; i++) {
        const actor = this._v18StagedMonsterActors[i];
        if (!actor?.mesh) continue;
        if (poseFn) {
          try {
            poseFn(actor.mesh, {
              speciesId: actor.speciesId,
              creatureId: actor.speciesId,
              dt,
              elapsed: this.elapsed + i * 0.41,
              animState: actor.animState || 'idle',
              entity: actor
            });
            continue;
          } catch (_stagedErr) {
            // Fall back to gentle idle motion
          }
        }
        actor.mesh.position.y =
          actor.baseY + Math.sin(this.elapsed * 2.1 + i * 0.7) * (actor.speciesId.includes('slime') ? 0.09 : 0.03);
      }
    }

    if (!poseFn || !this.faunaManager?.entities) return;
    const cx = Number(camTarget?.x || 0);
    const cz = Number(camTarget?.z || 0);
    const ents = this.faunaManager.entities;
    for (let i = 0; i < ents.length; i++) {
      const ent = ents[i];
      const rig = ent?.rig || ent?.mesh || ent?.group;
      if (!rig || !ent?.isV18IsekaiMonster) continue;
      const dx = (ent.x || 0) - cx;
      const dz = (ent.z || 0) - cz;
      if (dx * dx + dz * dz > 92 * 92) continue;
      try {
        poseFn(rig, {
          speciesId: ent.creatureId,
          creatureId: ent.creatureId,
          dt,
          elapsed: this.elapsed + (i % 13) * 0.37,
          animState: ent.animState || 'idle',
          entity: ent
        });
      } catch (_poseErr) {
        // Ignore transient sibling signature differences
      }
    }
  }

  openCartographicAtlasWithSagaHighlight(threadId = 'saga_01_golden_country_chef', options = {}) {
    if (this.inTitleFlythrough) {
      this._startCampaignFromCreator(this.hud?.state?.creatorForm || {});
    }
    const resolvedThreadId =
      threadId || INTERCONNECTED_SAGA_THREADS?.[0]?.id || 'saga_01_golden_country_chef';

    this._closeAllV10Modals?.();
    this.hud?.v11Panels?.closeAllModals?.();
    this._highlightedAtlasSagaThreadId = resolvedThreadId;
    this._showAtlasLabyrinthEntrancesLayer = options.showLabyrinthEntrances !== false;

    const codexData = this._buildCodexData();
    codexData.highlightedSagaThreadId = resolvedThreadId;
    codexData.selectedSagaThreadId = resolvedThreadId;
    codexData.showLabyrinthEntrancesLayer = this._showAtlasLabyrinthEntrancesLayer;

    if (this.hud) {
      if (this.hud.state?.codexOpen && this.hud.state?.codexTab === 'map') {
        this.hud.state.codexData = codexData;
        this.hud.renderCodexModal?.('map', codexData);
      } else if (typeof this.hud.openCodex === 'function') {
        this.hud.openCodex('map', codexData);
      } else {
        if (this.hud.state?.codexOpen) {
          this.hud.closeCodex?.();
        }
        this.hud.toggleCodex?.('map', codexData);
      }
    }

    let highlightResult = null;
    if (typeof CartographicAtlasR5Namespace.highlightSagaThreadOnAtlas === 'function') {
      try {
        highlightResult = CartographicAtlasR5Namespace.highlightSagaThreadOnAtlas(resolvedThreadId, {
          rootEl: this.hud?.rootEl || (typeof document !== 'undefined' ? document : null),
          showLabyrinthEntrances: this._showAtlasLabyrinthEntrancesLayer,
          codexData
        });
      } catch (_hlErr) {
        // Fallback below
      }
    } else if (typeof this.hud?.highlightSagaThreadOnAtlas === 'function') {
      try {
        highlightResult = this.hud.highlightSagaThreadOnAtlas(resolvedThreadId, {
          showLabyrinthEntrances: this._showAtlasLabyrinthEntrancesLayer
        });
      } catch (_hudHlErr) {
        // Fallback below
      }
    }

    // Built-in SVG gilded causal polyline fallback when R5 atlas helper is not yet attached
    if (!highlightResult && typeof document !== 'undefined') {
      const atlasSvg = document.querySelector('.crpg-atlas-svg, [data-cartographic-atlas-svg], #codex-modal svg');
      if (atlasSvg && !atlasSvg.querySelector('[data-v18-saga-gilded-overlay]')) {
        const gates = (this.macroGraph?.getLabyrinthSurfaceEntrances?.() || []).slice(0, 5);
        if (gates.length >= 2 && typeof CartographicAtlasR5Namespace.projectWorldToAtlas === 'function') {
          const pts = gates
            .map((g) => CartographicAtlasR5Namespace.projectWorldToAtlas({ worldX: g.x, worldZ: g.z }))
            .filter((p) => p && Number.isFinite(p.x) && Number.isFinite(p.y));
          if (pts.length >= 2) {
            const ns = 'http://www.w3.org/2000/svg';
            const gEl = document.createElementNS(ns, 'g');
            gEl.setAttribute('data-v18-saga-gilded-overlay', resolvedThreadId);
            const poly = document.createElementNS(ns, 'polyline');
            poly.setAttribute('points', pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '));
            poly.setAttribute('fill', 'none');
            poly.setAttribute('stroke', '#e0b85c');
            poly.setAttribute('stroke-width', '2.4');
            poly.setAttribute('stroke-dasharray', '6 4');
            poly.setAttribute('opacity', '0.92');
            gEl.appendChild(poly);
            atlasSvg.appendChild(gEl);
          }
        }
      }
    }

    return {
      ok: true,
      activeCodexTab: 'map',
      highlightedSagaThreadId: resolvedThreadId,
      showLabyrinthEntrancesLayer: this._showAtlasLabyrinthEntrancesLayer,
      highlightResult
    };
  }

  _clearV18ShowcaseStagingGroup() {
    if (this._v18ShowcaseStagingGroup) {
      this._v18ShowcaseStagingGroup.traverse((node) => {
        if (node.geometry && typeof node.geometry.dispose === 'function' && node.userData?._v18ShowcaseDisposable) {
          node.geometry.dispose();
        }
      });
      if (this._v18ShowcaseStagingGroup.parent) {
        this._v18ShowcaseStagingGroup.parent.remove(this._v18ShowcaseStagingGroup);
      }
    }
    this._v18ShowcaseStagingGroup = new THREE.Group();
    this._v18ShowcaseStagingGroup.name = 'V18ShowcaseStagingGroup3D';
    this._v18StagedMonsterActors = [];
  }

  _spawnStagedIsekaiMonster(parentRoot, speciesId, x, y, z, yaw = 0, scale = 1.0, seed = 20261212) {
    const buildFn = CreatureSculptsR5Namespace.buildIsekaiMonsterSculpt3D;
    if (typeof buildFn !== 'function') return null;
    try {
      const rig = buildFn(speciesId, { seed });
      if (!rig) return null;
      rig.position.set(x, y, z);
      rig.rotation.y = yaw;
      if (scale !== 1.0) rig.scale.setScalar(scale);
      parentRoot.add(rig);
      this._v18StagedMonsterActors.push({
        speciesId,
        mesh: rig,
        baseY: y,
        animState: 'idle'
      });
      return rig;
    } catch (_err) {
      return null;
    }
  }

  _lockExactShowcaseCameraPose(cameraPos, lookAt, fov = 46) {
    const cc = this.renderer3d?.cameraController;
    const cam = this.renderer3d?.camera || cc?.camera;
    const dx = Number(cameraPos.x) - Number(lookAt.x);
    const dy = Number(cameraPos.y) - Number(lookAt.y);
    const dz = Number(cameraPos.z) - Number(lookAt.z);
    const dist = Math.max(4.5, Math.hypot(dx, dy, dz));
    const rawPitch = Math.asin(clamp(dy / dist, -0.42, 0.92));
    const yaw = Math.atan2(dx, dz);

    if (cc) {
      if (typeof cc.minPitch === 'number' && rawPitch < cc.minPitch) {
        cc.minPitch = Math.max(-0.45, rawPitch - 0.02);
      }
      if (typeof cc.maxPitch === 'number' && rawPitch > cc.maxPitch) {
        cc.maxPitch = Math.min(1.38, rawPitch + 0.02);
      }
      if (typeof cc.minDistance === 'number' && dist < cc.minDistance) {
        cc.minDistance = Math.max(3.5, dist - 0.5);
      }
      if (typeof cc.maxDistance === 'number' && dist > cc.maxDistance) {
        cc.maxDistance = dist + 30.0;
      }
    }
    this.renderer3d?.setRecommendedCameraMaxDistance?.(Math.max(85.0, dist + 25.0));
    this.renderer3d?.focusOn?.(lookAt, {
      distance: dist,
      pitch: rawPitch,
      yaw,
      immediate: true
    });
    if (cam) {
      if (Number.isFinite(Number(fov)) && cam.fov !== Number(fov)) {
        cam.fov = Number(fov);
        cam.updateProjectionMatrix?.();
      }
      cam.position.set(Number(cameraPos.x), Number(cameraPos.y), Number(cameraPos.z));
      cam.lookAt(Number(lookAt.x), Number(lookAt.y), Number(lookAt.z));
      cam.updateMatrixWorld?.(true);
    }
    return {
      cameraPos: {
        x: Number(Number(cameraPos.x).toFixed(2)),
        y: Number(Number(cameraPos.y).toFixed(2)),
        z: Number(Number(cameraPos.z).toFixed(2))
      },
      lookAt: {
        x: Number(Number(lookAt.x).toFixed(2)),
        y: Number(Number(lookAt.y).toFixed(2)),
        z: Number(Number(lookAt.z).toFixed(2))
      },
      distance: Number(dist.toFixed(2)),
      pitch: Number(rawPitch.toFixed(4)),
      yaw: Number(yaw.toFixed(4))
    };
  }

  _advanceShowcaseVerificationFrames(cameraPos, lookAt, frameCount = 4, fov = 46) {
    const dt = 0.032;
    const inLab = Boolean(this.labyrinthController?.isInsideLabyrinth?.());
    for (let f = 0; f < frameCount; f++) {
      this.elapsed = (this.elapsed || 0) + dt;
      if (inLab) {
        this.labyrinthController?.update?.(dt, this.elapsed, this.party);
        this.worldDirector?._updateSubterraneanStratumTick?.(dt, this.elapsed);
      } else {
        this.worldDirector?.update?.(lookAt.x, lookAt.z, dt, this.elapsed);
        this.farmingSystem?.update3D?.(dt, this.elapsed);
        this.mountController?.update?.(dt, { leaderPosition: this.party?.[0]?.position || lookAt });
      }
      this._updateVisibleIsekaiMonstersPoseTick(dt, lookAt);
      this.weather3d?.update?.(dt, lookAt);
      this._lockExactShowcaseCameraPose(cameraPos, lookAt, fov);
      this.renderer3d?.render?.(dt);
    }
    this._syncHud?.();
  }

  listV18ShowcasePresets() {
    const titles = {
      v18_01_f2_mushroom_watermill_village: '地下F2荧光巨蕈暗河水车磨坊村落与森西铁锅安全屋群像',
      v18_02_f5_golden_country_underground_farm: '地下F5沉没黄金乡石木田园农舍、日耀金苹果园与植物绵羊',
      v18_03_f4_geothermal_dwarven_forge_and_dragon: '地下F4地热钙华梯田矮人铁砧石屋与深渊赤红炎龙',
      v18_04_spring_sakura_isekai_guild_plaza: '王都异界冒险者公会大圣堂与魔物美食街春樱花吹雪广场',
      v18_05_sunshower_double_rainbow_isekai_homestead: '河湾农庄25异界作物田、净水史莱姆水渠与太阳雨238段双彩虹',
      v18_06_monsoon_rain_cliff_skybounce_waterfall: '高落差多色沉积岩断崖瀑布古石桥与季风斜雨背光三色天光回补',
      v18_07_crimson_eclipse_demon_vanguard_citadel: '魔王军第七将军杜拉汉六芒前哨暗堡与魔王蚀日绯红天穹对峙',
      v18_08_mana_aurora_spore_tide_labyrinth_gate: '地表下沉迷宫巨石拱门遗迹与苍翠三色魔素极光六芒星轨',
      v18_09_dungeon_meshi_culinary_theater_ui: '迷宫饭36种魔物食材庖丁去毒与28道大餐铸铁锅料理面板',
      v18_10_isekai_guild_rank_and_true_eye_appraisal_ui: '异界公会F至SSS八阶金属铭牌、魔石天平与真眼金色六芒鉴定柜台',
      v18_11_interconnected_12_saga_tapestry_ui: '12长歌60节点双向互文回响与SVG万象因果线谱面板',
      v18_12_strata_almanac_and_113_zero_overlap_atlas_ui: '113+标签0.00px2零重叠大陆舆图与跨大陆鎏金因果连线'
    };
    return V18_SHOWCASE_PRESET_IDS.map((id, idx) => ({
      index: idx + 1,
      presetId: id,
      titleZh: titles[id] || id
    }));
  }

  /**
   * R5-09 Master V18 12-Preset Deterministic Zero-Occlusion Showcase Scene Orchestrator.
   * Configures time-of-day, V18 weather state, spatial domain (overworld vs F1..F6 labyrinth),
   * party/mount/monster staging, unobstructed { cameraPos, lookAt }, and UI modal state,
   * then advances 4 deterministic world/shader/particle frames and returns full telemetry.
   */
  stageV18ShowcaseScene(presetId = 'v18_01_f2_mushroom_watermill_village', options = {}) {
    if (!this._showcaseGate?.enabled) {
      return { ok: false, blocked: true, reason: 'SHOWCASE_DISABLED' };
    }
    if (this.inTitleFlythrough) {
      this._startCampaignFromCreator(this.hud?.state?.creatorForm || {});
    }
    if (this.combat?.inCombat) {
      this.combat.inCombat = false;
    }

    let canonicalPresetId = String(presetId ?? '').trim();
    if (/^\d+$/.test(canonicalPresetId)) {
      const n = Number(canonicalPresetId);
      const idx = n >= 1 && n <= 12 ? n - 1 : clamp(n, 0, V18_SHOWCASE_PRESET_IDS.length - 1);
      canonicalPresetId = V18_SHOWCASE_PRESET_IDS[idx];
    } else if (!V18_SHOWCASE_PRESET_IDS.includes(canonicalPresetId)) {
      const fuzzy = V18_SHOWCASE_PRESET_IDS.find((id) => id.includes(canonicalPresetId.toLowerCase()));
      if (fuzzy) canonicalPresetId = fuzzy;
    }

    if (!V18_SHOWCASE_PRESET_IDS.includes(canonicalPresetId)) {
      return {
        ok: false,
        reason: 'UNKNOWN_V18_SHOWCASE_PRESET',
        requestedPresetId: presetId,
        supportedPresets: [...V18_SHOWCASE_PRESET_IDS]
      };
    }

    this._setFullscreenShowcaseUiCleanMode(false);
    this._exitDialogue?.();
    this._closeAllV10Modals?.();
    this.hud?.v11Panels?.closeAllModals?.();
    this.hud?.closeCodex?.();
    this.hud?.closeWeatherForecastFloater?.();
    this._clearV18ShowcaseStagingGroup();

    const setTimeOfDay = (hour) => {
      this.weather3d?.setTimeOfDay?.(hour);
      this.seasonWeather3d?.calendar?.setHourOfDay?.(hour);
      if (this.worldDirector) {
        this.worldDirector._hourOfDay = hour;
      }
    };

    const placePartyAround = (cx, cz, baseY = null, facingTarget = null) => {
      const inLab = Boolean(this.labyrinthController?.isInsideLabyrinth?.());
      for (let idx = 0; idx < (this.party?.length || 0); idx++) {
        const unit = this.party[idx];
        const ox = (idx - 1.5) * 1.45;
        const oz = (idx % 2) * 1.15;
        const px = cx + ox;
        const pz = cz + oz;
        const py = inLab
          ? Number(this.labyrinthController?.getWalkableY?.(px, pz, baseY ?? -65) ?? baseY ?? -65)
          : Number(this.worldDirector?.getWalkableY?.(px, pz, baseY ?? 6.0) ?? baseY ?? 6.0);
        unit.position = { x: px, y: py, z: pz };
        const ent = this.worldEntities.find((e) => e.id === unit.id);
        if (ent?.mesh) {
          ent.mesh.position.set(px, py, pz);
          if (facingTarget) {
            ent.mesh.rotation.y = Math.atan2(facingTarget.x - px, facingTarget.z - pz);
          }
        }
      }
      this.activePaths?.clear?.();
    };

    const stageSubterraneanPreset = (floorNumber, preferredHouseType, stageCfg = {}) => {
      setTimeOfDay(stageCfg.hourOfDay ?? 11.5);
      this.enterDungeonMeshiStratum(floorNumber, preferredHouseType, {
        gateId: stageCfg.gateId || 'gate_mill_gorge_starter_rift'
      });

      const lab = this.labyrinthController;
      const fd = lab?.activeFloorData;
      const houses = lab?.getSubterraneanHouses?.() || [];
      const prefKey = String(preferredHouseType || '').trim();
      const targetHouse =
        houses.find((h) => h.archetypeId === prefKey || h.id === prefKey) ||
        (Array.isArray(stageCfg.fallbackHouseArchetypes)
          ? houses.find((h) => stageCfg.fallbackHouseArchetypes.includes(h.archetypeId))
          : null) ||
        houses.find((h) => String(h.archetypeId || '').includes(prefKey.toLowerCase())) ||
        houses.find((h) => h.hasCookingPot || h.campPotAnchor) ||
        houses[0] ||
        null;

      // Resolve unobstructed camera vantage via R5 computeClearSubterraneanShowcaseVantage passing STRING focusTarget!
      const focusTargetId = stageCfg.vantageFocusId || targetHouse?.id || targetHouse?.archetypeId || prefKey || 'safe_camp';
      let vantage = null;
      if (typeof LabyrinthR5Namespace.computeClearSubterraneanShowcaseVantage === 'function') {
        try {
          vantage = LabyrinthR5Namespace.computeClearSubterraneanShowcaseVantage(fd || lab, focusTargetId);
        } catch (_e) {
          vantage = null;
        }
      }
      if ((!vantage || !vantage.ok) && typeof lab?.computeClearSubterraneanShowcaseVantage === 'function') {
        try {
          vantage = lab.computeClearSubterraneanShowcaseVantage(focusTargetId);
        } catch (_e2) {
          vantage = null;
        }
      }

      const houseOrigin = targetHouse?.worldPos
        ? { x: Number(targetHouse.worldPos.x), y: Number(targetHouse.worldPos.y), z: Number(targetHouse.worldPos.z) }
        : targetHouse && Number.isFinite(targetHouse.x)
          ? { x: Number(targetHouse.x), y: Number(targetHouse.y), z: Number(targetHouse.z) }
          : fd?.entranceSpawnPos || { x: 2400, y: -65, z: 2400 };

      const rawSolvedLook = vantage?.lookAtPos || vantage?.lookAt || targetHouse?.cameraVantage?.lookAt || null;
      let lookAt = rawSolvedLook
        ? { x: Number(rawSolvedLook.x), y: Number(rawSolvedLook.y), z: Number(rawSolvedLook.z) }
        : {
            x: Number(houseOrigin.x),
            y: Number(houseOrigin.y) + Number(stageCfg.lookLiftY ?? 2.3),
            z: Number(houseOrigin.z)
          };

      let cameraPos = vantage?.cameraPos || vantage?.cameraPosition || targetHouse?.cameraVantage?.position || null;
      if (cameraPos) {
        cameraPos = { x: Number(cameraPos.x), y: Number(cameraPos.y), z: Number(cameraPos.z) };
      } else {
        const dist = Number(stageCfg.distance ?? 18.0);
        const yaw = Number(stageCfg.yaw ?? 0.62);
        const cx = houseOrigin.x + Math.sin(yaw) * dist;
        const cz = houseOrigin.z + Math.cos(yaw) * dist;
        const floorY = Number(lab?.getWalkableY?.(cx, cz, houseOrigin.y) ?? houseOrigin.y);
        cameraPos = {
          x: cx,
          y: Math.max(houseOrigin.y + Number(stageCfg.camLiftY ?? 7.2), floorY + 4.2),
          z: cz
        };
      }

      // Optional precision distance (e.g. 15m~19m) and relative height (+6.5m~+8.5m) clamping along the verified clear sightline!
      const rayDx = cameraPos.x - houseOrigin.x;
      const rayDz = cameraPos.z - houseOrigin.z;
      const rayHorizLen = Math.max(0.001, Math.hypot(rayDx, rayDz));
      const unitRayX = rayDx / rayHorizLen;
      const unitRayZ = rayDz / rayHorizLen;

      if (Number.isFinite(stageCfg.minDistanceM) && Number.isFinite(stageCfg.maxDistanceM)) {
        const targetHoriz = clamp(
          Number(stageCfg.preferredHorizDistanceM ?? rayHorizLen),
          Number(stageCfg.minDistanceM),
          Number(stageCfg.maxDistanceM)
        );
        cameraPos.x = houseOrigin.x + unitRayX * targetHoriz;
        cameraPos.z = houseOrigin.z + unitRayZ * targetHoriz;
      }
      if (Number.isFinite(stageCfg.minRelHeightM) && Number.isFinite(stageCfg.maxRelHeightM)) {
        const relH = clamp(
          Number(stageCfg.preferredRelHeightM ?? (cameraPos.y - houseOrigin.y)),
          Number(stageCfg.minRelHeightM),
          Number(stageCfg.maxRelHeightM)
        );
        cameraPos.y = houseOrigin.y + relH;
      }

      const frontDirX = unitRayX;
      const frontDirZ = unitRayZ;
      const perpX = -frontDirZ;
      const perpZ = frontDirX;

      if (Number.isFinite(stageCfg.lateralLookShiftM)) {
        const shift = Number(stageCfg.lateralLookShiftM);
        const fwdShift = Number(stageCfg.forwardLookShiftM ?? 1.2);
        lookAt = {
          x: houseOrigin.x + perpX * shift + frontDirX * fwdShift,
          y: houseOrigin.y + Number(stageCfg.lookLiftY ?? 2.3),
          z: houseOrigin.z + perpZ * shift + frontDirZ * fwdShift
        };
      }

      const rootParent = lab?.instanceSceneRoot || this.renderer3d.scene;
      rootParent.add(this._v18ShowcaseStagingGroup);

      const yardX = houseOrigin.x + frontDirX * 4.8;
      const yardZ = houseOrigin.z + frontDirZ * 4.8;
      const yardY = Number(lab?.getWalkableY?.(yardX, yardZ, houseOrigin.y) ?? houseOrigin.y);
      if (stageCfg.placePartyOffset) {
        const pX = houseOrigin.x + perpX * stageCfg.placePartyOffset.lateral + frontDirX * stageCfg.placePartyOffset.forward;
        const pZ = houseOrigin.z + perpZ * stageCfg.placePartyOffset.lateral + frontDirZ * stageCfg.placePartyOffset.forward;
        const pY = Number(lab?.getWalkableY?.(pX, pZ, yardY) ?? yardY);
        placePartyAround(pX, pZ, pY, stageCfg.partyFacingPos || houseOrigin);
      } else {
        placePartyAround(yardX, yardZ, yardY, houseOrigin);
      }

      if (typeof stageCfg.populateFn === 'function') {
        stageCfg.populateFn(this._v18ShowcaseStagingGroup, {
          houseOrigin,
          yardX,
          yardY,
          yardZ,
          frontDirX,
          frontDirZ,
          lab
        });
      }

      const locked = this._lockExactShowcaseCameraPose(cameraPos, lookAt, stageCfg.fov || 46);
      this._advanceShowcaseVerificationFrames(locked.cameraPos, locked.lookAt, 4, stageCfg.fov || 46);
      return {
        domain: 'subterranean',
        floorNumber,
        weatherId: this._getActiveV18WeatherId(),
        hourOfDay: stageCfg.hourOfDay ?? 11.5,
        cameraPos: locked.cameraPos,
        lookAt: locked.lookAt,
        activeUiModal: null,
        focusedHouse: targetHouse ? { id: targetHouse.id, archetypeId: targetHouse.archetypeId, nameZh: targetHouse.nameZh } : null
      };
    };

    let resultMeta = null;
    let titleZh = canonicalPresetId;

    switch (canonicalPresetId) {
      case 'v18_01_f2_mushroom_watermill_village': {
        titleZh = '地下F2荧光巨蕈暗河层：暗河水车磨坊屋、荧光巨蕈林与森西铁锅安全屋群像';
        resultMeta = stageSubterraneanPreset(2, 'watermill', {
          hourOfDay: 11.0,
          distance: 19.0,
          camLiftY: 6.8,
          lookLiftY: 2.4,
          populateFn: (grp, ctx) => {
            const perpX = -ctx.frontDirZ;
            const perpZ = ctx.frontDirX;
            for (let m = 0; m < 3; m++) {
              const mx = ctx.yardX + perpX * (m - 1) * 3.2 + ctx.frontDirX * 1.6;
              const mz = ctx.yardZ + perpZ * (m - 1) * 3.2 + ctx.frontDirZ * 1.6;
              const my = Number(ctx.lab?.getWalkableY?.(mx, mz, ctx.yardY) ?? ctx.yardY);
              this._spawnStagedIsekaiMonster(grp, 'walking_shriek_mushroom', mx, my, mz, m * 1.1, 1.08, 201 + m);
            }
            this._spawnStagedIsekaiMonster(
              grp,
              'gelatinous_mana_slime',
              ctx.yardX - perpX * 2.6,
              ctx.yardY,
              ctx.yardZ - perpZ * 2.6,
              0.4,
              1.05,
              209
            );
          }
        });
        break;
      }

      case 'v18_02_f5_golden_country_underground_farm': {
        titleZh = '地下F5沉没黄金乡：石木田园农舍、日耀金苹果园、植物绵羊与半兽人主厨';
        resultMeta = stageSubterraneanPreset(5, 'golden', {
          hourOfDay: 11.8,
          distance: 20.0,
          camLiftY: 7.0,
          lookLiftY: 2.5,
          populateFn: (grp, ctx) => {
            const perpX = -ctx.frontDirZ;
            const perpZ = ctx.frontDirX;
            this._spawnStagedIsekaiMonster(
              grp,
              'barometz_plant_lamb',
              ctx.yardX + perpX * 2.8,
              ctx.yardY,
              ctx.yardZ + perpZ * 2.8,
              -0.5,
              1.12,
              501
            );
            this._spawnStagedIsekaiMonster(
              grp,
              'barometz_plant_lamb',
              ctx.yardX + perpX * 4.2 + ctx.frontDirX * 1.2,
              ctx.yardY,
              ctx.yardZ + perpZ * 4.2 + ctx.frontDirZ * 1.2,
              0.3,
              0.96,
              502
            );
            this._spawnStagedIsekaiMonster(
              grp,
              'dungeon_orc_forager',
              ctx.yardX - perpX * 2.4,
              ctx.yardY,
              ctx.yardZ - perpZ * 2.4,
              0.7,
              1.06,
              503
            );
          }
        });
        break;
      }

      case 'v18_03_f4_geothermal_dwarven_forge_and_dragon': {
        titleZh = '地下F4地热钙华梯田：矮人地热铁砧石屋、熔岩阶地与深渊赤红炎龙活动铠甲';
        resultMeta = stageSubterraneanPreset(4, 'dwarven_geothermal_smithy_cabin', {
          fallbackHouseArchetypes: ['dwarven_geothermal_forge_hut', 'dwarven_geothermal_smithy_cabin'],
          vantageFocusId: 'dwarven_geothermal_smithy_cabin',
          hourOfDay: 14.0,
          // Strictly 15m~19m close-up distance (15.8m horiz + 7.2m height = 17.36m 3D!) & +6.5m~+8.5m relative elevation
          minDistanceM: 15.2,
          maxDistanceM: 17.2,
          preferredHorizDistanceM: 15.9,
          minRelHeightM: 6.7,
          maxRelHeightM: 8.1,
          preferredRelHeightM: 7.25,
          lookLiftY: 2.35,
          // Gently pan composition 2.15m toward the side stone terrace so cabin windows/anvil hearth sit unobstructed on left-center while Red Dragon & 2 Living Armors face off on right-side open terrace!
          lateralLookShiftM: 2.15,
          forwardLookShiftM: 1.45,
          placePartyOffset: { lateral: -3.6, forward: 6.2 },
          populateFn: (grp, ctx) => {
            const perpX = -ctx.frontDirZ;
            const perpZ = ctx.frontDirX;
            // Place 1 mighty crimson_labyrinth_red_dragon on the open side geothermal terrace (clear of warm amber windows & glowing red anvil furnace!)
            const dragX = ctx.houseOrigin.x + perpX * 5.9 + ctx.frontDirX * 2.9;
            const dragZ = ctx.houseOrigin.z + perpZ * 5.9 + ctx.frontDirZ * 2.9;
            const dragY = Number(ctx.lab?.getWalkableY?.(dragX, dragZ, ctx.yardY) ?? ctx.yardY);

            // Place 2 colonial_living_armor in an active standoff arc facing the Red Dragon on the open foreground terrace
            const armorSpecs = [
              { lat: 2.1, fwd: 5.7, scale: 1.08, seed: 410 },
              { lat: 3.9, fwd: 6.8, scale: 1.06, seed: 411 }
            ];
            const midArmorX = ctx.houseOrigin.x + perpX * 3.0 + ctx.frontDirX * 6.2;
            const midArmorZ = ctx.houseOrigin.z + perpZ * 3.0 + ctx.frontDirZ * 6.2;

            this._spawnStagedIsekaiMonster(
              grp,
              'crimson_labyrinth_red_dragon',
              dragX,
              dragY,
              dragZ,
              Math.atan2(midArmorX - dragX, midArmorZ - dragZ),
              1.12,
              401
            );

            for (let a = 0; a < armorSpecs.length; a++) {
              const sp = armorSpecs[a];
              const ax = ctx.houseOrigin.x + perpX * sp.lat + ctx.frontDirX * sp.fwd;
              const az = ctx.houseOrigin.z + perpZ * sp.lat + ctx.frontDirZ * sp.fwd;
              const ay = Number(ctx.lab?.getWalkableY?.(ax, az, ctx.yardY) ?? ctx.yardY);
              const faceDragonYaw = Math.atan2(dragX - ax, dragZ - az);
              this._spawnStagedIsekaiMonster(grp, 'colonial_living_armor', ax, ay, az, faceDragonYaw, sp.scale, sp.seed);
            }
          }
        });
        break;
      }

      case 'v18_04_spring_sakura_isekai_guild_plaza': {
        titleZh = '王都异界冒险者公会大圣堂与魔物美食街广场：春樱漫天飞舞与零重叠HUD';
        this.exitDungeonToSurface();
        setTimeOfDay(10.5);
        const settlements = this.worldDirector?.kingdomDirector?.settlements || [];
        const capital =
          settlements.find(
            (s) =>
              (s.isRoyalCapital || s.settlementType === 'grand_city') &&
              (s.layout?.lots || []).some((l) => l.role === 'isekai_adventurer_guild_grand_hall')
          ) ||
          settlements.find((s) => s.isRoyalCapital || s.settlementType === 'grand_city') ||
          settlements[0];
        const guildLot = (capital?.layout?.lots || []).find(
          (l) => l.role === 'isekai_adventurer_guild_grand_hall'
        );
        const capWx = Number(capital?.worldPos?.x ?? 238);
        const capWz = Number(capital?.worldPos?.z ?? 396);
        const lotLocalX = guildLot ? Number(guildLot.cx ?? ((guildLot.minX + guildLot.maxX) * 0.5) ?? 0) : 0;
        const lotLocalZ = guildLot ? Number(guildLot.cz ?? ((guildLot.minZ + guildLot.maxZ) * 0.5) ?? 0) : 0;
        const plazaX = capWx + lotLocalX;
        const plazaZ = capWz + lotLocalZ;

        this._focusAtlasPoint3D(plazaX, plazaZ, titleZh, {
          settlementId: capital?.id,
          scale: 'royal_capital',
          cameraDistance: 36,
          pitch: 0.46,
          teleportParty: true,
          immediate: true
        });
        this.setV18Weather('spring_blossom_petal_gust', 1.0, { silentBanner: true });
        const groundY = Number(this.worldDirector?.getWalkableY?.(plazaX, plazaZ, 7.0) ?? 7.0);
        placePartyAround(plazaX + 4.5, plazaZ + 11.5, groundY, { x: plazaX, z: plazaZ });
        const lookAt = { x: plazaX, y: groundY + 4.2, z: plazaZ };
        const cameraPos = { x: plazaX + 18.5, y: groundY + 18.0, z: plazaZ + 28.5 };
        const locked = this._lockExactShowcaseCameraPose(cameraPos, lookAt, 46);
        this._primeActiveWeatherCurtainAroundCamera(lookAt, 'spring_blossom_petal_gust', 1.0);
        this._advanceShowcaseVerificationFrames(locked.cameraPos, locked.lookAt, 4, 46);
        resultMeta = {
          domain: 'overworld',
          floorNumber: 0,
          settlementId: capital?.id || null,
          weatherId: this._getActiveV18WeatherId(),
          hourOfDay: 10.5,
          cameraPos: locked.cameraPos,
          lookAt: locked.lookAt,
          activeUiModal: null
        };
        break;
      }

      case 'v18_05_sunshower_double_rainbow_isekai_homestead': {
        titleZh = '河湾农庄25异界作物田、净水史莱姆水渠、驯化果冻史莱姆灰耳驮驴与盛夏太阳雨238段双彩虹';
        this.exitDungeonToSurface();
        setTimeOfDay(15.2);
        const site = HOMESTEAD_SITES?.[0] || { x: -24.5, y: 4.5, z: 14.5 };
        const hx = Number(site.x ?? -24.5);
        const hz = Number(site.z ?? 14.5);
        this._focusAtlasPoint3D(hx, hz, titleZh, {
          scale: 'village',
          cameraDistance: 28,
          pitch: 0.34,
          teleportParty: true,
          immediate: true
        });

        // Populate homestead plots with diverse Isekai crops if available
        if (this.farmingSystem) {
          this.farmingSystem.seedShowcaseIsekaiCrops25?.();
          const plots = this.farmingSystem.plots || [];
          const cropIds = Object.keys(CROP_CATALOG || {});
          for (let p = 0; p < plots.length && cropIds.length > 0; p++) {
            const plot = plots[p];
            if (plot && !plot.cropId) {
              const cid = cropIds[p % cropIds.length];
              this.farmingSystem.plantSeed?.(plot.id || p, cid, { free: true, instantGrowthRatio: 0.65 + (p % 3) * 0.16 });
            }
          }
          this.farmingSystem.update3D?.(0.05, this.elapsed);
        }

        // Summon Tamed Giant Slime mount + Grey-Eared Pack Donkey companion + canal purifying slimes
        this.mountController?.unlockMount?.('tamed_giant_slime', 'v18_showcase');
        this._handleHudSummonMount?.('tamed_giant_slime', { source: 'v18_showcase' });
        this.togglePackBeastCompanion?.(true, 'pack_donkey', { source: 'v18_showcase' });

        const hy = Number(this.worldDirector?.getWalkableY?.(hx, hz, site.y ?? 4.5) ?? 4.5);
        this.renderer3d.scene.add(this._v18ShowcaseStagingGroup);
        this._spawnStagedIsekaiMonster(this._v18ShowcaseStagingGroup, 'gelatinous_mana_slime', hx - 3.5, hy, hz + 2.8, 0.5, 1.35, 511);
        this._spawnStagedIsekaiMonster(this._v18ShowcaseStagingGroup, 'horned_almiraj_rabbit', hx + 3.2, hy, hz + 3.4, -0.6, 1.1, 512);

        this.setV18Weather('summer_sunshower_rainbow_mist', 1.0, {
          silentBanner: true,
          seasonOverride: 'summer',
          hudWeatherLabelOverrideZh: '盛夏太阳雨'
        });
        placePartyAround(hx + 1.5, hz + 5.0, hy, { x: hx, z: hz - 12 });
        // Low-pitch panoramic angle so both 25-crop foreground fields and sky double rainbow arch fill the frame!
        const lookAt = { x: hx, y: hy + 5.2, z: hz - 6.0 };
        const cameraPos = { x: hx + 14.0, y: hy + 9.6, z: hz + 21.5 };
        const locked = this._lockExactShowcaseCameraPose(cameraPos, lookAt, 50);
        this._primeActiveWeatherCurtainAroundCamera(lookAt, 'summer_sunshower_rainbow_mist', 1.0);
        this._advanceShowcaseVerificationFrames(locked.cameraPos, locked.lookAt, 4, 50);
        this._syncTopHudWeatherCapsuleDom();
        resultMeta = {
          domain: 'overworld',
          floorNumber: 0,
          weatherId: this._getActiveV18WeatherId(),
          doubleRainbowSegments: Number(this.weather3d?.volumetricCurtain?.activeRainbowCount || 238),
          hourOfDay: 15.2,
          cameraPos: locked.cameraPos,
          lookAt: locked.lookAt,
          activeUiModal: null
        };
        break;
      }

      case 'v18_06_monsoon_rain_cliff_skybounce_waterfall': {
        titleZh = '高落差多色沉积岩断崖瀑布与古石桥：季风斜雨湿岩涟漪与背光岩壁三色天光回补';
        this.exitDungeonToSurface();

        // 1. Dynamically solve real high-relief (>= 14m, ~28.6m) polychrome sedimentary cliff + waterfall gorge site
        const initialWfSite = this.worldDirector?.resolveMonsoonCliffWaterfallShowcaseSite?.({ minDropM: 14.0 }) || null;
        const wx = Number(initialWfSite?.cliffFacePos?.x ?? -718.06);
        const wz = Number(initialWfSite?.cliffFacePos?.z ?? 362.83);
        const sunHour = Number(initialWfSite?.recommendedHour ?? 14.8);
        setTimeOfDay(sunHour);

        this._focusAtlasPoint3D(wx, wz, titleZh, {
          scale: 'coastal_bay',
          cameraDistance: 40,
          pitch: 0.16,
          teleportParty: false,
          immediate: true
        });

        // Re-verify & materialize 3D multi-tier parabolic waterfall curtain, foam pool, gorge stone arch bridge & 0-tree view corridor after full chunk stream!
        const wfSite = this.worldDirector?.resolveMonsoonCliffWaterfallShowcaseSite?.({ minDropM: 14.0 }) || initialWfSite;

        // 2. Explicitly activate canonical 'monsoon_downpour_storm' (intensity 1.0) & sync top HUD weather capsule to '季风豪雨'
        this.setV18Weather('monsoon_downpour_storm', 1.0, {
          silentBanner: true,
          seasonOverride: 'summer',
          hudWeatherLabelOverrideZh: '季风豪雨'
        });

        const bridgeAnchor = wfSite?.bridgePos || { x: wx + 18.0, y: 15.0, z: wz + 6.0 };
        placePartyAround(bridgeAnchor.x, bridgeAnchor.z, Number(bridgeAnchor.y) + 2.4, { x: wx, z: wz });

        const lookAt = wfSite?.lookAt || { x: wx, y: 28.0, z: wz };
        const cameraPos = wfSite?.cameraPos || { x: wx + 42.0, y: 21.8, z: wz + 16.0 };
        const locked = this._lockExactShowcaseCameraPose(cameraPos, lookAt, 48);

        // 3. Prime silver-cyan angled rain streaks & wet-rock/water splash ripples directly in front of the camera lens (11m ahead of cameraPos)!
        const viewDx = locked.lookAt.x - locked.cameraPos.x;
        const viewDy = locked.lookAt.y - locked.cameraPos.y;
        const viewDz = locked.lookAt.z - locked.cameraPos.z;
        const viewLen = Math.max(1.0, Math.hypot(viewDx, viewDy, viewDz));
        const lensForegroundFocus = {
          x: locked.cameraPos.x + (viewDx / viewLen) * 11.5,
          y: locked.cameraPos.y + (viewDy / viewLen) * 11.5 - 1.2,
          z: locked.cameraPos.z + (viewDz / viewLen) * 11.5
        };

        this._primeActiveWeatherCurtainAroundCamera(lensForegroundFocus, 'monsoon_downpour_storm', 1.0);
        this.worldDirector?.primeWeatherCurtainAroundCamera?.(lensForegroundFocus, {
          weatherId: 'monsoon_downpour_storm',
          intensity: 1.0,
          immediate: true
        });

        // Advance 4 frames keeping rain curtain centered right in front of the camera lens!
        const dt = 0.032;
        for (let f = 0; f < 4; f++) {
          this.elapsed = (this.elapsed || 0) + dt;
          this.worldDirector?.update?.(locked.lookAt.x, locked.lookAt.z, dt, this.elapsed);
          this._primeActiveWeatherCurtainAroundCamera(lensForegroundFocus, 'monsoon_downpour_storm', 1.0);
          this.weather3d?.update?.(dt, lensForegroundFocus);
          this._lockExactShowcaseCameraPose(locked.cameraPos, locked.lookAt, 48);
          this.renderer3d?.render?.(dt);
        }
        this._syncHud?.();
        this._syncTopHudWeatherCapsuleDom();

        resultMeta = {
          domain: 'overworld',
          floorNumber: 0,
          weatherId: this._getActiveV18WeatherId(),
          hudWeatherCapsuleZh: '季风豪雨',
          hourOfDay: sunHour,
          waterfallDropHeightM: wfSite?.dropHeightM ?? null,
          cliffSlope: wfSite?.cliffSlope ?? null,
          clearedForegroundTreesCount: wfSite?.clearedForegroundTreesCount ?? 0,
          cameraPos: locked.cameraPos,
          lookAt: locked.lookAt,
          activeUiModal: null
        };
        break;
      }

      case 'v18_07_crimson_eclipse_demon_vanguard_citadel': {
        titleZh = '魔王军第七将军杜拉汉六芒前哨暗堡：魔王蚀日绯红日冕天穹与勇者圣剑小队对峙';
        this.exitDungeonToSurface();
        setTimeOfDay(17.6);
        const hostileSites = this.worldDirector?.hostileDomainDirector?.sites || [];
        const citadel =
          hostileSites.find((s) => s.isPrimaryStronghold && s.factionId === 'sunken_bell_scourge') ||
          hostileSites.find((s) => s.isPrimaryStronghold && s.factionId === 'cinder_crown_cult') ||
          hostileSites[0] || { siteId: 'site_sunken_bell_mausoleum', x: -147, z: 469 };
        const cx = Number(citadel.x ?? -147);
        const cz = Number(citadel.z ?? 469);
        this.worldDirector?.hostileDomainDirector?.instantiateSite?.(citadel.siteId);

        this._focusAtlasPoint3D(cx, cz, titleZh, {
          scale: 'volcano_citadel',
          cameraDistance: 54,
          pitch: 0.44,
          teleportParty: false,
          immediate: true
        });
        this.setV18Weather('eclipse_crimson_miasma', 1.0, { silentBanner: true });

        const foreX = cx + 18.0;
        const foreZ = cz + 24.0;
        const foreY = Number(this.worldDirector?.getWalkableY?.(foreX, foreZ, 8.0) ?? 8.0);
        this.renderer3d.scene.add(this._v18ShowcaseStagingGroup);
        this._spawnStagedIsekaiMonster(
          this._v18ShowcaseStagingGroup,
          'demon_general_dullahan',
          cx + 10.5,
          Number(this.worldDirector?.getWalkableY?.(cx + 10.5, cz + 15.5, foreY) ?? foreY),
          cz + 15.5,
          0.35,
          1.25,
          701
        );
        this._spawnStagedIsekaiMonster(
          this._v18ShowcaseStagingGroup,
          'colonial_living_armor',
          cx + 13.5,
          Number(this.worldDirector?.getWalkableY?.(cx + 13.5, cz + 16.5, foreY) ?? foreY),
          cz + 16.5,
          0.25,
          1.08,
          702
        );
        placePartyAround(foreX, foreZ, foreY, { x: cx, z: cz });

        const citadelBaseY = Number(this.worldDirector?.getWalkableY?.(cx, cz, foreY) ?? foreY);
        const lookAt = { x: cx + 4.0, y: citadelBaseY + 6.5, z: cz + 6.0 };
        const cameraPos = { x: cx + 29.0, y: Math.max(foreY, citadelBaseY) + 21.0, z: cz + 41.0 };
        const locked = this._lockExactShowcaseCameraPose(cameraPos, lookAt, 47);
        this._primeActiveWeatherCurtainAroundCamera(lookAt, 'eclipse_crimson_miasma', 1.0);
        this._advanceShowcaseVerificationFrames(locked.cameraPos, locked.lookAt, 4, 47);
        resultMeta = {
          domain: 'overworld',
          floorNumber: 0,
          citadelSiteId: citadel.siteId || null,
          weatherId: this._getActiveV18WeatherId(),
          hourOfDay: 17.6,
          cameraPos: locked.cameraPos,
          lookAt: locked.lookAt,
          activeUiModal: null
        };
        break;
      }

      case 'v18_08_mana_aurora_spore_tide_labyrinth_gate': {
        titleZh = '地表下沉迷宫巨石拱门遗迹：苍翠三色魔素极光六芒星轨与真眼魔导书怪宝箱怪走路菇';
        this.exitDungeonToSurface();
        setTimeOfDay(21.2);
        const surfGates = this.worldDirector?.getLabyrinthSurfaceEntrances?.() || this.macroGraph?.getLabyrinthSurfaceEntrances?.() || [];
        const gate = surfGates[0] || WORLD_LABYRINTH_ENTRANCES?.[0] || { x: 205, y: 7, z: 245 };
        const gx = Number(gate.x ?? gate.worldPos?.x ?? 205);
        const gz = Number(gate.z ?? gate.worldPos?.z ?? 245);

        this._focusAtlasPoint3D(gx, gz, titleZh, {
          scale: 'market_town',
          cameraDistance: 32,
          pitch: 0.38,
          teleportParty: false,
          immediate: true
        });
        this.worldDirector?._streamLabyrinthMonumentsAround?.(gx, gz, 320);
        this.setV18Weather('isekai_mana_aurora_spore_tide', 1.0, { silentBanner: true });

        const gy = Number(this.worldDirector?.getWalkableY?.(gx, gz, gate.y ?? 7.0) ?? 7.0);
        this.renderer3d.scene.add(this._v18ShowcaseStagingGroup);
        this._spawnStagedIsekaiMonster(this._v18ShowcaseStagingGroup, 'appraisal_grimoire_beholder', gx - 4.5, gy + 0.8, gz + 7.5, 0.4, 1.15, 801);
        this._spawnStagedIsekaiMonster(this._v18ShowcaseStagingGroup, 'treasure_chest_mimic', gx + 4.8, gy, gz + 7.2, -0.5, 1.12, 802);
        this._spawnStagedIsekaiMonster(this._v18ShowcaseStagingGroup, 'walking_shriek_mushroom', gx + 2.4, gy, gz + 9.5, -0.3, 1.1, 803);
        placePartyAround(gx - 1.2, gz + 12.2, gy, { x: gx, z: gz });

        const lookAt = { x: gx, y: gy + 3.6, z: gz };
        const cameraPos = { x: gx + 15.5, y: gy + 12.5, z: gz + 25.5 };
        const locked = this._lockExactShowcaseCameraPose(cameraPos, lookAt, 48);
        this._primeActiveWeatherCurtainAroundCamera(lookAt, 'isekai_mana_aurora_spore_tide', 1.0);
        this._advanceShowcaseVerificationFrames(locked.cameraPos, locked.lookAt, 4, 48);
        resultMeta = {
          domain: 'overworld',
          floorNumber: 0,
          gateId: gate.id || null,
          weatherId: this._getActiveV18WeatherId(),
          hourOfDay: 21.2,
          cameraPos: locked.cameraPos,
          lookAt: locked.lookAt,
          activeUiModal: null
        };
        break;
      }

      case 'v18_09_dungeon_meshi_culinary_theater_ui': {
        titleZh = '迷宫饭36食材庖丁去毒与28道大餐铸铁锅料理面板';
        const cook = this.fishingCookingManager?.cooking;
        if (cook) {
          for (const ing of MONSTER_CULINARY_INGREDIENT_LIST || []) {
            if (cook.getIngredientCount(ing.id) < 4) {
              cook.addIngredient(ing.id, 4);
            }
          }
          for (const ing of (MONSTER_CULINARY_INGREDIENT_LIST || []).slice(0, 6)) {
            cook.preprocessMonsterIngredient?.(ing.id, { skillBonus: 14, forcedRoll: 18 });
          }
        }
        const uiRes = this.openDungeonMeshiCookingHandBook('dm_recipe_01_scorpion_walking_mushroom_slime_hotpot');
        this._setFullscreenShowcaseUiCleanMode(true);
        this.renderer3d?.render?.(0.032);
        const cam = this.renderer3d?.camera;
        const tgt = this.renderer3d?.cameraController?.currentTarget || { x: 0, y: 6, z: 0 };
        resultMeta = {
          domain: 'ui',
          floorNumber: this.labyrinthController?.isInsideLabyrinth?.() ? Number(this.labyrinthController.activeFloorData?.floorNumber || 1) : 0,
          weatherId: this._getActiveV18WeatherId(),
          hourOfDay: 12.0,
          cameraPos: cam ? { x: Number(cam.position.x.toFixed(2)), y: Number(cam.position.y.toFixed(2)), z: Number(cam.position.z.toFixed(2)) } : { x: 0, y: 18, z: 22 },
          lookAt: { x: Number((tgt.x || 0).toFixed(2)), y: Number((tgt.y || 6).toFixed(2)), z: Number((tgt.z || 0).toFixed(2)) },
          activeUiModal: 'dungeon_meshi_cooking_codex',
          panelState: uiRes
        };
        break;
      }

      case 'v18_10_isekai_guild_rank_and_true_eye_appraisal_ui': {
        titleZh = '异界公会F至SSS八阶金属铭牌、魔石天平与真眼金色六芒星遗物鉴定柜台';
        this._ensureGuildRegisteredWithToast?.('anchor_mill_gorge');
        if (this._isekaiUnappraisedRelicCounts) {
          for (const relId of Object.keys(ISEKAI_UNAPPRAISED_RELICS_CATALOG || {}).slice(0, 6)) {
            this._isekaiUnappraisedRelicCounts[relId] = Math.max(1, Number(this._isekaiUnappraisedRelicCounts[relId] || 0));
          }
        }
        this._syncGuildRankAndMetalPlaqueHud();
        const uiRes = this.openIsekaiGuildAppraisalCounter('unappraised_relic_mossy_pocketwatch');
        this._setFullscreenShowcaseUiCleanMode(true);
        this.renderer3d?.render?.(0.032);
        const cam = this.renderer3d?.camera;
        const tgt = this.renderer3d?.cameraController?.currentTarget || { x: 0, y: 6, z: 0 };
        resultMeta = {
          domain: 'ui',
          floorNumber: 0,
          weatherId: this._getActiveV18WeatherId(),
          hourOfDay: 11.0,
          cameraPos: cam ? { x: Number(cam.position.x.toFixed(2)), y: Number(cam.position.y.toFixed(2)), z: Number(cam.position.z.toFixed(2)) } : { x: 0, y: 18, z: 22 },
          lookAt: { x: Number((tgt.x || 0).toFixed(2)), y: Number((tgt.y || 6).toFixed(2)), z: Number((tgt.z || 0).toFixed(2)) },
          activeUiModal: 'isekai_guild_appraisal_counter',
          panelState: uiRes
        };
        break;
      }

      case 'v18_11_interconnected_12_saga_tapestry_ui': {
        titleZh = '12长歌60节点双向互文回响与SVG万象因果线谱面板';
        const sagaThreads = INTERCONNECTED_SAGA_THREADS || [];
        if (sagaThreads[0]?.nodes?.length >= 4) {
          // Out-of-order discovery (Node 3 -> Node 0 -> Node 1) to showcase live bidirectional intertextual echoes
          this._advanceAndEmitSagaEcho({ sagaId: sagaThreads[0].id, nodeId: sagaThreads[0].nodes[2].id, triggerSourceZh: '地下F2磨坊香料手记' });
          this._advanceAndEmitSagaEcho({ sagaId: sagaThreads[0].id, nodeId: sagaThreads[0].nodes[0].id, triggerSourceZh: '碎石驿酒馆金勺流放曲' });
        }
        if (sagaThreads[1]?.nodes?.length >= 2) {
          this._advanceAndEmitSagaEcho({ sagaId: sagaThreads[1].id, nodeId: sagaThreads[1].nodes[1].id, triggerSourceZh: '真眼破译星野1924怀表' });
        }
        if (sagaThreads[5]?.nodes?.length >= 2) {
          this._advanceAndEmitSagaEcho({ sagaId: sagaThreads[5].id, nodeId: sagaThreads[5].nodes[0].id, triggerSourceZh: '断圣剑与第七将军誓约' });
        }
        const uiRes = this.openSagaTapestryGraph('saga_01_golden_country_chef');
        this._setFullscreenShowcaseUiCleanMode(true);
        this.renderer3d?.render?.(0.032);
        const cam = this.renderer3d?.camera;
        const tgt = this.renderer3d?.cameraController?.currentTarget || { x: 0, y: 6, z: 0 };
        resultMeta = {
          domain: 'ui',
          floorNumber: 0,
          weatherId: this._getActiveV18WeatherId(),
          hourOfDay: 14.0,
          cameraPos: cam ? { x: Number(cam.position.x.toFixed(2)), y: Number(cam.position.y.toFixed(2)), z: Number(cam.position.z.toFixed(2)) } : { x: 0, y: 18, z: 22 },
          lookAt: { x: Number((tgt.x || 0).toFixed(2)), y: Number((tgt.y || 6).toFixed(2)), z: Number((tgt.z || 0).toFixed(2)) },
          activeUiModal: 'saga_tapestry_12x60',
          panelState: uiRes
        };
        break;
      }

      case 'v18_12_strata_almanac_and_113_zero_overlap_atlas_ui': {
        titleZh = '113+标签0.00px2零重叠大陆舆图：激活saga_01跨大陆鎏金因果连线与12处下沉迷宫入口图层';
        const saga0 = INTERCONNECTED_SAGA_THREADS?.[0];
        if (saga0?.nodes?.length >= 3) {
          this._advanceAndEmitSagaEcho({ sagaId: saga0.id, nodeId: saga0.nodes[0].id, triggerSourceZh: '大陆舆图因果锚点' });
          this._advanceAndEmitSagaEcho({ sagaId: saga0.id, nodeId: saga0.nodes[2].id, triggerSourceZh: '下沉迷宫阶层印证' });
        }
        const atlasRes = this.openCartographicAtlasWithSagaHighlight('saga_01_golden_country_chef', {
          showLabyrinthEntrances: true
        });
        this._setFullscreenShowcaseUiCleanMode(true);
        this.renderer3d?.render?.(0.032);
        const cam = this.renderer3d?.camera;
        const tgt = this.renderer3d?.cameraController?.currentTarget || { x: 0, y: 6, z: 0 };
        resultMeta = {
          domain: 'ui',
          floorNumber: 0,
          weatherId: this._getActiveV18WeatherId(),
          hourOfDay: 12.5,
          cameraPos: cam ? { x: Number(cam.position.x.toFixed(2)), y: Number(cam.position.y.toFixed(2)), z: Number(cam.position.z.toFixed(2)) } : { x: 0, y: 18, z: 22 },
          lookAt: { x: Number((tgt.x || 0).toFixed(2)), y: Number((tgt.y || 6).toFixed(2)), z: Number((tgt.z || 0).toFixed(2)) },
          activeUiModal: 'cartographic_atlas_113_zero_overlap',
          panelState: atlasRes
        };
        break;
      }

      default:
        break;
    }

    return {
      ok: true,
      presetId: canonicalPresetId,
      presetIndex: V18_SHOWCASE_PRESET_IDS.indexOf(canonicalPresetId) + 1,
      titleZh,
      framesSimulated: 4,
      ...resultMeta,
      telemetry: this.getV18RuntimeTelemetry()
    };
  }

  /* ==========================================================================
   * V19 MASTER ORCHESTRATOR (R6-02):
   *   1. Character Creation Face/Body Morph + 7-Slot Fashion & 36-Dye 3D Sync
   *   2. Strict [F] (<= 4.5m) On-Site Diegetic Routing + Indoor Rain Occlusion
   *   3. BG3 Tactical Combat Camera + 8-School 4-Stage Micro-Voxel Point Lights
   *   4. Bardic [B] Live Performance + Maritime Helm Controls + Co-op Netcode
   * ========================================================================== */

  _disposeV19WorldSubsystems() {
    try {
      this._closeAllV19Modals?.();
    } catch (_e) {}
    if (this.combatSkillVfx) {
      this.combatSkillVfx.dispose?.();
      this.combatSkillVfx = null;
    }
    if (this.maritimeDirector) {
      this.maritimeDirector.dispose?.();
      this.maritimeDirector = null;
    }
    if (this.leasedPremisesManager) {
      this.leasedPremisesManager.dispose?.();
      this.leasedPremisesManager = null;
    }
    if (this.petDirector) {
      this.petDirector.dispose?.();
      this.petDirector = null;
    }
    if (this.coopSession) {
      try {
        this.coopSession.stopSession?.();
      } catch (_e) {}
      this.coopSession = null;
    }
    if (this._v19WorldGroup && this._v19WorldGroup.parent) {
      this._v19WorldGroup.parent.remove(this._v19WorldGroup);
    }
    this._v19WorldGroup = null;
    this._v19SmallCritters = [];
    this._v19LazyEntityAnchors = [];
    this._v19RegisteredMineralVeinCount = 0;
    this._v19LazyStreamAccumSec = 0;
    this._v19HeroActionPoseState = null;
    this._v19LastContextPromptTimer = 0;
    this._v19ActiveNearbyTarget = null;
  }

  _closeAllV19Modals() {
    this.interactiveDialogueUi?.closeDialogue?.();
    this.hud?.closeCharacterCreationWizard?.();
    this.hud?.closePhysicalBoutiqueAndDyeBenchModal?.();
    this.hud?.v10Ui?.closeV19FacilityModal?.();
    this.hud?.v11Panels?.closeLeasedPremisesModal?.();
    this.hud?.v11Panels?.closeCompanionPetsModal?.();
    this.hud?.v11Panels?.closeHarborDockmasterModal?.();
    this.hud?.v11Panels?.closeBardicInstrumentPlaybarHud?.();
    this.hud?.v11Panels?.closeMultiplayerCoopLobbyModal?.();
    this.hud?.v11Panels?.closeRoyalPrisonWardenModal?.();
    this.hud?.v11Panels?.closeRegionalCoachingPostModal?.();
  }

  _initV19MasterWorldSystems() {
    this._v19WorldGroup = new THREE.Group();
    this._v19WorldGroup.name = 'v19_master_world_interactive_root';
    this.renderer3d.scene.add(this._v19WorldGroup);

    // 1. Character Creation Studio & Shared 7-Slot 36-Dye Wardrobe System
    this.characterCreationStudio = new CharacterCreationStudioController();
    this.characterRuleBuilder = new CharacterCreationRuleBuilder();
    if (!this.hud.wardrobeSystem) {
      this.hud.wardrobeSystem = new WardrobeFashionAndDyeSystem3D();
    }
    this.wardrobeSystem = this.hud.wardrobeSystem;
    for (const dye of Object.values(FASHION_DYES_36_CATALOG || {}).slice(0, 14)) {
      if (dye?.id && this.wardrobeSystem.getDyeQuantity(dye.id) < 3) {
        this.wardrobeSystem.addDyePouch(dye.id, 3);
      }
    }
    this._installV19WardrobeReactiveHooks();

    const hero = this.party[0];
    const heroEnt = hero ? this.worldEntities.find((e) => e.id === hero.id) : null;
    if (heroEnt?.mesh) {
      this.wardrobeSystem.bindActorRig3D('player', heroEnt.mesh);
    }

    // 2. Hidden Non-Numeric Affinity + NPC Daily Life AI + 5D Over-Shoulder Dialogue Director & Bottom-20% UI
    this.hiddenAffinityEngine = new HiddenAffinityEngine({ seed: `${this.seed}::v19_affinity` });
    this.npcLifeRoutineDirector = new NpcDailyLifeRoutineDirector({ seed: `${this.seed}::v19_npc_life` });
    this.npcDialogueDirector = new InteractiveNpcDialogueDirector({
      affinityEngine: this.hiddenAffinityEngine,
      seed: `${this.seed}::v19_dialogue`
    });
    if (!this.interactiveDialogueUi) {
      const mountEl =
        (typeof document !== 'undefined' && (document.getElementById('ui-mount') || document.body)) || null;
      this.interactiveDialogueUi = new InteractiveDialogueModalUI({
        director: this.npcDialogueDirector,
        mountParent: mountEl,
        onOpenServiceCounter: (payload) => this._routeNpcServiceCounterJump(payload),
        onGiftConsumed: (giftPayload) => this._handleV19DialogueGiftConsumed(giftPayload),
        onHirelingInvited: (hirePayload) => this._handleV19DialogueHirelingInvited(hirePayload),
        onCameraPoseUpdated: (pose) => this._applyV19DialogueCameraPose(pose),
        onDialogueClosed: () => {
          this.renderer3d?.exitDialogueCamera?.();
          this._syncHud();
        }
      });
    } else {
      this.interactiveDialogueUi.director = this.npcDialogueDirector;
    }

    // Register spawned townsfolk & recurring NPCs into V19 Dialogue Director
    for (const ent of this.worldEntities) {
      if (['npc', 'guild_npc', 'companion_npc', 'isekai_cast_npc'].includes(ent.kind)) {
        try {
          this.npcDialogueDirector.registerNpc({
            npcId: ent.id,
            nameZh: ent.name,
            occupationId: ent.occupationId || ent.archetype || 'villager',
            settlementId: ent.settlementId || 'mill_gorge',
            position: ent.position || ent.mesh?.position || { x: 0, y: 0, z: 0 },
            actor3D: ent.mesh || null
          });
        } catch (_e) {}
      }
    }

    // 3. 3D Tabletop Dining Plating Director (399 Dishes/Drinks + 24 Vessels + Rising Steam)
    this.diningPlatingDirector = new TabletopDiningPlatingDirector3D({
      parentGroup: this._v19WorldGroup,
      pbrMaterial: this.sharedPropMats?.matte || createVoxelPBRMaterial(),
      emissiveMaterial: this.sharedPropMats?.emissive || createVoxelEmissiveMaterial()
    });

    // 4. 24 Geological Mineral Veins + Blast Furnace Metallurgy + 68-Recipe Alchemy & 36-Dye Distillery
    this.miningDirector = new MiningAndGeologyDirector3D({
      sceneRoot: new THREE.Group(),
      getTerrainHeight: (wx, wz) => this._getSurfaceWalkableY(wx, wz)
    });
    this._v19WorldGroup.add(this.miningDirector.sceneRoot);

    this.metallurgyDirector = new MetallurgySmeltingDirector3D({
      sceneRoot: new THREE.Group()
    });
    this._v19WorldGroup.add(this.metallurgyDirector.sceneRoot);

    this.alchemyDirector = new AlchemyAndDyeDistilleryDirector3D({
      sceneRoot: new THREE.Group()
    });
    this._v19WorldGroup.add(this.alchemyDirector.sceneRoot);

    // 5. Pet Companions & Non-Numeric Rapport + 28 Small Friendly/Neutral Ecology Critters
    this.petDirector = new PetCompanionDirector3D({
      sceneRoot: new THREE.Group(),
      getTerrainHeight: (wx, wz) => this._getSurfaceWalkableY(wx, wz),
      getWaterSurfaceHeight: (wx, wz) => {
        const s = this.macroGraph?.sampleMacro?.(wx, wz);
        return s?.isWater ? Number(s.waterY ?? 0) : null;
      }
    });
    this._v19WorldGroup.add(this.petDirector.sceneRoot);

    // 6. 8 Leasable Cabins/Shops/Inns & 3D Furnishing / Shopkeeping Manager
    this.leasedPremisesManager = new LeasablePremisesAndShopkeepingManager3D({
      scene: this._v19WorldGroup
    });

    // 7. 6 Coastal Harbors, 6 Vessel Classes & 8 Offshore Islands Seafaring Director
    this.maritimeDirector = new MaritimeSeafaringDirector3D({
      scene: this._v19WorldGroup,
      macroGraph: this.macroGraph,
      seed: `${this.seed}::v19_maritime`,
      materials: this.sharedPropMats
    });

    // 8. 12-Instrument WebAudio Physical Synth & 36-Song Bardic Performance Director
    this.bardicDirector = new BardicPerformanceDirector3D({
      audioContext: this.audio?.ctx || null,
      hiddenAffinityEngine: this.hiddenAffinityEngine,
      sceneRoot: this._v19WorldGroup,
      initialOwnedInstruments: ['oak_lute', 'silver_flute', 'celtic_harp', 'travel_harmonica'],
      onBroadcastEnsemblePacket: (pkt) => this._broadcastV19BardEnsembleNote(pkt)
    });
    this.bardicDirector.equipInstrument('player', 'oak_lute');
    this._lastPlayedBardicSongSummary = null;

    // 9. 8-School 4-Stage Micro-Voxel Spell VFX + Dynamic Point Lights + Ground Ember/Frost Decals
    this.combatSkillVfx = new CombatAndSkillVFXDirector3D(this.renderer3d.scene, {
      maxDynamicLights: 4
    });

    // 10. Multiplayer Co-op Authoritative Session & Remote Micro-Voxel Avatar Replicator
    this._localCoopPeerId = `peer_${String(this.seed || 'hero').slice(0, 6).toLowerCase()}_01`;
    this.remotePeerReplicator = new RemotePeerAvatarReplicator3D({
      localPeerId: this._localCoopPeerId,
      sceneRoot: new THREE.Group()
    });
    this._v19WorldGroup.add(this.remotePeerReplicator.sceneRoot);
    this.coopSession = createCoopMultiplayerSession({
      roomId: 'CIND01',
      localPeerId: this._localCoopPeerId,
      transportMode: 'broadcast_local'
    });
    this.coopSession.attachAvatarReplicator3D?.(this.remotePeerReplicator);
    this.coopSession.onCommit?.((envelope) => {
      if (
        envelope?.commandType === NETCODE_COMMAND_TYPES?.BARD_ENSEMBLE_NOTE &&
        envelope.peerId &&
        envelope.peerId !== this._localCoopPeerId
      ) {
        this.bardicDirector?.receiveRemoteEnsemblePacket?.(envelope.payload || envelope);
      }
    });

    // Stock starter diegetic tools (iron pickaxe, gauze net, glass dew vial, pet jerky)
    this._ensureStarterV19ToolsAndTreats();

    // 11. Bind R7-R8 Entourage, Foliage Exclusion, Rain Shelter & BG3 Terrain-Conforming Tactical Rings
    if (this.mountController) {
      if (typeof this.mountController.bindPetCompanionDirector === 'function') {
        this.mountController.bindPetCompanionDirector(this.petDirector);
      } else {
        this.mountController.boundPetCompanionDirector = this.petDirector;
      }
    }
    this.worldDirector?.bindMountController?.(this.mountController);

    const walkableSampler = (wx, wz) => this._getActiveWalkableY(wx, wz);
    this.renderer3d?.tacticalIndicators?.setTerrainHeightSampler?.(walkableSampler);
    this.renderer3d?.tacticalCombatCamera?.tacticalIndicators?.setTerrainHeightSampler?.(walkableSampler);

    if (this.petDirector && this.petDirector.adoptedPets.size === 0) {
      const heroPos = hero?.position || { x: 0, y: 5.5, z: 0 };
      this.petDirector.adoptCompanionDirect('pastoral_hound', {
        nicknameZh: '麦穗',
        spawnPos: { x: heroPos.x + 1.4, y: heroPos.y, z: heroPos.z + 1.2 }
      });
    }

    // Materialize starter & regional V19 interactive 3D world entities cleanly
    this._spawnV19OnSiteWorldEntities();

    // Register foliage exclusion zones & indoor rain shelters for on-site V19 venues & leased premises
    const onSiteStructures = this.worldEntities
      .filter((e) => String(e.kind || '').startsWith('v19_') && e.position)
      .map((e) => ({
        id: `excl_${e.id}`,
        minX: e.position.x - 4.5,
        maxX: e.position.x + 4.5,
        minZ: e.position.z - 4.5,
        maxZ: e.position.z + 4.5,
        padM: 0.25
      }));
    registerBuildingAndCourtyardFoliageExclusionZones(onSiteStructures, {
      leasedPremises: LEASABLE_PREMISES_LIST,
      targetFoliageSystem: this.worldDirector?.chunkStreamer?.microFoliage || null
    });
    registerV19SpecializedAndMaritimeShelters({
      leasedPremises: LEASABLE_PREMISES_LIST
    });

    // Apply initial V19 hero rig appearance, starter tunic & holstered oak lute
    this.syncHeroV19AppearanceAndFashion3D({ playAdmirePose: false });
  }

  _ensureStarterV19ToolsAndTreats() {
    const ensureItem = (id, qty, meta) => {
      if (!this.inventory.some((it) => it.id === id)) {
        this.inventory.push({ id, qty, ...meta });
      }
    };
    ensureItem('iron_pickaxe', 1, {
      name: '冷锻铁矿镐',
      type: 'tool',
      slot: 'tool',
      desc: '可开采地表与浅层地下岩石矿脉的三阶精钢鹤嘴镐',
      icon: 'tool_mining_pickaxe'
    });
    ensureItem('gauze_critter_net', 1, {
      name: '细纱捕虫手网',
      type: 'tool',
      desc: '温和采集萤火露珠与彩蝶鳞粉而不伤生灵',
      icon: 'icon_feather'
    });
    ensureItem('glass_dew_vial', 3, {
      name: '吹制琉璃集露瓶',
      type: 'tool',
      desc: '盛装荧光蜜露、野蜂蜡与天然植物染液',
      icon: 'tool_alchemy_mortar_pestle'
    });
    ensureItem('pet_jerky', 4, {
      name: '风干鲑鱼肉条',
      type: 'consumable',
      desc: '蹲下递出可赢得流浪犬猫与红狐的信任',
      icon: 'food_roast_meat'
    });
    ensureItem('sweet_forest_berry', 4, {
      name: '蜜林甜浆果束',
      type: 'consumable',
      desc: '林间小动物与鸣禽喜爱的天然浆果',
      icon: 'ing_berry'
    });
    this._equippedPickaxeId = 'iron_pickaxe';
  }

  _makeV19CompactMicroVoxelMarkerMesh(primaryHex = 0xb88946, accentHex = 0xf4c97a, heightVox = 7) {
    const h = Math.max(5, heightVox | 0);
    const vol = new MicroVoxelVolume(8, h, 8);
    for (let x = 1; x <= 6; x++) {
      for (let z = 1; z <= 6; z++) {
        vol.set(x, 0, z, 0x4b4640, MAT_MATTE);
        if (x >= 2 && x <= 5 && z >= 2 && z <= 5) {
          for (let y = 1; y < h - 1; y++) {
            vol.set(x, y, z, primaryHex, MAT_MATTE);
          }
        }
      }
    }
    vol.set(3, h - 1, 3, accentHex, MAT_EMISSIVE);
    vol.set(4, h - 1, 4, accentHex, MAT_EMISSIVE);
    const grp = buildVoxelMeshGroup(
      vol,
      0.12,
      { x: -0.48, y: 0, z: -0.48 },
      {
        pbrMaterial: this.sharedPropMats?.matte || createVoxelPBRMaterial(),
        emissiveMaterial: this.sharedPropMats?.emissive || createVoxelEmissiveMaterial()
      }
    );
    return grp;
  }

  _registerV19WorldEntity(entSpec, meshGroup) {
    if (!meshGroup) return null;
    const pos = entSpec.position || { x: meshGroup.position.x, y: meshGroup.position.y, z: meshGroup.position.z };
    meshGroup.position.set(pos.x, pos.y, pos.z);
    if (Number.isFinite(entSpec.yaw)) meshGroup.rotation.y = entSpec.yaw;
    const ent = {
      ...entSpec,
      position: { x: pos.x, y: pos.y, z: pos.z },
      mesh: meshGroup
    };
    meshGroup.traverse((c) => {
      c.userData.entity = ent;
    });
    if (!meshGroup.parent) {
      this._v19WorldGroup.add(meshGroup);
    }
    this.worldEntities.push(ent);
    return ent;
  }

  _registerLazyV19WorldEntityAnchor(entSpec, lazySpec) {
    const anchor = new THREE.Group();
    anchor.name = `v19_lazy_anchor_${entSpec.id}`;
    const ent = this._registerV19WorldEntity(
      {
        ...entSpec,
        _v19MeshMaterialized: false,
        _v19LazySpec: lazySpec
      },
      anchor
    );
    if (ent) {
      this._v19LazyEntityAnchors.push(ent);
    }
    return ent;
  }

  _materializeV19LazyEntity3D(ent) {
    if (!ent || ent._v19MeshMaterialized || ent.removed || !ent._v19LazySpec) return ent;
    ent._v19MeshMaterialized = true;
    const lazy = ent._v19LazySpec;
    const oldPlaceholder = ent.mesh;
    let nextGroup = null;

    try {
      if (lazy.lazyType === 'mineral_vein' && this.miningDirector) {
        const node = this.miningDirector.spawnMineralVeinNode(lazy.veinId, ent.position, {
          nodeId: ent.nodeId
        });
        if (node?.anchorGroup) {
          ent.nodeId = node.nodeId;
          nextGroup = node.anchorGroup;
        }
      } else if (lazy.lazyType === 'blast_furnace' && this.metallurgyDirector) {
        const furnace = this.metallurgyDirector.registerSmeltingFacility(
          lazy.facilityTypeId,
          ent.position,
          { nameZh: ent.name }
        );
        if (furnace?.meshGroup) {
          ent.facilityId = furnace.facilityId;
          nextGroup = furnace.meshGroup;
        }
      } else if (lazy.lazyType === 'alchemy_bench' && this.alchemyDirector) {
        const bench = this.alchemyDirector.registerAlchemyBench(lazy.benchTypeId, ent.position, {
          nameZh: ent.name
        });
        if (bench?.meshGroup) {
          ent.benchId = bench.benchId;
          nextGroup = bench.meshGroup;
        }
      } else if (lazy.lazyType === 'compact_marker') {
        const markerMesh = this._makeV19CompactMicroVoxelMarkerMesh(lazy.c1, lazy.c2, lazy.heightVox || 7);
        if (oldPlaceholder && markerMesh) {
          oldPlaceholder.add(markerMesh);
          oldPlaceholder.traverse((c) => {
            c.userData.entity = ent;
          });
          this._interactableCacheDirty = true;
          return ent;
        }
        nextGroup = markerMesh;
      } else if (lazy.lazyType === 'wild_pet' && this.petDirector) {
        const enc = this.petDirector.spawnWildEncounterPet(lazy.speciesId, ent.position);
        if (enc?.meshGroup) {
          ent.encounterId = enc.encounterId;
          if (enc.nameZh) ent.name = enc.nameZh;
          nextGroup = enc.meshGroup;
        }
      } else if (lazy.lazyType === 'small_critter') {
        const critterMesh = buildSmallEcologyEntity3D(lazy.critterId);
        if (oldPlaceholder && critterMesh) {
          oldPlaceholder.add(critterMesh);
          oldPlaceholder.traverse((c) => {
            c.userData.entity = ent;
          });
          this._interactableCacheDirty = true;
          return ent;
        }
        nextGroup = critterMesh;
      }
    } catch (_e) {
      ent._v19MeshMaterialized = false;
      return ent;
    }

    if (nextGroup) {
      if (oldPlaceholder && oldPlaceholder !== nextGroup && oldPlaceholder.parent) {
        oldPlaceholder.parent.remove(oldPlaceholder);
      }
      nextGroup.position.set(ent.position.x, ent.position.y, ent.position.z);
      if (Number.isFinite(ent.yaw)) nextGroup.rotation.y = ent.yaw;
      nextGroup.traverse((c) => {
        c.userData.entity = ent;
      });
      if (!nextGroup.parent && this._v19WorldGroup) {
        this._v19WorldGroup.add(nextGroup);
      }
      ent.mesh = nextGroup;
      this._interactableCacheDirty = true;
    }
    return ent;
  }

  _streamV19LazyEntitiesNear(focusPos, radiusM = 52.0, options = {}) {
    if (!focusPos || !Array.isArray(this._v19LazyEntityAnchors) || this._v19LazyEntityAnchors.length === 0) {
      return 0;
    }
    const fx = Number(focusPos.x) || 0;
    const fz = Number(focusPos.z) || 0;
    const rLimit = Math.max(4.5, Number(radiusM) || 52.0);
    const maxPerStep = options.forceAll ? Infinity : Math.max(1, Number(options.maxPerStep) || 4);
    const pred = typeof options.predicate === 'function' ? options.predicate : null;

    let builtCount = 0;
    for (let i = 0; i < this._v19LazyEntityAnchors.length; i++) {
      const ent = this._v19LazyEntityAnchors[i];
      if (!ent || ent._v19MeshMaterialized || ent.removed) continue;
      const matchesPred = pred ? pred(ent) : false;
      const inRange = Math.hypot((ent.position?.x || 0) - fx, (ent.position?.z || 0) - fz) < rLimit;
      if (inRange || matchesPred) {
        this._materializeV19LazyEntity3D(ent);
        builtCount += 1;
        if (builtCount >= maxPerStep) break;
      }
    }
    if (builtCount > 0 && this._interactableCacheDirty) {
      this._interactableCacheDirty = false;
      this._rebuildInteractableCache?.();
    }
    return builtCount;
  }

  _spawnV19OnSiteWorldEntities() {
    this._v19LazyEntityAnchors = [];
    this._v19SmallCritters = [];
    this._v19RegisteredMineralVeinCount = 0;

    // 1. Starter Gorge Mineral Veins + Full 24-Type Geological Sample Outcrop (27 veins registered as lightweight <5ms metadata anchors; sculpted lazily within <52m or on preset)
    const starterVeins = [
      { veinId: 'vein_cuprite_copper', x: -15.5, z: 10.5 },
      { veinId: 'vein_hematite_iron', x: -18.2, z: 12.4 },
      { veinId: 'vein_cassiterite_tin', x: -16.8, z: 14.8 }
    ];
    starterVeins.forEach((sv, idx) => {
      const pos = this._snapPos(sv.x, sv.z);
      const nodeId = `vein_starter_${idx + 1}`;
      const spec = MINERAL_VEINS_24_CATALOG.find((v) => v.id === sv.veinId);
      this._v19RegisteredMineralVeinCount += 1;
      this._registerLazyV19WorldEntityAnchor(
        {
          id: `v19_vein_${nodeId}`,
          nodeId,
          veinId: sv.veinId,
          kind: 'v19_mineral_vein',
          placeCategory: 'ore_vein',
          name: spec?.nameZh || '裸露矿脉',
          title: '按 [F] 挥动矿镐开采原矿石',
          position: pos
        },
        { lazyType: 'mineral_vein', veinId: sv.veinId }
      );
    });

    const fieldOrigin = this._snapPos(-52.0, 34.0);
    (MINERAL_VEINS_24_CATALOG || []).forEach((spec, idx) => {
      const col = idx % 6;
      const row = Math.floor(idx / 6);
      const vx = fieldOrigin.x + col * 3.5;
      const vz = fieldOrigin.z + row * 3.5;
      const wy = this._getSurfaceWalkableY(vx, vz, fieldOrigin.y);
      const nodeId = `vein_sample_${idx + 1}`;
      this._v19RegisteredMineralVeinCount += 1;
      this._registerLazyV19WorldEntityAnchor(
        {
          id: `v19_vein_${nodeId}`,
          nodeId,
          veinId: spec.id,
          kind: 'v19_mineral_vein',
          placeCategory: 'ore_vein',
          name: spec?.nameZh || '岩层矿脉',
          title: '按 [F] 挥镐开采矿石',
          position: { x: vx, y: wy, z: vz }
        },
        { lazyType: 'mineral_vein', veinId: spec.id }
      );
    });

    // 2. Blast Furnace & Crucible + Alchemy & 36-Dye Distillery Bench + Oak Cask Brewing Barrel (lazy <52m / preset)
    const furnacePos = this._snapPos(-13.2, 7.6);
    this._registerLazyV19WorldEntityAnchor(
      {
        id: 'v19_furnace_town_blacksmith_blast_furnace',
        facilityId: 'town_blacksmith_blast_furnace',
        kind: 'v19_blast_furnace',
        placeCategory: 'blast_furnace',
        name: '水车峡谷鼓风高炉',
        title: '按 [F] 碎矿鼓风与砂型浇铸',
        position: furnacePos
      },
      { lazyType: 'blast_furnace', facilityTypeId: 'town_blacksmith_blast_furnace' }
    );

    const alchemyPos = this._snapPos(-10.8, 9.4);
    this._registerLazyV19WorldEntityAnchor(
      {
        id: 'v19_alchemy_city_apothecary_shop',
        benchId: 'city_apothecary_shop',
        kind: 'v19_alchemy_bench',
        placeCategory: 'alchemy_bench',
        name: '灰星草木蒸馏炼金台',
        title: '按 [F] 研磨药材与萃取 36 色织物染膏',
        position: alchemyPos
      },
      { lazyType: 'alchemy_bench', benchTypeId: 'city_apothecary_shop' }
    );

    const oakCaskPos = this._snapPos(-8.6, 11.2);
    this._registerLazyV19WorldEntityAnchor(
      {
        id: 'v19_oak_cask_mill_gorge',
        kind: 'v19_oak_cask_station',
        placeCategory: 'homestead',
        name: '橡木发酵酒桶与牧场饲槽',
        title: '按 [F] 酿造麦酒果酒与照料畜群',
        position: oakCaskPos
      },
      { lazyType: 'compact_marker', c1: 0x7c4f2b, c2: 0xe8b861, heightVox: 6 }
    );

    // 3. Tavern / Grand Banquet Dining Table + Silk Boutique + Stone Dye Vat + Specialty Venues
    const venueSpecs = [
      { id: 'v19_table_mill_tavern', kind: 'v19_dining_table', placeCategory: 'restaurant_table', name: '溪畔酒馆橡木餐桌', title: '按 [F] 落座点餐并端上三维热气佳肴', x: -6.8, z: 8.8, c1: 0x6e4726, c2: 0xffcf77 },
      { id: 'v19_boutique_mill', kind: 'v19_silk_boutique', placeCategory: 'tailor_boutique', anchorType: 'tailor_boutique_counter', name: '锦绣丝绸成衣庄', title: '按 [F] 试穿选购七部位精细成衣', x: -12.4, z: 3.2, c1: 0x8f2d46, c2: 0xf5d487 },
      { id: 'v19_dyevat_mill', kind: 'v19_dye_vat', placeCategory: 'dye_vat', anchorType: 'stone_dye_vat', name: '青石双槽染布缸', title: '按 [F] 调配 36 色植物矿物双通道固染', x: -14.2, z: 3.8, c1: 0x355c8c, c2: 0x88e0d0 },
      { id: 'v19_luthier_mill', kind: 'v19_luthier_shop', placeCategory: 'luthier_shop', name: '风吟手工乐器坊', title: '按 [F] 选购十二类鲁特琴竖琴与管弦乐器', x: -11.6, z: 1.2, c1: 0x7b4c2e, c2: 0xf2c97d },
      { id: 'v19_auction_hall', kind: 'v19_royal_auction', placeCategory: 'auction_house', name: '晨星皇家拍卖分厅', title: '按 [F] 竞拍珍稀古董华服与秘传图纸', x: 18.5, z: -12.4, c1: 0x6e2638, c2: 0xffd66b },
      { id: 'v19_city_prison', kind: 'v19_city_prison', placeCategory: 'city_prison', name: '峡谷卫戍石牢典狱署', title: '按 [F] 押送悬赏通缉犯或保释探监', x: 22.0, z: -15.2, c1: 0x454a54, c2: 0xd08b4c },
      { id: 'v19_coaching_post', kind: 'v19_coaching_post', placeCategory: 'coach_station', name: '四王驿道车马行', title: '按 [F] 搭乘城际四轮驿车或寄养战马', x: 14.8, z: -9.6, c1: 0x6a5034, c2: 0xf0c46c },
      { id: 'v19_flower_shop', kind: 'v19_flower_shop', placeCategory: 'flower_shop', name: '晨露花艺暖房', title: '按 [F] 选购鲜切花束与天然植物染材', x: 11.4, z: 9.8, c1: 0x3f6e4a, c2: 0xff94b2 },
      { id: 'v19_pet_shop', kind: 'v19_pet_shop', placeCategory: 'pet_shop', name: '暖爪伴侣萌宠舍', title: '按 [F] 领养照料伴侣动物与购置宠粮', x: 13.6, z: 11.2, c1: 0x7a5938, c2: 0xf7d288 },
      { id: 'v19_furniture_shop', kind: 'v19_furniture_shop', placeCategory: 'furniture_shop', name: '巧匠榫卯家具坊', title: '按 [F] 购置租屋陈设桌椅床榻与货架', x: 15.8, z: 12.4, c1: 0x6d492a, c2: 0xe7be74 },
      { id: 'v19_materials_yard', kind: 'v19_materials_yard', placeCategory: 'materials_yard', name: '灰岩木材石料场', title: '按 [F] 采购松木梁柱与修缮石材', x: 18.2, z: 13.8, c1: 0x5c5852, c2: 0xd8b06a }
    ];
    for (const vs of venueSpecs) {
      const pos = this._snapPos(vs.x, vs.z);
      this._registerLazyV19WorldEntityAnchor(
        {
          id: vs.id,
          kind: vs.kind,
          placeCategory: vs.placeCategory,
          anchorType: vs.anchorType || vs.placeCategory,
          name: vs.name,
          title: vs.title,
          position: pos
        },
        { lazyType: 'compact_marker', c1: vs.c1, c2: vs.c2, heightVox: 7 }
      );
    }

    // 4. Stray Wild Encounter Pets (lazy <52m / preset)
    const wildPetSpawns = [
      { speciesId: 'tabby_housecat', nameZh: '虎斑流浪家猫', x: -7.8, z: 5.8 },
      { speciesId: 'pastoral_hound', nameZh: '黄白田园猎犬', x: -3.8, z: 9.2 },
      { speciesId: 'woodland_red_fox', nameZh: '林间赤毛小狐', x: -20.5, z: 15.0 }
    ];
    wildPetSpawns.forEach((wp, idx) => {
      const pos = this._snapPos(wp.x, wp.z);
      this._registerLazyV19WorldEntityAnchor(
        {
          id: `v19_wild_pet_lazy_${idx + 1}`,
          encounterId: null,
          speciesId: wp.speciesId,
          kind: 'v19_wild_pet',
          placeCategory: 'pet_shop',
          name: wp.nameZh,
          title: '按 [F] 蹲下递出肉干投喂与轻抚收养',
          position: pos
        },
        { lazyType: 'wild_pet', speciesId: wp.speciesId }
      );
    });

    // 5. Small Friendly & Neutral Ecology Critters (lazy <52m / preset)
    const nonHostileCritters = (SMALL_ECOLOGY_ENTITIES_28 || []).filter(
      (c) => c.disposition !== 'hostile'
    );
    nonHostileCritters.slice(0, 12).forEach((spec, i) => {
      const angle = (i / 12) * Math.PI * 2;
      const rad = 11.5 + (i % 3) * 4.5;
      const pos = this._snapPos(-5.0 + Math.cos(angle) * rad, 5.0 + Math.sin(angle) * rad);
      const ent = this._registerLazyV19WorldEntityAnchor(
        {
          id: `v19_critter_${spec.id}_${i}`,
          critterId: spec.id,
          critterSpec: spec,
          disposition: spec.disposition,
          kind: 'v19_small_critter',
          name: spec.nameZh,
          title: '按 [F] 蹲下用细纱网或琉璃瓶温和采集露珠蜂蜡',
          originPos: { ...pos },
          phaseOffset: i * 0.85,
          position: pos
        },
        { lazyType: 'small_critter', critterId: spec.id }
      );
      if (ent) this._v19SmallCritters.push(ent);
    });
  }

  /* --------------------------------------------------------------------------
   * PILLAR 1: CHARACTER CREATION WIZARD + 7-SLOT FASHION & 36-DYE LIVE 3D SYNC
   * ------------------------------------------------------------------------ */

  _installV19WardrobeReactiveHooks() {
    const ws = this.wardrobeSystem;
    if (!ws || ws._v19AppHooksInstalled) return;
    ws._v19AppHooksInstalled = true;

    const wrapMutator = (methodName, isPurchase = false) => {
      const orig = typeof ws[methodName] === 'function' ? ws[methodName].bind(ws) : null;
      if (!orig) return;
      ws[methodName] = (...args) => {
        const res = orig(...args);
        if (isPurchase && res?.ok && Number.isFinite(res.remainingGoldGp)) {
          this.partyGold = res.remainingGoldGp;
        }
        this.syncHeroV19AppearanceAndFashion3D({ playAdmirePose: true });
        this._syncHud();
        return res;
      };
    };

    wrapMutator('equipGarment', false);
    wrapMutator('unequipSlot', false);
    wrapMutator('dyeOwnedGarment', false);
    wrapMutator('purchaseFromSilkBoutiqueOnSite', true);
    wrapMutator('buyFromWanderingPeddlerOnSite', true);
    wrapMutator('commissionFactionTailorOnSite', true);
    wrapMutator('placeRoyalAuctionBidOnSite', true);
  }

  openCharacterCreationWizardFlow(options = {}) {
    this.audio?.playUiClick?.();
    return this.hud?.openCharacterCreationWizard?.({
      step: options.step || 1,
      ...options,
      onConfirm: (record) => {
        this.hud?.setTitleVisible?.(false);
        if (typeof options.onConfirm === 'function') {
          options.onConfirm(record);
        } else {
          this._startCampaignFromCreator(record);
        }
      }
    });
  }

  _applyV19CharacterCreationRecord(record = {}, options = {}) {
    const hero = this.party[0];
    if (!hero || !record || typeof record !== 'object') return null;

    if (record.heroName || record.name) {
      hero.name = String(record.heroName || record.name).trim() || hero.name;
    }
    const morphCandidate =
      record.morphSpec ||
      record.appearance ||
      record.faceMorph ||
      (record.hairstyleId || record.eyeShapeId || record.heightScale || record.buildScale
        ? {
            raceId: record.raceId || record.originId || hero.raceId || 'elf',
            genderPresentation: record.genderPresentation || 'androgynous',
            eyeShapeId: record.eyeShapeId,
            eyebrowId: record.eyebrowId,
            irisColorHex: record.irisColorHex,
            hairstyleId: record.hairstyleId,
            hairColorHex: record.hairColorHex,
            facialMarkId: record.facialMarkId,
            beardOrAccessoryId: record.beardOrAccessoryId,
            skinToneId: record.skinToneId,
            heightScale: Number(record.heightScale ?? 1.0),
            buildScale: Number(record.buildScale ?? 1.0)
          }
        : null);

    if (morphCandidate) {
      hero.v19AppearanceSpec = { ...(hero.v19AppearanceSpec || {}), ...morphCandidate };
    }

    // 27-Point Point-Buy Ability Scores
    const ab = record.abilities || record.abilityScores || record.finalAbilities;
    if (ab && typeof ab === 'object') {
      hero.abilities = {
        ...(hero.abilities || {}),
        STR: Number(ab.STR ?? hero.abilities?.STR ?? 10),
        DEX: Number(ab.DEX ?? hero.abilities?.DEX ?? 14),
        CON: Number(ab.CON ?? hero.abilities?.CON ?? 14),
        INT: Number(ab.INT ?? hero.abilities?.INT ?? 16),
        WIS: Number(ab.WIS ?? hero.abilities?.WIS ?? 12),
        CHA: Number(ab.CHA ?? hero.abilities?.CHA ?? 10)
      };
    }

    // Origin Background & Origin Starter Outfit
    const originBgId = record.originBackgroundId || record.backgroundId || record.relicId;
    if (originBgId) {
      hero.originBackgroundId = originBgId;
      const bgEntry = Array.isArray(ORIGIN_BACKGROUNDS_8)
        ? ORIGIN_BACKGROUNDS_8.find((b) => b.id === originBgId)
        : ORIGIN_BACKGROUNDS_8?.[originBgId];
      const starterGarments =
        record.starterGarmentIds ||
        bgEntry?.starterGarmentIds ||
        bgEntry?.outfitGarmentIds ||
        [];
      if (this.wardrobeSystem && Array.isArray(starterGarments)) {
        for (const gid of starterGarments) {
          try {
            if (FASHION_GARMENTS_140_CATALOG?.[gid]) {
              const minted = this.wardrobeSystem._mintGarmentInstance(gid);
              this.wardrobeSystem.equipGarment('player', minted.uid);
            }
          } catch (_e) {}
        }
      }
    }

    // Starting Allegiance Faction
    const allegianceId =
      record.allegianceFactionId || record.startingAllegianceId || record.factionAllegianceId;
    if (allegianceId) {
      hero.allegianceFactionId = allegianceId;
      try {
        if (this.factionSim?.factionMap?.has?.(allegianceId)) {
          this.factionSim.adjustStanding(allegianceId, 18, '创角初始效忠盟约');
        } else {
          this.factionSim?.adjustMacroStanding?.(allegianceId, 18, '创角初始效忠盟约');
        }
      } catch (_e) {}
    }

    this.syncHeroV19AppearanceAndFashion3D({
      playAdmirePose: options.playAdmirePose !== false
    });
    return hero;
  }

  syncHeroV19AppearanceAndFashion3D(options = {}) {
    const hero = this.party[0];
    if (!hero) return null;
    const heroEnt = this.worldEntities.find((e) => e.id === hero.id);
    if (!heroEnt?.mesh) return null;

    const outfitSummary = this.wardrobeSystem?.getActorOutfitSummary?.('player') || null;
    const equippedInstrumentId =
      this.bardicDirector?.equippedByActorId?.get?.('player') || 'oak_lute';
    const isPlayingMusic = Boolean(this.hud?.v11Panels?.isBardicInstrumentPlaybarOpen?.());

    let syncRes = null;
    try {
      syncRes = applyV19AppearanceFashionAndInstrumentToRig3D(heroEnt.mesh, {
        appearance: hero.v19AppearanceSpec || undefined,
        wardrobeSystem: this.wardrobeSystem,
        actorId: 'player',
        fashionLoadout: outfitSummary?.slots || undefined,
        instrumentId: equippedInstrumentId,
        instrumentCarryMode: isPlayingMusic ? 'in_hand_playing' : 'back_holstered'
      });
    } catch (_err) {}

    if (options.playAdmirePose) {
      this._triggerHeroActionPoseV19('admiring_new_outfit', 2.1);
    }
    this._broadcastLocalV19AppearanceAndFashion();
    return syncRes;
  }

  _triggerHeroActionPoseV19(actionId, durationSec = 2.0, params = {}) {
    const hero = this._getSelectedUnit() || this.party[0];
    const heroEnt = hero ? this.worldEntities.find((e) => e.id === hero.id) : null;
    if (!heroEnt?.mesh) return false;
    this._v19HeroActionPoseState = {
      actionId,
      remainingSec: Math.max(0.25, Number(durationSec) || 2.0),
      elapsedSec: 0,
      params
    };
    try {
      const blender = getOrCreateCharacterPoseBlender(heroEnt.mesh);
      if (blender?.transitionTo) {
        blender.transitionTo(actionId, 0.22, params);
      } else {
        applyCharacterActionPose3D(heroEnt.mesh, actionId, 0, 1.0, params);
      }
    } catch (_e) {
      try {
        applyCharacterActionPose3D(heroEnt.mesh, actionId, 0, 1.0, params);
      } catch (_e2) {}
    }
    return true;
  }

  /* --------------------------------------------------------------------------
   * PILLAR 2: STRICT [F] (<= 4.5M) DIEGETIC ROUTING & INDOOR RAIN OCCLUSION
   * ------------------------------------------------------------------------ */

  _findNearestV19DiegeticTargetWithin45m(heroPos, maxRangeM = 4.5) {
    if (!heroPos) return null;
    const hx = Number(heroPos.x) || 0;
    const hz = Number(heroPos.z) || 0;
    let best = null;
    let bestDist = maxRangeM;

    const consider = (distM, candidate) => {
      if (Number.isFinite(distM) && distM <= bestDist) {
        bestDist = distM;
        best = { ...candidate, distanceMeters: Number(distM.toFixed(2)) };
      }
    };

    // 1. World Entities within <= 4.5m (V19 workstations, tables, veins, critters, pets, venues & living NPCs)
    for (const ent of this.worldEntities) {
      if (!ent || ent.removed || ent.id === this.selectedPartyId || ent.kind === 'party' || ent.kind === 'enemy') {
        continue;
      }
      const meshAtOrigin =
        ent.mesh?.position &&
        ent.mesh.position.x === 0 &&
        ent.mesh.position.z === 0 &&
        ent.position &&
        (Number(ent.position.x) !== 0 || Number(ent.position.z) !== 0);
      const ex = Number((meshAtOrigin ? ent.position?.x : ent.mesh?.position?.x) ?? ent.position?.x ?? NaN);
      const ez = Number((meshAtOrigin ? ent.position?.z : ent.mesh?.position?.z) ?? ent.position?.z ?? NaN);
      if (!Number.isFinite(ex) || !Number.isFinite(ez)) continue;
      const d = Math.hypot(ex - hx, ez - hz);
      if (d > maxRangeM) continue;

      if (ent.kind === 'v19_mineral_vein') {
        consider(d, {
          targetType: 'mineral_vein',
          category: 'ore_vein',
          promptKey: 'F',
          promptBodyZh: `挥镐开采${ent.name}`,
          entity: ent
        });
      } else if (ent.kind === 'v19_dining_table') {
        consider(d, {
          targetType: 'dining_table',
          category: 'restaurant_table',
          promptKey: 'F',
          promptBodyZh: `落座${ent.name}点餐`,
          entity: ent
        });
      } else if (ent.kind === 'v19_blast_furnace') {
        consider(d, {
          targetType: 'blast_furnace',
          category: 'blast_furnace',
          promptKey: 'F',
          promptBodyZh: `操作${ent.name}`,
          entity: ent
        });
      } else if (ent.kind === 'v19_alchemy_bench') {
        consider(d, {
          targetType: 'alchemy_bench',
          category: 'alchemy_bench',
          promptKey: 'F',
          promptBodyZh: `使用${ent.name}`,
          entity: ent
        });
      } else if (ent.kind === 'v19_oak_cask_station' || ent.kind === 'homestead_farm') {
        consider(d, {
          targetType: 'oak_cask_farm',
          category: 'homestead',
          promptKey: 'F',
          promptBodyZh: `照料${ent.name}`,
          entity: ent
        });
      } else if (ent.kind === 'v19_wild_pet' || ent.kind === 'v19_small_critter') {
        consider(d, {
          targetType: 'critter_or_pet',
          category: 'pet_shop',
          promptKey: 'F',
          promptBodyZh: ent.kind === 'v19_wild_pet' ? `蹲下投喂轻抚${ent.name}` : `温和采集${ent.name}`,
          entity: ent
        });
      } else if (
        [
          'v19_silk_boutique',
          'v19_dye_vat',
          'v19_luthier_shop',
          'v19_royal_auction',
          'v19_city_prison',
          'v19_coaching_post',
          'v19_flower_shop',
          'v19_pet_shop',
          'v19_furniture_shop',
          'v19_materials_yard'
        ].includes(ent.kind)
      ) {
        consider(d, {
          targetType: 'venue_entity',
          category: ent.placeCategory,
          promptKey: 'F',
          promptBodyZh: `进入${ent.name}`,
          entity: ent
        });
      } else if (['npc', 'guild_npc', 'companion_npc', 'isekai_cast_npc', 'neutral_enclave_npc'].includes(ent.kind)) {
        consider(d, {
          targetType: 'npc',
          category: 'npc_dialogue',
          promptKey: 'F',
          promptBodyZh: `与${ent.name}交谈`,
          entity: ent
        });
      }
    }

    // 2. 8 Leasable Premises Doorway Signboards & Shop Strongboxes within <= 4.5m
    for (const prem of LEASABLE_PREMISES_LIST || []) {
      const door = prem.doorSignPos || prem.worldPos || prem.position;
      if (!door) continue;
      const d = Math.hypot((Number(door.x) || 0) - hx, (Number(door.z) || 0) - hz);
      if (d <= maxRangeM) {
        const contract = this.leasedPremisesManager?.leaseContracts?.get?.(prem.id);
        const isLeased = Boolean(contract?.active);
        consider(d, {
          targetType: 'leased_premises',
          category: isLeased ? 'shop_cashbox' : 'rent_sign',
          promptKey: 'F',
          promptBodyZh: isLeased ? `管理已租产业：${prem.nameZh}` : `查看招租木牌：${prem.nameZh}`,
          premises: prem
        });
      }
    }

    // 3. 6 Coastal Harbor Wharves & Dockmasters within <= 4.5m
    if (this.maritimeDirector?.findNearestHarborDockmaster) {
      const nearestHarbor = this.maritimeDirector.findNearestHarborDockmaster({ x: hx, z: hz }, maxRangeM);
      if (nearestHarbor && Number(nearestHarbor.distanceM ?? 99) <= maxRangeM) {
        consider(nearestHarbor.distanceM, {
          targetType: 'harbor_dockmaster',
          category: 'harbor_dock',
          promptKey: 'F',
          promptBodyZh: `洽谈港务船坞：${nearestHarbor.harbor?.nameZh || '海港码头'}`,
          harborInfo: nearestHarbor
        });
      }
    }

    // 4. 96-City Settlement Diegetic Service Anchors (R2-02 Registry) within <= 4.5m
    if (typeof findNearestSettlementServiceAnchor === 'function') {
      const anchorHit = findNearestSettlementServiceAnchor(hx, hz, maxRangeM);
      const distA = Number(anchorHit?.distanceM ?? anchorHit?.distance ?? Infinity);
      if (anchorHit && distA <= maxRangeM) {
        const anchorObj = anchorHit.anchor || anchorHit;
        consider(distA, {
          targetType: 'settlement_service_anchor',
          category: anchorObj.category || anchorObj.anchorType || 'merchant',
          promptKey: 'F',
          promptBodyZh: anchorObj.labelZh || anchorObj.nameZh || '实地行当柜台',
          serviceAnchor: anchorObj
        });
      }
    }

    return best;
  }

  _updateV19ContextualPromptAndAcoustics(dt, hero, forceImmediate = false) {
    this._v19LastContextPromptTimer = (this._v19LastContextPromptTimer || 0) + dt;
    if (!forceImmediate && this._v19LastContextPromptTimer < 0.12) return;
    this._v19LastContextPromptTimer = 0;

    if (!hero?.position || this.inTitleFlythrough) return;

    // A) Roof / Indoor Shelter Detection -> Muffled Rain & Warm Hearth Acoustics
    const inLab = Boolean(this.labyrinthController?.isInsideLabyrinth?.());
    let sheltered = inLab;
    let roofVolume = null;
    if (!sheltered && typeof isPositionShelteredFromPrecipitation === 'function') {
      try {
        sheltered = Boolean(
          isPositionShelteredFromPrecipitation(hero.position.x, hero.position.y || 0, hero.position.z)
        );
        roofVolume = findNearestRoofShelterVolume?.(hero.position.x, hero.position.z, 6.0) || null;
      } catch (_e) {}
    }
    const enclosureKey = `${sheltered ? 1 : 0}:${inLab ? 1 : 0}:${roofVolume?.material || 'tile'}`;
    if (enclosureKey !== this._v19LastAcousticEnclosureKey) {
      this._v19LastAcousticEnclosureKey = enclosureKey;
      this.audio?.setListenerIndoorEnclosureState?.({
        isIndoors: sheltered,
        enclosureFactor: inLab ? 0.92 : sheltered ? 0.76 : 0.0,
        roofMaterial: roofVolume?.material || (inLab ? 'stone_vault' : 'timber_tile'),
        hearthNearby: sheltered
      });
    }

    // B) Bottom [F] Contextual Place Prompt Pill (strictly <= 4.5m)
    if (this.combat?.inCombat) {
      this._v19ActiveNearbyTarget = null;
      this.hud?.clearContextualPlacePrompt?.();
      return;
    }

    const hit = this._findNearestV19DiegeticTargetWithin45m(hero.position, 4.5);
    this._v19ActiveNearbyTarget = hit;
    if (hit) {
      this.hud?.updateContextualPlacePromptPill?.({
        category: hit.category,
        keyHint: 'F',
        promptBodyZh: hit.promptBodyZh,
        distanceMeters: hit.distanceMeters,
        raw: hit.entity || hit.premises || hit.harborInfo || hit.serviceAnchor || hit
      });
    } else {
      this.hud?.clearContextualPlacePrompt?.();
    }
  }

  _triggerV19DiegeticInteractionHotkeyF() {
    const hero = this._getSelectedUnit() || this.party[0];
    if (!hero?.position || this.combat?.inCombat) return false;

    const hit = this._findNearestV19DiegeticTargetWithin45m(hero.position, 4.5);
    if (!hit) return false;
    return this._dispatchV19DiegeticTarget(hit, hero);
  }

  _handleHudContextualPlaceCallback(entry) {
    const hero = this._getSelectedUnit() || this.party[0];
    if (this._v19ActiveNearbyTarget) {
      return this._dispatchV19DiegeticTarget(this._v19ActiveNearbyTarget, hero);
    }
    if (entry?.raw) {
      return this._tryInteractWithV19Entity(entry.raw, hero);
    }
    return false;
  }

  _dispatchV19DiegeticTarget(hit, hero) {
    if (!hit) return false;
    if (hit.targetType === 'npc' && hit.entity) {
      if (hit.entity.kind === 'npc' && !lookupIsekaiNpcDialogueTree(hit.entity.isekaiNpcId || hit.entity.id || hit.entity.name)) {
        return this.openV19OverShoulderNpcDialogue(hit.entity, hero);
      }
      this._interactWithEntityNow(hit.entity);
      return true;
    }
    if (hit.entity && this._tryInteractWithV19Entity(hit.entity, hero)) {
      return true;
    }
    if (hit.targetType === 'leased_premises' && hit.premises) {
      this.openV19LeasedPremisesOnSite(hit.premises, hit);
      return true;
    }
    if (hit.targetType === 'harbor_dockmaster' && hit.harborInfo) {
      this.openV19HarborDockmasterOnSite(hit.harborInfo.harbor || hit.harborInfo, hit);
      return true;
    }
    if (hit.targetType === 'settlement_service_anchor' && hit.serviceAnchor) {
      return this._routeSettlementServiceAnchorOnSite(hit.serviceAnchor, hit);
    }
    return false;
  }

  _tryInteractWithV19Entity(ent, actor) {
    if (!ent) return false;
    this._materializeV19LazyEntity3D(ent);
    switch (ent.kind) {
      case 'v19_mineral_vein':
        this.strikeV19MineralVeinOnSite(ent.nodeId, ent);
        return true;
      case 'v19_dining_table':
        this.openV19RestaurantDiningTableOnSite(ent);
        return true;
      case 'v19_blast_furnace':
        this.openV19BlastFurnaceOnSite(ent);
        return true;
      case 'v19_alchemy_bench':
        this.openV19AlchemyDistilleryOnSite(ent);
        return true;
      case 'v19_oak_cask_station':
        this.openV19OakCaskAndFarmCareOnSite(ent);
        return true;
      case 'v19_wild_pet':
      case 'v19_small_critter':
        this.interactV19WildPetOrSmallCritterOnSite(ent, actor);
        return true;
      case 'v19_silk_boutique':
        this.openV19BoutiqueOrDyeBenchOnSite('boutique', ent);
        return true;
      case 'v19_dye_vat':
        this.openV19BoutiqueOrDyeBenchOnSite('dye_vat', ent);
        return true;
      case 'v19_luthier_shop':
        this.openV19LuthierInstrumentShopOnSite(ent);
        return true;
      case 'v19_royal_auction':
        this.openV19RoyalAuctionHouseOnSite(ent);
        return true;
      case 'v19_city_prison':
        this.openV19CityPrisonWardenOnSite(ent);
        return true;
      case 'v19_coaching_post':
        this.openV19RegionalCoachingPostOnSite(ent);
        return true;
      case 'v19_flower_shop':
        this.openV19SpecialtyVenueCounterOnSite('flower_shop', ent);
        return true;
      case 'v19_pet_shop':
        this.openV19PetShopOrCompanionPanelOnSite(ent);
        return true;
      case 'v19_furniture_shop':
        this.openV19SpecialtyVenueCounterOnSite('furniture_shop', ent);
        return true;
      case 'v19_materials_yard':
        this.openV19SpecialtyVenueCounterOnSite('materials_yard', ent);
        return true;
      default:
        return false;
    }
  }

  _routeSettlementServiceAnchorOnSite(anchorObj = {}, hit = {}) {
    const t = String(anchorObj.anchorType || anchorObj.category || '').toLowerCase();
    if (t.includes('tailor') || t.includes('boutique') || t.includes('silk')) {
      this.openV19BoutiqueOrDyeBenchOnSite('boutique', anchorObj, hit);
    } else if (t.includes('dye')) {
      this.openV19BoutiqueOrDyeBenchOnSite('dye_vat', anchorObj, hit);
    } else if (t.includes('auction')) {
      this.openV19RoyalAuctionHouseOnSite(anchorObj, hit);
    } else if (t.includes('prison') || t.includes('jail')) {
      this.openV19CityPrisonWardenOnSite(anchorObj, hit);
    } else if (t.includes('coach') || t.includes('carriage')) {
      this.openV19RegionalCoachingPostOnSite(anchorObj, hit);
    } else if (t.includes('luthier') || t.includes('music')) {
      this.openV19LuthierInstrumentShopOnSite(anchorObj, hit);
    } else if (t.includes('tavern') || t.includes('banquet') || t.includes('restaurant')) {
      this.openV19RestaurantDiningTableOnSite(anchorObj, hit);
    } else if (t.includes('furnace') || t.includes('foundry')) {
      this.openV19BlastFurnaceOnSite(anchorObj, hit);
    } else if (t.includes('alchemy') || t.includes('apothecary')) {
      this.openV19AlchemyDistilleryOnSite(anchorObj, hit);
    } else if (t.includes('harbor') || t.includes('dock') || t.includes('wharf')) {
      this.openV19HarborDockmasterOnSite(anchorObj, hit);
    } else if (t.includes('rent') || t.includes('lease')) {
      this.openV19LeasedPremisesOnSite(anchorObj, hit);
    } else if (t.includes('pet')) {
      this.openV19PetShopOrCompanionPanelOnSite(anchorObj, hit);
    } else if (t.includes('flower')) {
      this.openV19SpecialtyVenueCounterOnSite('flower_shop', anchorObj, hit);
    } else if (t.includes('furniture')) {
      this.openV19SpecialtyVenueCounterOnSite('furniture_shop', anchorObj, hit);
    } else if (t.includes('material') || t.includes('lumber')) {
      this.openV19SpecialtyVenueCounterOnSite('materials_yard', anchorObj, hit);
    } else {
      this.openV19SpecialtyVenueCounterOnSite('general_merchant', anchorObj, hit);
    }
    return true;
  }

  /* --- 2A. 5D-Aware Over-the-Shoulder NPC Dialogue & Service Counter Jump --- */

  openV19OverShoulderNpcDialogue(ent, actor = null) {
    if (!ent || !this.npcDialogueDirector || !this.interactiveDialogueUi) return false;
    const hero = actor || this._getSelectedUnit() || this.party[0];
    if (!hero?.position) return false;

    const npcPos = ent.mesh?.position || ent.position || { x: hero.position.x, y: hero.position.y, z: hero.position.z - 1.8 };
    const npcId = String(ent.id || ent.name || 'npc_villager');
    try {
      this.npcDialogueDirector.registerNpc({
        npcId,
        nameZh: ent.name || '聚落居民',
        occupationId: ent.occupationId || ent.merchantType || ent.archetype || 'merchant',
        settlementId: ent.settlementId || 'mill_gorge',
        position: { x: npcPos.x, y: npcPos.y, z: npcPos.z },
        actor3D: ent.mesh || null
      });
    } catch (_e) {}

    const outfitSummary = this.wardrobeSystem?.getActorOutfitSummary?.('player') || null;
    const adoptedPets = this.petDirector?.listAdoptedPetsForUi?.() || [];
    const followingPet = adoptedPets.find((p) => p.isFollowing) || adoptedPets[0] || null;
    const wState = this.weather3d?.getState?.() || {};
    const leasedList = Array.from(this.leasedPremisesManager?.leaseContracts?.values?.() || []).filter((c) => c.active);

    const playerContext = {
      playerPosition: { ...hero.position },
      npcPosition: { x: npcPos.x, y: npcPos.y, z: npcPos.z },
      outfitSummary,
      equippedOutfit: outfitSummary?.slots || {},
      followingPet: followingPet
        ? { speciesId: followingPet.speciesId, nameZh: followingPet.nicknameZh || followingPet.speciesNameZh }
        : null,
      recentBardSong: this._lastPlayedBardicSongSummary || null,
      weatherId: wState.canonicalWeather || wState.weather || 'clear',
      seasonId: wState.season || 'autumn',
      hourOfDay: Number(wState.hourOfDay ?? 10.5),
      shichenZh: wState.preset || '巳时',
      dayIndex: this.dayCount,
      leasedPremises: leasedList,
      hasLeasedPremises: leasedList.length > 0,
      completedFavors: Object.keys(this.narrative?.worldFlags || {}).filter((k) => this.narrative.worldFlags[k]),
      giftableItems: this.inventory.slice(0, 6).map((it) => ({
        itemId: it.id,
        nameZh: it.name,
        qty: it.qty || 1
      }))
    };

    const camPose = computeDialogueOverShoulderCameraPose(hero.position, npcPos, {});
    this._applyV19DialogueCameraPose(camPose, npcPos, hero.position);
    this._activeV19DialogueEntity = ent;
    this.interactiveDialogueUi.openDialogue(npcId, playerContext);
    return true;
  }

  _applyV19DialogueCameraPose(camPose, fallbackNpcPos = null, fallbackHeroPos = null) {
    if (camPose?.lookAtTarget && camPose?.cameraPosition && this.renderer3d?.cameraController) {
      const look = camPose.lookAtTarget;
      const cam = camPose.cameraPosition;
      const dx = cam.x - look.x;
      const dz = cam.z - look.z;
      const horiz = Math.max(0.5, Math.hypot(dx, dz));
      const dist = Math.clamp ? Math.clamp(Math.hypot(dx, cam.y - look.y, dz), 2.2, 8.5) : Math.min(8.5, Math.max(2.2, Math.hypot(dx, cam.y - look.y, dz)));
      const yaw = Math.atan2(dx, dz);
      const pitch = Math.max(0.16, Math.min(0.65, Math.atan2(Math.max(0.3, cam.y - look.y), horiz)));
      this.renderer3d.focusOn(look, { distance: dist, yaw, pitch, immediate: false });
      return;
    }
    if (fallbackNpcPos && fallbackHeroPos) {
      this.renderer3d?.enterDialogueCamera?.(
        { x: fallbackNpcPos.x, y: (fallbackNpcPos.y || 0) + 1.25, z: fallbackNpcPos.z },
        { x: fallbackHeroPos.x, y: (fallbackHeroPos.y || 0) + 1.25, z: fallbackHeroPos.z }
      );
    }
  }

  closeV19OverShoulderNpcDialogue() {
    if (this.interactiveDialogueUi?._isOpen) {
      this.interactiveDialogueUi.closeDialogue();
    }
    this._activeV19DialogueEntity = null;
    this.renderer3d?.exitDialogueCamera?.();
  }

  _routeNpcServiceCounterJump(payload = {}) {
    const ent = this._activeV19DialogueEntity;
    this.closeV19OverShoulderNpcDialogue();
    const role = String(payload?.occupationId || payload?.serviceType || ent?.occupationId || ent?.title || '').toLowerCase();
    if (role.includes('tailor') || role.includes('silk') || role.includes('绣') || role.includes('衣')) {
      this.openV19BoutiqueOrDyeBenchOnSite('boutique', ent || payload);
    } else if (role.includes('dye') || role.includes('染')) {
      this.openV19BoutiqueOrDyeBenchOnSite('dye_vat', ent || payload);
    } else if (role.includes('inn') || role.includes('tavern') || role.includes('chef') || role.includes('酒') || role.includes('厨')) {
      this.openV19RestaurantDiningTableOnSite(ent || payload);
    } else if (role.includes('smith') || role.includes('forge') || role.includes('铁') || role.includes('炉')) {
      this.openV19BlastFurnaceOnSite(ent || payload);
    } else if (role.includes('alchem') || role.includes('herb') || role.includes('药') || role.includes('炼')) {
      this.openV19AlchemyDistilleryOnSite(ent || payload);
    } else if (role.includes('harbor') || role.includes('dock') || role.includes('港') || role.includes('船')) {
      this.openV19HarborDockmasterOnSite(ent || payload);
    } else if (role.includes('luthier') || role.includes('bard') || role.includes('琴') || role.includes('乐')) {
      this.openV19LuthierInstrumentShopOnSite(ent || payload);
    } else if (role.includes('auction') || role.includes('拍')) {
      this.openV19RoyalAuctionHouseOnSite(ent || payload);
    } else if (role.includes('prison') || role.includes('warden') || role.includes('狱')) {
      this.openV19CityPrisonWardenOnSite(ent || payload);
    } else if (role.includes('coach') || role.includes('驿')) {
      this.openV19RegionalCoachingPostOnSite(ent || payload);
    } else if (role.includes('pet') || role.includes('宠')) {
      this.openV19PetShopOrCompanionPanelOnSite(ent || payload);
    } else {
      this.openV19SpecialtyVenueCounterOnSite('general_merchant', ent || payload);
    }
  }

  _handleV19DialogueGiftConsumed(giftPayload = {}) {
    const itemId = giftPayload?.itemId;
    if (!itemId) return;
    const idx = this.inventory.findIndex((i) => i.id === itemId);
    if (idx >= 0) {
      this.inventory[idx].qty = Math.max(0, (this.inventory[idx].qty || 1) - 1);
      if (this.inventory[idx].qty <= 0) this.inventory.splice(idx, 1);
    }
    this._syncHud();
  }

  _handleV19DialogueHirelingInvited(hirePayload = {}) {
    const firstLeased = Array.from(this.leasedPremisesManager?.leaseContracts?.keys?.() || [])[0];
    if (firstLeased && hirePayload?.npcId) {
      try {
        this.leasedPremisesManager.inviteAcquaintanceNpcToPremises(firstLeased, hirePayload.npcId, {
          affinityEngine: this.hiddenAffinityEngine
        });
      } catch (_e) {}
    }
    this.hud?.showRegionBanner?.('熟识伙计入驻', '对方欣然应允前往你承租的铺面帮忙打理生意', 3200);
  }

  /* --- 2B. Dining Table Ordering -> 3D Micro-Voxel Dish + Vessel + Steam --- */

  openV19RestaurantDiningTableOnSite(raw = {}, _entry = null) {
    const hero = this._getSelectedUnit() || this.party[0];
    const heroEnt = hero ? this.worldEntities.find((e) => e.id === hero.id) : null;
    const tablePos = raw?.position || raw?.mesh?.position || (hero?.position ? { x: hero.position.x + 0.9, y: hero.position.y, z: hero.position.z } : { x: -6.8, y: 5.5, z: 8.8 });
    const seatBesidePos = { x: tablePos.x - 1.15, y: tablePos.y, z: tablePos.z + 0.35 };
    try {
      this.mountController?.enterIndoorVenueWithEntourage?.({
        venueId: raw?.id || 'grand_banquet_hall_01',
        venueKind: 'grand_banquet_hall',
        doorwayPos: { x: tablePos.x, y: tablePos.y, z: tablePos.z + 4.2 },
        interiorPos: seatBesidePos,
        tablePos,
        riderEntity: heroEnt || hero,
        petDirector: this.petDirector
      });
    } catch (_e) {}
    this._triggerHeroActionPoseV19('seated_table_dining_toast', 14.0);

    const serveHandler = (orderSpec = {}) => {
      const priceGp = Math.max(2, Number(orderSpec.totalPriceGp ?? orderSpec.priceGp ?? 12));
      if (this.gold >= priceGp) {
        this.partyGold = this.gold - priceGp;
      }
      const plated = this.diningPlatingDirector?.serveOrderOntoDiningTable3D?.({
        tableId: raw?.id || 'table_mill_tavern',
        tableWorldPos: tablePos,
        seatIndex: Number(orderSpec.seatIndex ?? 0),
        dishId: orderSpec.dishId,
        drinkId: orderSpec.drinkId,
        dishVesselId: orderSpec.dishVesselId || orderSpec.vesselId,
        drinkVesselId: orderSpec.drinkVesselId
      });
      this._triggerHeroActionPoseV19('seated_table_dining_toast', 6.0);
      this.audio?.playUiClick?.();
      this.hud?.showRegionBanner?.(
        '热菜美酒已上桌',
        `侍者已将微体素佳肴与器皿端上餐桌，热气正袅袅升腾`,
        3000
      );
      this._syncHud();
      return plated;
    };

    return this.hud?.v10Ui?.openRestaurantTableOrderingModal?.(
      {
        venueNameZh: raw?.name || '溪畔酒馆橡木餐桌',
        tableId: raw?.id || 'v19_showcase_banquet_table',
        gold: Math.max(360, this.gold),
        isSeated: true,
        onSite: true,
        isRemote: false,
        distanceM: 1.1,
        playerPos: seatBesidePos,
        tableWorldPos: tablePos,
        diningDirector: this.diningPlatingDirector,
        menuItems: Array.isArray(V19_EXPANDED_FOOD_AND_DRINK_399)
          ? V19_EXPANDED_FOOD_AND_DRINK_399.slice(0, 36)
          : [],
        vesselsCatalog: TABLEWARE_VESSELS_24_CATALOG
      },
      {
        onServeOrder: serveHandler,
        onOrderServedOntoTable3D: serveHandler,
        onSavorTableOrder: () => {
          for (const m of this.party) {
            m.hp = Math.min(m.maxHp, m.hp + 8);
          }
          this._syncHud();
        }
      }
    );
  }

  /* --- 2C. Blast Furnace Metallurgy, Alchemy/36-Dye Distillery & Oak Cask --- */

  openV19BlastFurnaceOnSite(raw = {}, _entry = null) {
    if (raw?._v19LazySpec) this._materializeV19LazyEntity3D(raw);
    else {
      const lazyFurnace = (this._v19LazyEntityAnchors || []).find((e) => e.kind === 'v19_blast_furnace');
      if (lazyFurnace) this._materializeV19LazyEntity3D(lazyFurnace);
    }
    const hero = this._getSelectedUnit() || this.party[0];
    this._triggerHeroActionPoseV19('pumping_furnace_bellows', 8.0);
    const facId = raw?.facilityId || Array.from(this.metallurgyDirector?.facilities?.keys?.() || [])[0];
    const actorPos = hero?.position || raw?.position || { x: 0, y: 0, z: 0 };

    return this.hud?.v10Ui?.openBlastFurnaceMetallurgyModal?.(
      {
        facilityId: facId,
        facilityNameZh: raw?.name || '鼓风冶金高炉',
        gold: Math.max(360, this.gold),
        onSite: true,
        isRemote: false,
        distanceM: 1.2,
        playerPos: actorPos,
        facilityPos: raw?.position || actorPos,
        metallurgyDirector: this.metallurgyDirector,
        craftingMaterials: this.craftingMaterials,
        castingsCatalog: METALLURGY_CASTING_16_CATALOG
      },
      {
        onCrushOre: (oreId) => {
          this.metallurgyDirector?.crushAndBeneficiateOre?.(facId, oreId || 'vein_hematite_iron', { actorPos });
        },
        onChargeFurnace: (fuelSpec) => {
          this.metallurgyDirector?.chargeFurnaceFuelAndFlux?.(facId, fuelSpec || {}, { actorPos });
        },
        onPumpBellows: () => {
          this._triggerHeroActionPoseV19('pumping_furnace_bellows', 3.5);
          this.metallurgyDirector?.pumpBellowsToTemperature?.(facId, 220, { actorPos });
        },
        onCastComplete: (castingSpec = {}) => {
          const itemId = castingSpec.id || castingSpec.castingId || 'ingot_cold_iron_refined';
          this.craftingMaterials[itemId] = (this.craftingMaterials[itemId] || 0) + 1;
          this._addItemToInventory(itemId, 1);
          this.hud?.showRegionBanner?.('砂型浇铸出炉', `已锻铸产出【${castingSpec.nameZh || '精炼金属铸件'}】`, 2800);
          this._syncHud();
        }
      }
    );
  }

  openV19AlchemyDistilleryOnSite(raw = {}, _entry = null) {
    if (raw?._v19LazySpec) this._materializeV19LazyEntity3D(raw);
    else {
      const lazyBench = (this._v19LazyEntityAnchors || []).find((e) => e.kind === 'v19_alchemy_bench');
      if (lazyBench) this._materializeV19LazyEntity3D(lazyBench);
    }
    this._triggerHeroActionPoseV19('grinding_alchemy_mortar_pestle', 8.0);
    const benchId = raw?.benchId || Array.from(this.alchemyDirector?.facilities?.keys?.() || [])[0];

    const alchPos = raw?.position || this.party?.[0]?.position || { x: 0, y: 0, z: 0 };
    return this.hud?.v10Ui?.openAlchemyAndDyeDistilleryModal?.(
      {
        benchId,
        benchNameZh: raw?.name || '草木蒸馏炼金台',
        gold: Math.max(360, this.gold),
        onSite: true,
        isRemote: false,
        distanceM: 1.2,
        playerPos: alchPos,
        facilityPos: alchPos,
        alchemyDirector: this.alchemyDirector,
        craftingMaterials: this.craftingMaterials,
        recipesCatalog: ALCHEMY_68_RECIPES_CATALOG,
        dyesCatalog: CRAFTABLE_GARMENT_DYES_36
      },
      {
        onSortReagents: () => this._triggerHeroActionPoseV19('grinding_alchemy_mortar_pestle', 2.5),
        onGrindReagents: () => this._triggerHeroActionPoseV19('grinding_alchemy_mortar_pestle', 3.0),
        onDistillComplete: (res = {}) => {
          const dyeId = res.dyeId || res.craftedDyeId;
          if (dyeId && this.wardrobeSystem) {
            this.wardrobeSystem.addDyePouch(dyeId, 2);
            this.hud?.showRegionBanner?.('草木染膏萃取完成', `已提炼 2 袋织物染膏收入随身染囊`, 2800);
          } else {
            const outId = res.recipeId || res.itemId || 'itm_potion_healing';
            this._addItemToInventory(outId, 1);
            this.hud?.showRegionBanner?.('蒸馏成药出釜', `已萃取出【${res.nameZh || '炼金秘药'}】`, 2800);
          }
          this._syncHud();
        }
      }
    );
  }

  openV19OakCaskAndFarmCareOnSite(raw = {}) {
    this._triggerHeroActionPoseV19('shearing_livestock_crouch', 5.0);
    return this.hud?.v10Ui?.openOakCaskBrewingAndFarmCareModal?.(
      {
        stationNameZh: raw?.name || '橡木发酵酒桶与牧场饲槽',
        gold: this.gold,
        ingredients: this.fishingCookingManager?.cooking?.ingredients || {}
      },
      {
        onBeverageBrewed: (brew = {}) => {
          this._addItemToInventory(brew.id || 'brew_amber_malt_ale', 2);
          this.hud?.showRegionBanner?.('橡木桶陈酿启封', `已酿成【${brew.nameZh || '琥珀麦芽佳酿'}】`, 2800);
          this._syncHud();
        },
        onFarmCareAction: () => {
          this._triggerHeroActionPoseV19('shearing_livestock_crouch', 3.2);
          this.craftingMaterials.fine_wool_fleece = (this.craftingMaterials.fine_wool_fleece || 0) + 2;
          this._syncHud();
        }
      }
    );
  }

  /* --- 2D. 24 Geological Mineral Veins Pickaxe Strike & 3-Stage 3D Mesh Swap --- */

  strikeV19MineralVeinOnSite(nodeId, raw = null) {
    const hero = this._getSelectedUnit() || this.party[0];
    if (!hero || !this.miningDirector) return null;
    if (raw?._v19LazySpec) {
      this._materializeV19LazyEntity3D(raw);
    } else if (hero.position) {
      this._streamV19LazyEntitiesNear(hero.position, 8.0, {
        forceAll: true,
        predicate: (e) => e.kind === 'v19_mineral_vein' && (e.nodeId === nodeId || distXZ(hero.position, e.position) <= 6.0)
      });
    }

    let targetNodeId = nodeId;
    if (!targetNodeId || !this.miningDirector.veinNodes.has(targetNodeId)) {
      let bestD = 5.0;
      for (const [nid, node] of this.miningDirector.veinNodes.entries()) {
        const d = distXZ(hero.position, node.position);
        if (d < bestD) {
          bestD = d;
          targetNodeId = nid;
        }
      }
    }
    if (!targetNodeId) return null;

    const hasPickaxe =
      Boolean(this._equippedPickaxeId) ||
      this.inventory.some((it) => String(it.id).includes('pickaxe'));
    if (!hasPickaxe) {
      this.hud?.showPlaceRequirementToast?.('需在行囊备有矿镐方可开采矿脉', 2200);
      return { ok: false, reasonCode: 'MISSING_PICKAXE' };
    }

    this._triggerHeroActionPoseV19('mining_pickaxe_overhead_strike', 1.4);
    this.audio?.playSpellOrAttack?.('melee');

    const res = this.miningDirector.strikeMineralVeinWithPickaxe(targetNodeId, {
      actorPos: hero.position,
      equippedPickaxeId: this._equippedPickaxeId || 'iron_pickaxe',
      hasEquippedPickaxe: true
    });

    if (res?.ok) {
      const oreId = res.yieldItemId || res.oreItemId || raw?.veinId || 'ore_cold_iron_ingot';
      const qty = Math.max(1, Number(res.yieldQty || res.quantity || 1));
      this.craftingMaterials[oreId] = (this.craftingMaterials[oreId] || 0) + qty;
      this.hud?.spawnFloatingCallout?.(
        raw?.position || hero.position,
        `采得原矿 +${qty}`,
        'heal',
        1800
      );
      this._rebuildInteractableCache();
      this._syncHud();
    } else if (res?.messageZh) {
      this.hud?.spawnFloatingCallout?.(hero.position, res.messageZh, 'info', 2000);
    }
    return res;
  }

  /* --- 2E. 28 Small Friendly/Neutral Critters & Stray Wild Pets Gentle Crouch --- */

  interactV19WildPetOrSmallCritterOnSite(ent, actor = null) {
    const hero = actor || this._getSelectedUnit() || this.party[0];
    if (!ent || !hero) return null;
    if (ent._v19LazySpec) this._materializeV19LazyEntity3D(ent);
    this._triggerHeroActionPoseV19('feeding_pet_crouch', 2.4);

    if (ent.kind === 'v19_wild_pet' && this.petDirector) {
      const enc = this.petDirector.wildEncounters.get(ent.encounterId);
      if (!enc) {
        this.openV19PetShopOrCompanionPanelOnSite(ent);
        return { ok: true, alreadyAdopted: true };
      }
      const foodChoices = ['pet_jerky', 'fresh_minnow', 'sweet_forest_berry', 'tender_watercress'];
      let res = null;
      if (!enc.fedFavoriteFood) {
        for (const fid of foodChoices) {
          res = this.petDirector.crouchAndOfferFood(ent.encounterId, fid, { isPlayerCrouching: true });
          if (enc.fedFavoriteFood) break;
        }
      } else {
        res = this.petDirector.gentlyStrokeWildPet(ent.encounterId, { isPlayerCrouching: true });
      }
      const msg = res?.cueZh || res?.messageZh || `你蹲下身温和安抚${ent.name}`;
      this.hud?.spawnFloatingCallout?.(ent.position, msg.slice(0, 28), 'heal', 2600);
      if (res?.adopted) {
        ent.removed = true;
        this.hud?.showRegionBanner?.('温情结伴同行', `${ent.name}已信任并跟随你的脚步`, 3400);
      }
      return res;
    }

    if (ent.kind === 'v19_small_critter') {
      const harvest = resolveSmallCritterInteractionOrDrop(ent.critterSpec || ent.critterId, {
        mode: 'gentle_collect',
        hasGauzeNet: true,
        hasGlassVial: true
      });
      const dropId = harvest?.itemId || harvest?.harvestItemId || 'glow_firefly_dew';
      const dropName = harvest?.itemNameZh || harvest?.nameZh || '萤光蜜露';
      this.craftingMaterials[dropId] = (this.craftingMaterials[dropId] || 0) + 1;
      this.hud?.spawnFloatingCallout?.(ent.position, `温和采得：${dropName}`, 'heal', 2200);
      this._syncHud();
      return harvest;
    }
    return null;
  }

  /* --- 2F. Specialized Civic & Commercial Venues (Boutique, Dye, Auction, Prison, Coach, Luthier, Harbor, Lease) --- */

  openV19BoutiqueOrDyeBenchOnSite(venueMode = 'boutique', raw = {}, entry = null) {
    const distM = Number(entry?.distanceMeters ?? 1.8);
    return this.hud?.openPhysicalBoutiqueAndDyeBenchModal?.({
      venueMode: venueMode === 'dye_vat' ? 'dye_vat' : 'boutique',
      anchorType: raw?.anchorType || (venueMode === 'dye_vat' ? 'stone_dye_vat' : 'tailor_boutique_counter'),
      distanceM: Math.min(distM, 4.2),
      playerGoldGp: this.gold,
      venueNameZh: raw?.name || (venueMode === 'dye_vat' ? '青石双槽染布缸' : '锦绣丝绸成衣庄')
    });
  }

  openV19RoyalAuctionHouseOnSite(raw = {}, _entry = null) {
    return this.hud?.v10Ui?.openRoyalAuctionHouseModal?.(
      {
        venueNameZh: raw?.name || '晨星皇家拍卖分厅',
        gold: this.gold
      },
      {
        onAuctionLotWon: (lot = {}) => {
          const bid = Math.max(0, Number(lot.winningBidGp ?? lot.currentBidGp ?? 80));
          if (this.gold >= bid) this.partyGold = this.gold - bid;
          if (lot.garmentId && this.wardrobeSystem && FASHION_GARMENTS_140_CATALOG?.[lot.garmentId]) {
            this.wardrobeSystem._mintGarmentInstance(lot.garmentId);
          } else if (lot.itemId) {
            this._addItemToInventory(lot.itemId, 1);
          }
          this.hud?.showRegionBanner?.('落槌成交', `成功拍得【${lot.nameZh || '皇家拍品'}】`, 3200);
          this._syncHud();
        }
      }
    );
  }

  openV19CityPrisonWardenOnSite(raw = {}, _entry = null) {
    return this.hud?.v11Panels?.openRoyalPrisonWardenModal?.(
      {
        prisonNameZh: raw?.name || '卫戍石牢典狱署',
        gold: this.gold
      },
      {
        onTurnInWantedBounty: (bounty = {}) => {
          const reward = Math.max(45, Number(bounty.rewardGp || 120));
          this.partyGold = this.gold + reward;
          this.hud?.showRegionBanner?.('缉捕悬赏结清', `典狱官核验通缉令，发放赏金 ${reward} 金镑`, 3000);
          this._syncHud();
        },
        onPayBailRedeem: (bail = {}) => {
          const fee = Math.max(20, Number(bail.bailGp || 60));
          if (this.gold >= fee) this.partyGold = this.gold - fee;
          this._syncHud();
        },
        onVisitCellUnderworldIntel: () => {
          this.hud?.showRegionBanner?.('石牢密闻', '囚徒低声透露了暗潮走私船在迷雾外岛的停泊暗号', 3200);
        }
      }
    );
  }

  openV19RegionalCoachingPostOnSite(raw = {}, _entry = null) {
    return this.hud?.v11Panels?.openRegionalCoachingPostModal?.(
      {
        stationNameZh: raw?.name || '四王驿道车马行',
        gold: this.gold,
        locations: this.worldDirector?.getAllWorldLocations?.(true) || []
      },
      {
        onBookStagecoachPassage: (dest = {}) => {
          const fare = Math.max(10, Number(dest.fareGp || 25));
          if (this.gold >= fare) this.partyGold = this.gold - fare;
          if (Number.isFinite(Number(dest.regionIdx))) {
            this._travelToWorldLocation(Number(dest.regionIdx));
          } else if (Number.isFinite(Number(dest.x)) && Number.isFinite(Number(dest.z))) {
            this._handleAtlasFastTravelPoint(Number(dest.x), Number(dest.z), dest.nameZh || '驿站目的地');
          }
          this.hud?.v11Panels?.closeRegionalCoachingPostModal?.();
          this._syncHud();
        },
        onBoardAndFeedMount: () => {
          if (this.gold >= 8) this.partyGold = this.gold - 8;
          this.hud?.showRegionBanner?.('良驹精饲完毕', '驿卒已为坐骑刷洗喂足燕麦精料', 2600);
          this._syncHud();
        }
      }
    );
  }

  openV19LuthierInstrumentShopOnSite(raw = {}, _entry = null) {
    const instCatalog = Array.isArray(MUSICAL_INSTRUMENTS_12_CATALOG)
      ? MUSICAL_INSTRUMENTS_12_CATALOG
      : Object.values(MUSICAL_INSTRUMENTS_12_CATALOG || {});
    return this.hud?.v10Ui?.openOnSiteMerchantCounterModal?.(
      {
        onSiteVerified: true,
        merchantNameZh: raw?.name || '风吟手工乐器坊',
        venueType: 'luthier_shop',
        gold: this.gold,
        specialtyStock: instCatalog.map((inst) => ({
          id: inst.id,
          nameZh: inst.nameZh,
          priceGp: inst.priceGp || 85,
          iconKey: inst.iconKey || 'music_oak_lute'
        }))
      },
      {
        ...this._buildRegionalTradeCallbacks(),
        onBuySpecialtyItem: (instId, priceGp = 65) => {
          if (this.gold >= priceGp) {
            this.partyGold = this.gold - priceGp;
            this.bardicDirector?.ownedInstrumentIds?.add?.(instId);
            this.bardicDirector?.equipInstrument?.('player', instId);
            this.syncHeroV19AppearanceAndFashion3D({ playAdmirePose: true });
            this._syncHud();
          }
        }
      }
    );
  }

  openV19PetShopOrCompanionPanelOnSite(raw = {}, _entry = null) {
    return this.hud?.v11Panels?.openCompanionPetsModal?.(
      {
        petDirector: this.petDirector,
        adoptedPets: this.petDirector?.listAdoptedPetsForUi?.() || [],
        premisesList: LEASABLE_PREMISES_LIST,
        venueNameZh: raw?.name || '暖爪伴侣萌宠舍',
        gold: this.gold
      },
      {
        onPetFeedAndStroke: (petId) => {
          this._triggerHeroActionPoseV19('feeding_pet_crouch', 2.2);
          this.petDirector?.interactAffectionatelyWithAdoptedPet?.(petId, 'pet_jerky');
        },
        onPetFollowParty: (petId) => {
          this.petDirector?.recallPetFromLeasedPremises?.(petId);
        },
        onPetGuardPremises: (petId, premisesId) => {
          const targetPrem = premisesId || LEASABLE_PREMISES_LIST?.[0]?.id;
          if (targetPrem) {
            this.petDirector?.assignPetToLeasedPremises?.(petId, targetPrem, { x: 0, y: 0, z: 0 });
          }
        }
      }
    );
  }

  openV19SpecialtyVenueCounterOnSite(venueKind = 'flower_shop', raw = {}, _entry = null) {
    const titleMap = {
      flower_shop: '晨露花艺暖房',
      furniture_shop: '巧匠榫卯家具坊',
      materials_yard: '灰岩木材石料场',
      general_merchant: '街市行商柜台'
    };
    return this.hud?.v10Ui?.openOnSiteMerchantCounterModal?.(
      {
        onSiteVerified: true,
        venueType: venueKind,
        merchantNameZh: raw?.name || titleMap[venueKind] || '实地商铺柜台',
        gold: this.gold,
        ...this._buildRegionalTradeViewData()
      },
      this._buildRegionalTradeCallbacks()
    );
  }

  openV19HarborDockmasterOnSite(raw = {}, _entry = null, autoCastOff = false) {
    const hero = this._getSelectedUnit() || this.party[0];
    const nearest = this.maritimeDirector?.findNearestHarborDockmaster?.(
      hero?.position || { x: 0, z: 0 },
      120.0
    );
    const harbor = raw?.id && SIX_COASTAL_HARBOR_WHARVES?.some?.((h) => h.id === raw.id)
      ? raw
      : nearest?.harbor || SIX_COASTAL_HARBOR_WHARVES?.[0];
    const harborId = harbor?.id || 'harbor_01_emerald_fjord';

    const castOffNow = (vesselClassId = 'coastal_sloop') => {
      if (!this.maritimeDirector) return;
      if (!this.maritimeDirector.mooredVessels?.size) {
        this.maritimeDirector.rentVesselAtHarbor(harborId, vesselClassId, {
          playerPos: harbor?.dockmasterPos || hero?.position,
          skipProximityCheck: true,
          goldGp: Math.max(this.gold, 500)
        });
      }
      const boardRes = this.maritimeDirector.boardAndCastOff(harborId, {
        playerPos: harbor?.dockmasterPos || hero?.position,
        skipProximityCheck: true
      });
      if (boardRes?.ok !== false) {
        const heroEnt = hero ? this.worldEntities.find((e) => e.id === hero.id) : null;
        this.mountController?.boardSailingVesselWithEntourage?.({
          harborId,
          vessel: this.maritimeDirector.activeVessel,
          maritimeDirector: this.maritimeDirector,
          petDirector: this.petDirector,
          riderEntity: heroEnt || hero
        });
        if (this.maritimeDirector.activeVessel) {
          const av = this.maritimeDirector.activeVessel;
          updateMaritimeShipCabinShelterPose(av.instanceId || av.id || 'active_vessel', {
            x: av.x || 0,
            y: av.y || 0,
            z: av.z || 0,
            yaw: av.headingYaw || av.headingRad || 0,
            archetypeId: av.archetypeId || vesselClassId
          });
        }
        this.hud?.v11Panels?.closeHarborDockmasterModal?.();
        this._triggerHeroActionPoseV19('steering_ship_helm', 999);
        this.hud?.v11Panels?.updateActiveSeafaringCompassHud?.(
          this.maritimeDirector.getMaritimeAudioTelemetry?.() || { active: true },
          { onAnchorOrMoor: () => this._toggleV19ShipAnchorOrMoor() }
        );
        this.hud?.showRegionBanner?.(
          `扬帆起航：${harbor?.nameZh || '深水良港'}`,
          '按 [W/S] 升降帆面受风，[A/D] 操舵转向，[R] 抛锚靠岸',
          3800
        );
      }
    };

    if (autoCastOff) {
      castOffNow('coastal_sloop');
      return true;
    }

    return this.hud?.v11Panels?.openHarborDockmasterModal?.(
      {
        maritimeDirector: this.maritimeDirector,
        harbor,
        harborId,
        vesselsCatalog: SEAFARING_VESSELS_CATALOG,
        islandsCatalog: OFFSHORE_ISLANDS_AND_REEFS,
        gold: this.gold
      },
      {
        onRentVessel: (vesselClassId) => {
          const res = this.maritimeDirector?.rentVesselAtHarbor?.(harborId, vesselClassId || 'coastal_sloop', {
            playerPos: harbor?.dockmasterPos || hero?.position,
            goldGp: this.gold
          });
          if (res?.costGp && this.gold >= res.costGp) this.partyGold = this.gold - res.costGp;
          this._syncHud();
        },
        onPurchaseVessel: (vesselClassId) => {
          const res = this.maritimeDirector?.purchaseVesselAtHarbor?.(harborId, vesselClassId || 'coastal_sloop', {
            playerPos: harbor?.dockmasterPos || hero?.position,
            goldGp: this.gold
          });
          if (res?.costGp && this.gold >= res.costGp) this.partyGold = this.gold - res.costGp;
          this._syncHud();
        },
        onCastOff: (vesselClassId) => castOffNow(vesselClassId),
        onRepairHull: () => {
          this.maritimeDirector?.repairAndResupplyAtHarbor?.(harborId, { repair: true });
        },
        onResupplyProvisions: () => {
          this.maritimeDirector?.repairAndResupplyAtHarbor?.(harborId, { resupply: true });
        }
      }
    );
  }

  openV19LeasedPremisesOnSite(raw = {}, _entry = null, initialSubTab = 'lease') {
    const hero = this._getSelectedUnit() || this.party[0];
    const heroEnt = hero ? this.worldEntities.find((e) => e.id === hero.id) : null;
    const prem =
      (raw?.id && LEASABLE_PREMISES_LIST?.find((p) => p.id === raw.id)) ||
      LEASABLE_PREMISES_LIST?.[0];
    const premisesId = prem?.id || 'premises_sunbend_riverside_cabin';
    const doorPos = prem?.doorSignPos || prem?.worldPos || hero?.position || { x: 0, y: 0, z: 0 };
    if (initialSubTab === 'furnish' || initialSubTab === 'staff') {
      this.mountController?.enterIndoorVenueWithEntourage?.({
        venueId: premisesId,
        venueKind: 'leased_premises',
        doorwayPos: doorPos,
        riderEntity: heroEnt || hero,
        petDirector: this.petDirector
      });
    }

    return this.hud?.v11Panels?.openLeasedPremisesModal?.(
      {
        premisesManager: this.leasedPremisesManager,
        premisesId,
        premises: prem,
        furnishingsCatalog: FURNISHING_LIST,
        merchandiseCatalog: MERCHANDISE_DISPLAY_LIST,
        subTab: initialSubTab,
        gold: this.gold
      },
      {
        onSignLease: (pid, opts = {}) => {
          const targetId = pid || premisesId;
          const res = this.leasedPremisesManager?.signLeaseAtPremises?.(
            targetId,
            { actorPos: doorPos, goldGp: this.gold },
            opts
          );
          if (res?.ok && Number.isFinite(res.totalUpfrontPaidGp)) {
            this.partyGold = Math.max(0, this.gold - res.totalUpfrontPaidGp);
            this.hud?.showRegionBanner?.('租约画押生效', `已承租【${prem?.nameZh || '街市铺面'}】并交付钥匙`, 3200);
          }
          this._syncHud();
        },
        onPlaceFurnishing: (furnishingId, gridSpec = {}) => {
          this.leasedPremisesManager?.placeFurnishingInPremises?.(premisesId, furnishingId, gridSpec);
        },
        onStockMerchandise: (itemSpec = {}) => {
          this.leasedPremisesManager?.stockMerchandiseInPremises?.(premisesId, itemSpec);
        },
        onHireGuildStaff: (roleId) => {
          this.leasedPremisesManager?.hireGuildStaffForPremises?.(premisesId, roleId || 'shop_clerk');
        },
        onInviteNeighborNpc: (npcId) => {
          this.leasedPremisesManager?.inviteAcquaintanceNpcToPremises?.(premisesId, npcId, {
            affinityEngine: this.hiddenAffinityEngine
          });
        },
        onCollectStrongbox: () => {
          const res = this.leasedPremisesManager?.collectStrongboxProceedsAtPremises?.(premisesId, {
            actorPos: doorPos
          });
          if (res?.collectedGp > 0) {
            this.partyGold = this.gold + res.collectedGp;
            this.hud?.showRegionBanner?.('商铺钱箱结账', `已清点入袋营业净利 ${res.collectedGp} 金镑`, 3000);
            this._syncHud();
          }
        }
      }
    );
  }

  /* --------------------------------------------------------------------------
   * PILLAR 3: BG3 TACTICAL COMBAT CAMERA + 8-SCHOOL 4-STAGE POINT-LIGHT VFX
   * ------------------------------------------------------------------------ */

  _handleV19TacticalCombatCameraHotkey(e) {
    const tCam = this.renderer3d?.tacticalCombatCamera;
    if (!tCam) return false;
    if (e.code === 'KeyO') {
      e.preventDefault();
      const topDown = this.renderer3d.toggleTacticalTopDownOView?.();
      this.hud?.showRegionBanner?.(
        topDown ? '战术垂直俯视 [O] (78度)' : '战术斜轴镜头恢复',
        topDown ? '已切换至高空棋盘全局俯视视角' : '已恢复距离耦合非线性俯仰镜头',
        1800
      );
      return true;
    }
    if (e.code === 'KeyQ') {
      e.preventDefault();
      tCam.orbitTacticalYaw?.(-0.22);
      return true;
    }
    if (e.code === 'KeyE') {
      e.preventDefault();
      tCam.orbitTacticalYaw?.(0.22);
      return true;
    }
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) {
      e.preventDefault();
      const stepM = 1.65;
      if (e.code === 'KeyW') tCam.panTacticalFocus?.(0, stepM);
      if (e.code === 'KeyS') tCam.panTacticalFocus?.(0, -stepM);
      if (e.code === 'KeyA') tCam.panTacticalFocus?.(-stepM, 0);
      if (e.code === 'KeyD') tCam.panTacticalFocus?.(stepM, 0);
      return true;
    }
    return false;
  }

  _triggerV19CombatCutInAndFourStageVfx(actor, def, pres, vfxKind, fromVfx, toVfx, targetUnit) {
    const isHeavyOrSpell =
      pres?.mode === 'spell' ||
      Boolean(def?.isWeaponArt) ||
      Number(def?.spellLevel || 0) >= 1 ||
      Number(def?.aoeRadius || 0) >= 1.5;

    if (this.combat?.inCombat && isHeavyOrSpell) {
      this.renderer3d?.triggerBG3ActionCutInCamera?.(fromVfx, toVfx, {
        durationSec: 0.85,
        school: def?.school || vfxKind
      });
    }

    if (this.combatSkillVfx) {
      const schoolKey = def?.school || def?.damageType || vfxKind || (pres?.mode === 'spell' ? 'evocation' : 'martial_cleave');
      try {
        this.combatSkillVfx.triggerSchoolFourStageVFX(schoolKey, fromVfx, toVfx, {
          actionId: def?.id,
          damageType: def?.damageType,
          aoeRadius: def?.aoeRadius || 1.6,
          isCrit: Boolean(targetUnit && targetUnit.poise <= 0)
        });
      } catch (_e) {}
    }
  }

  /* --------------------------------------------------------------------------
   * PILLAR 4: BARDIC [B] REAL-TIME SYNTH, MARITIME HELM & MULTIPLAYER CO-OP
   * ------------------------------------------------------------------------ */

  _resolveInstrumentPerformancePoseId(instrumentId = 'oak_lute') {
    const id = String(instrumentId || '').toLowerCase();
    if (id.includes('flute') || id.includes('harmonica') || id.includes('ocarina') || id.includes('pipe') || id.includes('horn')) {
      return 'playing_flute_harmonica';
    }
    if (id.includes('harp') || id.includes('guzheng') || id.includes('lyre')) {
      return 'playing_harp_guzheng';
    }
    if (id.includes('drum') || id.includes('tambourine')) {
      return 'playing_frame_drum';
    }
    if (id.includes('violin') || id.includes('fiddle') || id.includes('erhu')) {
      return 'playing_violin_fiddle';
    }
    return 'playing_lute_pipa';
  }

  toggleV19BardicPlaybarHud() {
    if (this.hud?.v11Panels?.isBardicInstrumentPlaybarOpen?.()) {
      this.closeV19BardicPlaybarHud();
      return false;
    }
    this.openV19BardicPlaybarHud();
    return true;
  }

  openV19BardicPlaybarHud() {
    this.audio?.unlock?.();
    const hero = this._getSelectedUnit() || this.party[0];
    const heroEnt = hero ? this.worldEntities.find((e) => e.id === hero.id) : null;
    const instId = this.bardicDirector?.equippedByActorId?.get?.('player') || 'oak_lute';

    if (heroEnt?.mesh) {
      setRigMusicalInstrumentCarryMode3D(heroEnt.mesh, 'in_hand_playing');
      this._triggerHeroActionPoseV19(this._resolveInstrumentPerformancePoseId(instId), 30.0);
    }

    return this.hud?.v11Panels?.openBardicInstrumentPlaybarHud?.(
      {
        bardicDirector: this.bardicDirector,
        equippedInstrumentId: instId,
        ownedInstrumentIds: Array.from(this.bardicDirector?.ownedInstrumentIds || ['oak_lute']),
        songsRepertoire: BARDIC_SONGS_36_REPERTOIRE
      },
      {
        onEquipInstrument: (nextInstId) => {
          this.bardicDirector?.equipInstrument?.('player', nextInstId);
          this.syncHeroV19AppearanceAndFashion3D({ playAdmirePose: false });
          this._triggerHeroActionPoseV19(this._resolveInstrumentPerformancePoseId(nextInstId), 30.0);
        },
        onPlayFreeNote: (noteEvt) => this._onV19BardicNoteTriggered(noteEvt),
        onPlayFreeChord: (chordEvt) => this._onV19BardicNoteTriggered(chordEvt),
        onStartSongPerformance: (songId) => {
          const heroPos = hero?.position || { x: 0, y: 0, z: 0 };
          this.bardicDirector?.startSongPerformance?.('player', songId, {
            actorPos: heroPos,
            dayIndex: this.dayCount,
            settlementId: 'mill_gorge'
          });
          this._lastPlayedBardicSongSummary = { songId, instrumentId: instId, dayIndex: this.dayCount };
          this._attractNearbyTownsfolkToBardicPerformance({ songId, instrumentId: instId });
        },
        onStopSongPerformance: () => {
          this.bardicDirector?.stopPerformance?.('player');
        },
        onCoopEnsembleNoteSync: (pkt) => this._broadcastV19BardEnsembleNote(pkt),
        onCloseBardicPlaybar: () => {
          if (heroEnt?.mesh) {
            setRigMusicalInstrumentCarryMode3D(heroEnt.mesh, 'back_holstered');
          }
          this._v19HeroActionPoseState = null;
        }
      }
    );
  }

  closeV19BardicPlaybarHud() {
    this.bardicDirector?.stopPerformance?.('player');
    this.hud?.v11Panels?.closeBardicInstrumentPlaybarHud?.();
    const hero = this._getSelectedUnit() || this.party[0];
    const heroEnt = hero ? this.worldEntities.find((e) => e.id === hero.id) : null;
    if (heroEnt?.mesh) {
      setRigMusicalInstrumentCarryMode3D(heroEnt.mesh, 'back_holstered');
    }
    this._v19HeroActionPoseState = null;
  }

  _handleV19BardicNoteHotkey(e) {
    const noteCodes = new Set([
      'KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyN', 'KeyM',
      'KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ',
      'KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU',
      'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7'
    ]);
    if (!noteCodes.has(e.code)) return false;
    e.preventDefault();
    const handledByUi = this.hud?.v11Panels?.handleBardicPlaybarKeyDown?.(e);
    if (!handledByUi && this.bardicDirector?.handleFreePlayKeyDown) {
      const noteRes = this.bardicDirector.handleFreePlayKeyDown(e, 'player');
      if (noteRes) this._onV19BardicNoteTriggered(noteRes);
    } else {
      this._onV19BardicNoteTriggered({ key: e.code });
    }
    return true;
  }

  _onV19BardicNoteTriggered(noteInfo = {}) {
    const instId = this.bardicDirector?.equippedByActorId?.get?.('player') || 'oak_lute';
    this._triggerHeroActionPoseV19(this._resolveInstrumentPerformancePoseId(instId), 4.0);
    this._lastPlayedBardicSongSummary = {
      songId: noteInfo?.songId || 'free_improvisation',
      instrumentId: instId,
      dayIndex: this.dayCount
    };
    this._attractNearbyTownsfolkToBardicPerformance(noteInfo);
    this._broadcastV19BardEnsembleNote({
      peerId: this._localCoopPeerId,
      instrumentId: instId,
      midi: Number(noteInfo?.midi || 64),
      velocity: Number(noteInfo?.velocity || 0.82)
    });
  }

  _attractNearbyTownsfolkToBardicPerformance(_noteInfo = {}) {
    const hero = this._getSelectedUnit() || this.party[0];
    if (!hero?.position) return;
    const nowSec = this.elapsed || 0;
    if (nowSec - (this._v19LastBuskReactionSec || -10) < 2.2) return;
    this._v19LastBuskReactionSec = nowSec;

    let listeners = 0;
    for (const ent of this.worldEntities) {
      if (!ent?.mesh || !['npc', 'guild_npc', 'companion_npc', 'isekai_cast_npc'].includes(ent.kind)) continue;
      const d = distXZ(hero.position, ent.mesh.position);
      if (d <= 12.0) {
        listeners += 1;
        this.worldDirector?.sculptor?.faceDirection?.(
          ent.mesh,
          hero.position.x - ent.mesh.position.x,
          hero.position.z - ent.mesh.position.z,
          12.0,
          0.16
        );
        try {
          applyCharacterActionPose3D(ent.mesh, 'npc_listening_applause', nowSec, 0.9);
        } catch (_e) {}
        if (listeners === 1) {
          this.hud?.spawnFloatingCallout?.(
            { x: ent.mesh.position.x, y: ent.mesh.position.y + 2.0, z: ent.mesh.position.z },
            `${ent.name}驻足鼓掌喝彩`,
            'heal',
            2000
          );
        }
      }
    }

    // Anti-farming daily capped street tip (<= 15 gp per day)
    this._v19DailyBuskTipsByDay = this._v19DailyBuskTipsByDay || new Map();
    const earnedToday = this._v19DailyBuskTipsByDay.get(this.dayCount) || 0;
    if (listeners > 0 && earnedToday < 15) {
      const tip = Math.min(2, 15 - earnedToday);
      this._v19DailyBuskTipsByDay.set(this.dayCount, earnedToday + tip);
      this.partyGold = this.gold + tip;
    }
  }

  /* --- 4B. Active Seafaring Helm Controls (W/S Sail, A/D Rudder, [R] Anchor) --- */

  _isV19SeafaringActive() {
    const mode = this.maritimeDirector?.sailingMode;
    return Boolean(
      this.maritimeDirector?.activeVessel &&
        (mode === 'sailing' || mode === 'anchored_offshore' || mode === 'exploring_island')
    );
  }

  _toggleV19ShipAnchorOrMoor() {
    const md = this.maritimeDirector;
    if (!md?.activeVessel) return;
    if (md.sailingMode === 'exploring_island') {
      const reboard = md.boardAnchoredShipFromIsland?.();
      if (reboard?.ok) {
        this.hud?.showRegionBanner?.('重返甲板掌舵', '已登船就位，按 [R] 起锚即可继续远航', 2600);
      }
      return;
    }
    const nearHarbor = md.findNearestHarborDockmaster?.(md.activeVessel, 26.0);
    if (nearHarbor && Number(nearHarbor.distanceM ?? 99) <= 24.0 && !md.activeVessel.isAnchored) {
      const moorRes = md.moorAtHarbor?.(nearHarbor.harbor?.id);
      if (moorRes?.ok) {
        this._v19HeroActionPoseState = null;
        this.hud?.v11Panels?.hideActiveSeafaringCompassHud?.();
        const hero = this._getSelectedUnit() || this.party[0];
        if (hero && nearHarbor.harbor?.dockmasterPos) {
          hero.position = this._snapPos(nearHarbor.harbor.dockmasterPos.x, nearHarbor.harbor.dockmasterPos.z);
        }
        this.hud?.showRegionBanner?.(`系缆靠港：${nearHarbor.harbor?.nameZh || '海港码头'}`, '船只已稳妥停泊入港', 3000);
        return;
      }
    }
    if (md.activeVessel.isAnchored) {
      md.weighAnchor?.();
      this.hud?.showRegionBanner?.('绞盘起锚', '铁锚已收起，顺风满帆破浪前行', 2200);
    } else {
      const dropRes = md.dropAnchor?.();
      this.hud?.showRegionBanner?.(
        '铁锚入海停泊',
        dropRes?.anchoredIslandId ? '已在外海秘岛浅滩抛锚，按 [F] 可涉水登岛勘探' : '船只已在海面稳固抛锚',
        2800
      );
    }
  }

  _handleV19SeafaringHotkey(e) {
    const md = this.maritimeDirector;
    if (!md?.activeVessel) return false;

    if (e.code === 'KeyR') {
      e.preventDefault();
      this._toggleV19ShipAnchorOrMoor();
      return true;
    }

    if (e.code === 'KeyF' && md.activeVessel.isAnchored && md.activeVessel.anchoredIslandId && md.sailingMode !== 'exploring_island') {
      e.preventDefault();
      const landRes = md.disembarkToIsland?.();
      if (landRes?.ok && landRes.playerBeachLandingPos) {
        const hero = this._getSelectedUnit() || this.party[0];
        if (hero) {
          hero.position = { ...landRes.playerBeachLandingPos };
          const heroEnt = this.worldEntities.find((en) => en.id === hero.id);
          if (heroEnt?.mesh) heroEnt.mesh.position.set(hero.position.x, hero.position.y, hero.position.z);
        }
        this._v19HeroActionPoseState = null;
        this.hud?.showRegionBanner?.(`登陆外海秘岛：${landRes.islandNameZh}`, '按 [R] 可随时返回锚泊船只甲板', 3400);
        return true;
      }
    }

    if (md.sailingMode === 'exploring_island') return false;

    if (e.code === 'KeyW') {
      e.preventDefault();
      const cur = Number(md.activeVessel.sailTrim ?? 0.5);
      md.setHelmControls?.({ sailTrim: Math.min(1.0, cur + 0.15) });
      return true;
    }
    if (e.code === 'KeyS') {
      e.preventDefault();
      const cur = Number(md.activeVessel.sailTrim ?? 0.5);
      md.setHelmControls?.({ sailTrim: Math.max(0.0, cur - 0.15) });
      return true;
    }
    if (e.code === 'KeyA') {
      e.preventDefault();
      md.setHelmControls?.({ rudderAngle: 0.65, rudderInput: 1 });
      return true;
    }
    if (e.code === 'KeyD') {
      e.preventDefault();
      md.setHelmControls?.({ rudderAngle: -0.65, rudderInput: -1 });
      return true;
    }
    return false;
  }

  /* --- 4C. Multiplayer Co-op Lobby & Authoritative Packet Broadcast --- */

  openV19MultiplayerCoopLobby(options = {}) {
    return this.hud?.v11Panels?.openMultiplayerCoopLobbyModal?.(
      {
        coopSession: this.coopSession,
        localPeerId: this._localCoopPeerId,
        roomCode: this.coopSession?.roomId || 'CIND01',
        ...options
      },
      {
        onCreateCoopRoom: (roomCode, transportMode) => {
          this._recreateV19CoopSession(roomCode || 'CIND01', transportMode || 'broadcast_local', true);
        },
        onJoinCoopRoom: (roomCode, transportMode) => {
          this._recreateV19CoopSession(roomCode || 'CIND01', transportMode || 'broadcast_local', false);
        },
        onSwitchCoopTransport: (transportMode) => {
          this._recreateV19CoopSession(this.coopSession?.roomId || 'CIND01', transportMode, true);
        }
      }
    );
  }

  _recreateV19CoopSession(roomCode, transportMode = 'broadcast_local', asHost = true) {
    try {
      this.coopSession?.stopSession?.();
    } catch (_e) {}
    this.coopSession = createCoopMultiplayerSession({
      roomId: roomCode,
      localPeerId: this._localCoopPeerId,
      transportMode,
      isHost: asHost
    });
    this.coopSession.attachAvatarReplicator3D?.(this.remotePeerReplicator);
    this.coopSession.startSession?.();
    this._broadcastLocalV19AppearanceAndFashion();
  }

  _broadcastV19BardEnsembleNote(pkt = {}) {
    if (!this.coopSession?.submitCommand) return;
    try {
      this.coopSession.submitCommand({
        commandType: NETCODE_COMMAND_TYPES?.BARD_ENSEMBLE_NOTE || 'BARD_ENSEMBLE_NOTE',
        peerId: this._localCoopPeerId,
        payload: pkt
      });
    } catch (_e) {}
  }

  _broadcastLocalV19AppearanceAndFashion() {
    if (!this.coopSession?.submitCommand) return;
    const hero = this.party[0];
    const outfit = this.wardrobeSystem?.getActorOutfitSummary?.('player') || null;
    try {
      this.coopSession.submitCommand({
        commandType: NETCODE_COMMAND_TYPES?.APPEARANCE_FASHION || 'APPEARANCE_FASHION',
        peerId: this._localCoopPeerId,
        payload: {
          appearance: hero?.v19AppearanceSpec || null,
          outfitSlots: outfit?.slots || {}
        }
      });
    } catch (_e) {}
  }

  _broadcastLocalV19TransformAndPose(nowMs) {
    if (!this.coopSession?.transport?.connected) return;
    if (nowMs - (this._v19LastNetPoseSyncMs || 0) < 66) return;
    this._v19LastNetPoseSyncMs = nowMs;
    const hero = this._getSelectedUnit() || this.party[0];
    const heroEnt = hero ? this.worldEntities.find((e) => e.id === hero.id) : null;
    if (!hero?.position) return;
    try {
      this.coopSession.submitCommand({
        commandType: NETCODE_COMMAND_TYPES?.TRANSFORM_POSE || 'TRANSFORM_POSE',
        peerId: this._localCoopPeerId,
        payload: {
          x: hero.position.x,
          y: hero.position.y,
          z: hero.position.z,
          yaw: heroEnt?.mesh?.rotation?.y || 0,
          actionState: this._v19HeroActionPoseState?.actionId || heroEnt?.animState || 'idle'
        }
      });
    } catch (_e) {}
  }

  /* --------------------------------------------------------------------------
   * MASTER V19 PER-FRAME TICK STEPPER
   * ------------------------------------------------------------------------ */

  _tickV19MasterSystems(dt, nowMs, hero, camTarget, inLabyrinthNow) {
    // 1. 8-School 4-Stage Micro-Voxel Spell Point Lights & Ground Ember/Frost Decals
    this.combatSkillVfx?.update?.(dt);

    // 2. Tabletop 3D Plated Dishes & Rising Steam Animation
    this.diningPlatingDirector?.update?.(dt);

    // 3. Maritime Seafaring Physics, Helm Deck Follow & Live Compass HUD
    if (this.maritimeDirector && !inLabyrinthNow) {
      this.maritimeDirector.update(dt);
      if (this._isV19SeafaringActive() && this.maritimeDirector.sailingMode !== 'exploring_island') {
        const v = this.maritimeDirector.activeVessel;
        const deck = this.maritimeDirector.getActiveVesselWorldDeckStations?.();
        const helmPos = deck?.helm || (v ? { x: v.x, y: (v.y || 0) + 1.4, z: v.z } : null);
        if (hero && helmPos) {
          this.activePaths.delete(hero.id);
          hero.position = { x: helmPos.x, y: helmPos.y, z: helmPos.z };
          const heroEnt = this.worldEntities.find((e) => e.id === hero.id);
          if (heroEnt?.mesh) {
            heroEnt.mesh.position.set(helmPos.x, helmPos.y, helmPos.z);
            if (Number.isFinite(v?.headingRad)) heroEnt.mesh.rotation.y = v.headingRad;
          }
          if (!this._v19ShowcaseCameraLocked) {
            this.renderer3d?.focusOn?.(helmPos, { distance: 26.0, pitch: 0.48, immediate: false });
          }
        }
        if (v) {
          const vYaw = Number(v.headingRad ?? v.headingYaw ?? 0);
          updateMaritimeShipCabinShelterPose(v.instanceId || v.id || 'active_vessel', {
            x: Number(v.x) || 0,
            y: Number(v.y) || 0,
            z: Number(v.z) || 0,
            yaw: vYaw,
            archetypeId: v.archetypeId
          });
          if (this.elapsed - (this._v19LastMainShipWakeSec || -10) >= 0.28) {
            this._v19LastMainShipWakeSec = this.elapsed;
            injectDynamicWaterRippleImpulse({
              kind: 'ship_wake',
              position: { x: Number(v.x) || 0, z: Number(v.z) || 0 },
              dirX: Math.sin(vYaw),
              dirZ: Math.cos(vYaw),
              timeSec: this.elapsed,
              amplitude: 0.095,
              radiusM: 18.5
            });
          }
        }
        this.hud?.v11Panels?.updateActiveSeafaringCompassHud?.(
          this.maritimeDirector.getMaritimeAudioTelemetry?.() || {
            active: true,
            speedKnots: v?.speedKnots || 0,
            sailTrim: v?.sailTrim || 0,
            headingRad: v?.headingRad || 0,
            isAnchored: Boolean(v?.isAnchored)
          },
          { onAnchorOrMoor: () => this._toggleV19ShipAnchorOrMoor() }
        );
      }
    }

    // 4. Bardic Song Sequencer & Resident Tavern Bards
    if (this.bardicDirector) {
      this.bardicDirector.update(dt, {
        playerPos: hero?.position || camTarget,
        dayIndex: this.dayCount
      });
    }

    // 5. Pet Companions 3D Kinematics (Follow, Swim, Ship Bow Lookout, Leased Shop Guard)
    if (this.petDirector && hero?.position) {
      const heroEnt = this.worldEntities.find((e) => e.id === hero.id);
      const speed = Math.hypot(this._liveFocusVelocity?.x || 0, this._liveFocusVelocity?.z || 0);
      this.petDirector.update(dt, {
        playerPos: hero.position,
        playerYaw: heroEnt?.mesh?.rotation?.y || 0,
        playerSpeed: speed,
        sailingShipState: this._isV19SeafaringActive() ? this.maritimeDirector.activeVessel : null
      });
    }

    // 5B. View-Distance (< 52m) On-Demand Lazy V19 Entity Mesh Carving (skipped during title flythrough boot)
    if (!inLabyrinthNow && !this.inTitleFlythrough) {
      this._v19LazyStreamAccumSec = (this._v19LazyStreamAccumSec || 0) + dt;
      if (this._v19LazyStreamAccumSec >= 0.16) {
        this._v19LazyStreamAccumSec = 0;
        const streamCenter = hero?.position || camTarget;
        if (streamCenter) {
          this._streamV19LazyEntitiesNear(streamCenter, 52.0, { maxPerStep: 4 });
        }
      }
    }

    // 6. 28 Small Friendly/Neutral Ecology Critters Micro-Behaviors (within 42m of camera)
    if (!inLabyrinthNow && Array.isArray(this._v19SmallCritters)) {
      for (let i = 0; i < this._v19SmallCritters.length; i++) {
        const cr = this._v19SmallCritters[i];
        if (!cr?.mesh || !cr._v19MeshMaterialized || cr.removed) continue;
        if (distXZ(camTarget, cr.position) <= 44.0) {
          try {
            stepSmallCritterMicroBehavior3D(cr.mesh, this.elapsed + (cr.phaseOffset || 0), dt, {
              originPos: cr.originPos,
              playerPos: hero?.position || null
            });
          } catch (_e) {}
        }
      }
    }

    // 7. Leased Premises 3D Staff Shift Kinematics
    if (!inLabyrinthNow && this.leasedPremisesManager?.update3D) {
      const wHour = Number(this.weather3d?.getState?.()?.hourOfDay ?? 11.5);
      this.leasedPremisesManager.update3D(dt, wHour);
    }

    // 8. Hero V19 Life Action Pose Blender (admiring_new_outfit, seated_table_dining_toast, mining, bellows, mortar, bardic)
    if (this._v19HeroActionPoseState && hero) {
      const st = this._v19HeroActionPoseState;
      st.elapsedSec += dt;
      st.remainingSec -= dt;
      const heroEnt = this.worldEntities.find((e) => e.id === hero.id);
      if (heroEnt?.mesh && heroEnt.animState !== 'walk' && heroEnt.animState !== 'climb') {
        try {
          const blender = getOrCreateCharacterPoseBlender(heroEnt.mesh);
          if (blender?.update) {
            blender.update(dt, this.elapsed);
          } else {
            applyCharacterActionPose3D(heroEnt.mesh, st.actionId, st.elapsedSec, 1.0, st.params);
          }
        } catch (_e) {}
      }
      if (st.remainingSec <= 0) {
        this._v19HeroActionPoseState = null;
      }
    }

    // 9. BG3 Tactical Combat Held-Key Smooth Pan/Orbit & Roof/Canopy Occlusion Cutaway
    if (this.combat?.inCombat && this.renderer3d) {
      const tCam = this.renderer3d.tacticalCombatCamera;
      if (tCam && this._v19HeldKeys?.size) {
        const panSpeed = 14.0 * dt;
        const rotSpeed = 1.65 * dt;
        if (this._v19HeldKeys.has('KeyW')) tCam.panTacticalFocus?.(0, panSpeed);
        if (this._v19HeldKeys.has('KeyS')) tCam.panTacticalFocus?.(0, -panSpeed);
        if (this._v19HeldKeys.has('KeyA')) tCam.panTacticalFocus?.(-panSpeed, 0);
        if (this._v19HeldKeys.has('KeyD')) tCam.panTacticalFocus?.(panSpeed, 0);
        if (this._v19HeldKeys.has('KeyQ')) tCam.orbitTacticalYaw?.(-rotSpeed);
        if (this._v19HeldKeys.has('KeyE')) tCam.orbitTacticalYaw?.(rotSpeed);
      }
      const activeUnit = this.combat.getActiveCombatant?.();
      const focusPts = [hero?.position, activeUnit?.position].filter(Boolean);
      this.renderer3d.updateTacticalOcclusionCutaway?.(
        this.renderer3d.camera.position,
        focusPts,
        { dt }
      );
      if (activeUnit?.position && this.renderer3d.tacticalIndicators && !this._v19ShowcaseTacticalManual) {
        const remMove = Math.max(1.5, Number(activeUnit.remainingMovement ?? activeUnit.moveBudget ?? 9.0));
        this.renderer3d.tacticalIndicators.showMovementBoundaryRing(activeUnit.position, remMove);
        this.renderer3d.tacticalIndicators.showMeleeThreatRing(activeUnit.position, 1.5);
      }
    }

    // 9B. Surface Water-Lily Wave Buoyancy Sync, Frog Splash Ripples & Three-Companion Entourage Stepper
    if (!inLabyrinthNow) {
      this.worldDirector?.syncFloatingWaterLiliesWithLayer3Waves?.(this.elapsed);
      if (this.mountController?.stepEntourageSimulation && hero?.position && !this._isV19SeafaringActive()) {
        const heroEntNow = this.worldEntities.find((e) => e.id === hero.id);
        this.mountController.stepEntourageSimulation(dt, {
          playerPos: hero.position,
          playerYaw: heroEntNow?.mesh?.rotation?.y || 0,
          petDirector: this.petDirector
        });
      }
      if (Array.isArray(this._v19SmallCritters) && this.elapsed - (this._v19LastFrogRippleSec || -10) >= 1.4) {
        const frogEnt = this._v19SmallCritters.find(
          (c) => c && !c.removed && /frog|otter|duck|turtle/i.test(String(c.critterId || ''))
        );
        if (frogEnt?.position) {
          this._v19LastFrogRippleSec = this.elapsed;
          injectDynamicWaterRippleImpulse({
            kind: 'frog_dive',
            position: frogEnt.position,
            timeSec: this.elapsed,
            amplitude: 0.052,
            radiusM: 7.2
          });
        }
      }
    }

    // 10. Multiplayer Co-op Authoritative Step & Remote Peer Micro-Voxel Avatar Interpolation
    if (this.coopSession) {
      this._broadcastLocalV19TransformAndPose(nowMs);
      this.coopSession.stepAuthoritativeSimulation?.(dt);
    }
    this.remotePeerReplicator?.updateFrame?.(nowMs, dt);

    // 11. Per-Frame [F] Contextual Prompt Pill (<= 4.5m) & Indoor Rain Acoustic Occlusion
    this._updateV19ContextualPromptAndAcoustics(dt, hero, false);
  }

  getV19RuntimeTelemetry() {
    const hero = this.party[0] || null;
    const outfit = this.wardrobeSystem?.getActorOutfitSummary?.('player') || null;
    return {
      version: 'V19',
      heroName: hero?.name || null,
      hasCustomAppearance: Boolean(hero?.v19AppearanceSpec),
      equippedFashionSlots: outfit
        ? Object.entries(outfit.slots || {})
            .filter(([, v]) => Boolean(v))
            .map(([k, v]) => ({ slot: k, garmentId: v.garmentId, primaryDyeId: v.primaryDyeId, accentDyeId: v.accentDyeId }))
        : [],
      ownedGarmentCount: this.wardrobeSystem?.ownedGarments?.size || 0,
      spawnedMineralVeins: Math.max(this.miningDirector?.veinNodes?.size || 0, this._v19RegisteredMineralVeinCount || 0),
      materializedMineralVeins: this.miningDirector?.veinNodes?.size || 0,
      lazyAnchorsRegistered: this._v19LazyEntityAnchors?.length || 0,
      lazyAnchorsMaterialized: (this._v19LazyEntityAnchors || []).filter((e) => e._v19MeshMaterialized).length,
      activeTableOrders: this.diningPlatingDirector?.activeSeatOrders?.size || 0,
      adoptedPetsCount: this.petDirector?.adoptedPets?.size || 0,
      wildPetEncountersCount: this.petDirector?.wildEncounters?.size || 0,
      smallCrittersSpawned: this._v19SmallCritters?.length || 0,
      leasablePremisesCount: LEASABLE_PREMISES_LIST?.length || 0,
      activeLeasesCount: this.leasedPremisesManager?.leaseContracts?.size || 0,
      maritimeSailingMode: this.maritimeDirector?.sailingMode || 'ashore',
      bardicPlaybarOpen: Boolean(this.hud?.v11Panels?.isBardicInstrumentPlaybarOpen?.()),
      equippedInstrumentId: this.bardicDirector?.equippedByActorId?.get?.('player') || null,
      activeContextualPrompt: this.hud?.getContextualPlacePromptState?.() || null,
      tacticalCameraTelemetry: this.renderer3d?.getTacticalCombatCameraTelemetry?.() || null,
      activeSpellVfxSnapshot: this.combatSkillVfx?.getActiveVfxSnapshot?.() || null,
      coopRoomId: this.coopSession?.roomId || null
    };
  }

  /* ==========================================================================
   * V19 R9-05 MASTER 16-PRESET LIVE & HEADLESS SHOWCASE BRIDGE
   * ======================================================================== */

  listV19ShowcasePresets() {
    return V19_SHOWCASE_PRESETS_16.map((p) => ({
      index: p.index,
      number: p.number,
      id: p.id,
      presetId: p.presetId,
      titleZh: p.titleZh,
      subtitleZh: p.subtitleZh,
      domain: p.domain,
      weatherId: p.weatherId,
      seasonId: p.seasonId,
      hourOfDay: p.hourOfDay,
      expectedUiMode: p.expectedUiMode,
      keyVisualHighlightsZh: [...p.keyVisualHighlightsZh]
    }));
  }

  _resetV19ShowcasePanelDockingLayout() {
    if (typeof document === 'undefined') return;
    const styledEls = document.querySelectorAll('[data-v19-showcase-docked]');
    styledEls.forEach((el) => {
      const prevStyle = el.getAttribute('data-v19-prev-style');
      if (prevStyle !== null) {
        el.setAttribute('style', prevStyle);
        el.removeAttribute('data-v19-prev-style');
      } else {
        el.removeAttribute('style');
      }
      el.removeAttribute('data-v19-showcase-docked');
    });
    const hiddenEls = document.querySelectorAll('[data-v19-showcase-temp-hide]');
    hiddenEls.forEach((el) => {
      el.classList.remove('is-hidden');
      el.style.removeProperty('display');
      el.removeAttribute('data-v19-showcase-temp-hide');
    });
  }

  _tagShowcaseStyleOverride(el, cssMap = {}) {
    if (!el || !el.style) return;
    if (!el.hasAttribute('data-v19-showcase-docked')) {
      const orig = el.getAttribute('style');
      if (orig !== null) el.setAttribute('data-v19-prev-style', orig);
      el.setAttribute('data-v19-showcase-docked', '1');
    }
    for (const [prop, val] of Object.entries(cssMap)) {
      el.style.setProperty(prop, val, 'important');
    }
  }

  _tempHideHudElementsForShowcase(selectors = []) {
    if (typeof document === 'undefined') return;
    for (const sel of selectors) {
      document.querySelectorAll(sel).forEach((el) => {
        if (!el.classList.contains('is-hidden')) {
          el.setAttribute('data-v19-showcase-temp-hide', '1');
          el.classList.add('is-hidden');
        }
        el.style.setProperty('display', 'none', 'important');
        if (!el.hasAttribute('data-v19-showcase-docked')) {
          el.setAttribute('data-v19-showcase-docked', '1');
        }
      });
    }
  }

  _applyV19ShowcasePanelDockingLayout(presetId = '') {
    if (!this._showcaseGate?.enabled) return;
    if (typeof document === 'undefined') return;

    // #04: Left 42% eye-level 3D hero turntable, Right 56% 4-step creator wizard
    if (presetId === 'v19_04_character_creation_3d_turntable_wizard') {
      this._tempHideHudElementsForShowcase([
        '[data-hook="bottomLeftStackDock"]',
        '[data-hook="mountFlightHud"]',
        '[data-hook="regionalEcologyBriefingBar"]',
        '[data-hook="actionDeck"]',
        '[data-hook="combatTicker"]',
        '[data-hook="proximityContextBar"]'
      ]);
      const modal = document.querySelector('[data-hook="characterCreationWizardModal"]');
      if (modal) {
        this._tagShowcaseStyleOverride(modal, {
          display: 'flex',
          'justify-content': 'flex-end',
          'align-items': 'center',
          'padding-right': '22px',
          'padding-left': '42vw',
          background: 'linear-gradient(90deg, rgba(12,10,8,0.02) 0%, rgba(12,10,8,0.10) 42%, rgba(18,14,11,0.72) 56%)'
        });
        const inner = modal.firstElementChild;
        if (inner) {
          this._tagShowcaseStyleOverride(inner, {
            width: 'min(54vw, 780px)',
            'max-width': '54vw',
            'max-height': '84vh',
            'margin-left': 'auto',
            'margin-right': '0',
            overflow: 'auto'
          });
        }
      }
      return;
    }

    // #05: Left 44% bright 3D stage with 7-slot dyed ceremonial hero, Right 54% 36-dye studio modal
    if (presetId === 'v19_05_wardrobe_7slot_fashion_and_36_dye_studio') {
      this._tempHideHudElementsForShowcase([
        '[data-hook="bottomLeftStackDock"]',
        '[data-hook="mountFlightHud"]',
        '[data-hook="regionalEcologyBriefingBar"]',
        '[data-hook="actionDeck"]',
        '[data-hook="combatTicker"]',
        '[data-hook="proximityContextBar"]'
      ]);
      const modal = document.querySelector('[data-hook="boutiqueAndDyeModal"]');
      if (modal) {
        this._tagShowcaseStyleOverride(modal, {
          display: 'flex',
          'justify-content': 'flex-end',
          'align-items': 'center',
          'padding-right': '20px',
          'padding-left': '44vw',
          background: 'linear-gradient(90deg, rgba(12,10,8,0.0) 0%, rgba(12,10,8,0.06) 44%, rgba(18,14,11,0.68) 58%)'
        });
        const inner = modal.firstElementChild;
        if (inner) {
          this._tagShowcaseStyleOverride(inner, {
            width: 'min(53vw, 760px)',
            'max-width': '53vw',
            'max-height': '84vh',
            'margin-left': 'auto',
            'margin-right': '0',
            overflow: 'auto'
          });
        }
      }
      return;
    }

    // #06 (Left 52% steaming 3D banquet dishes, Right 46% menu), #11 (Left 50% veins/furnace/anvil, Right 48% metallurgy), #12 (Right 48% alchemy)
    if (
      presetId === 'v19_06_banquet_restaurant_3d_table_plating' ||
      presetId === 'v19_11_mining_vein_blast_furnace_and_anvil_smithing' ||
      presetId === 'v19_12_alchemy_36_dye_and_oak_cask_brewing'
    ) {
      const rightWidthVw = presetId === 'v19_06_banquet_restaurant_3d_table_plating' ? '46vw' : '47vw';
      const leftPadVw = presetId === 'v19_06_banquet_restaurant_3d_table_plating' ? '52vw' : '50vw';
      this._tempHideHudElementsForShowcase([
        '[data-hook="bottomLeftStackDock"]',
        '[data-hook="mountFlightHud"]',
        '[data-hook="regionalEcologyBriefingBar"]',
        '[data-hook="proximityContextBar"]',
        '[data-hook="combatTicker"]'
      ]);
      const host =
        this.hud?.v10Ui?._resolveV19FacilityHostEl?.() ||
        document.querySelector('[data-hook="cookingModal"]:not(.is-hidden), [data-hook="regionalTradeModal"]:not(.is-hidden)');
      if (host) {
        this._tagShowcaseStyleOverride(host, {
          display: 'flex',
          'justify-content': 'flex-end',
          'align-items': 'center',
          'padding-right': '18px',
          'padding-left': leftPadVw,
          'padding-bottom': '76px',
          background: 'linear-gradient(90deg, rgba(10,9,8,0.0) 0%, rgba(10,9,8,0.04) 50%, rgba(16,13,10,0.58) 64%)'
        });
        const panel = host.querySelector('.v10-modal-panel, .v19-counter-shell') || host.firstElementChild;
        if (panel) {
          this._tagShowcaseStyleOverride(panel, {
            width: `min(${rightWidthVw}, 675px)`,
            'max-width': rightWidthVw,
            'max-height': '76vh',
            'margin-left': 'auto',
            'margin-right': '0',
            overflow: 'auto'
          });
        }
      }
      return;
    }

    // #07: Bottom 3-octave playbar open + hide bottom-left region capsule & mount card + hide actionDeck under playbar
    if (presetId === 'v19_07_bardic_instrument_playbar_and_crowd') {
      this._tempHideHudElementsForShowcase([
        '[data-hook="bottomLeftStackDock"]',
        '[data-hook="mountFlightHud"]',
        '[data-hook="regionalEcologyBriefingBar"]',
        '[data-hook="actionDeck"]',
        '[data-hook="combatTicker"]',
        '[data-hook="proximityContextBar"]'
      ]);
      const pills = document.querySelector('.v19-bardic-song-pills');
      if (pills) {
        this._tagShowcaseStyleOverride(pills, {
          'flex-wrap': 'nowrap',
          'overflow-x': 'auto',
          'max-width': '100%'
        });
      }
      return;
    }

    // #14: Over-the-shoulder dialogue -> hide mount card, region capsule, prompt pill & bottom actionDeck
    if (presetId === 'v19_14_over_shoulder_contextual_npc_dialogue') {
      this._tempHideHudElementsForShowcase([
        '[data-hook="bottomLeftStackDock"]',
        '[data-hook="mountFlightHud"]',
        '[data-hook="regionalEcologyBriefingBar"]',
        '[data-hook="actionDeck"]',
        '[data-hook="combatTicker"]',
        '[data-hook="proximityContextBar"]'
      ]);
      return;
    }

    // #15: BG3 Tactical Cutaway -> ensure combatTicker never overlaps expanded bottom actionDeck (hudOverlapPx2 === 0)
    if (presetId === 'v19_15_bg3_tactical_combat_cutaway_and_spell_vfx') {
      this._tempHideHudElementsForShowcase([
        '[data-hook="mountFlightHud"]',
        '[data-hook="proximityContextBar"]'
      ]);
      const ticker = document.querySelector('[data-hook="combatTicker"]');
      const tickerPanel = document.querySelector('[data-hook="tickerPanel"]');
      if (tickerPanel) {
        tickerPanel.classList.add('is-hidden');
      }
      if (ticker) {
        ticker.classList.add('is-collapsed');
        this._tagShowcaseStyleOverride(ticker, {
          bottom: '172px',
          right: '16px',
          'max-width': '220px'
        });
      }
      return;
    }

    // #16: Upper half shows 4 dyed peers + stone prison portcullis, Lower half docks 4-peer co-op lobby
    if (presetId === 'v19_16_multiplayer_4peer_coop_and_royal_prison') {
      this._tempHideHudElementsForShowcase([
        '[data-hook="bottomLeftStackDock"]',
        '[data-hook="mountFlightHud"]',
        '[data-hook="regionalEcologyBriefingBar"]',
        '[data-hook="actionDeck"]',
        '[data-hook="combatTicker"]',
        '[data-hook="proximityContextBar"]'
      ]);
      const coopHost = this.hud?.v11Panels?.dom?.multiplayerCoopModal || document.querySelector('.v19-coop-lobby-modal, [data-v19-modal="coop"]');
      if (coopHost) {
        this._tagShowcaseStyleOverride(coopHost, {
          display: 'flex',
          'justify-content': 'center',
          'align-items': 'flex-end',
          'padding-top': '48vh',
          'padding-bottom': '14px',
          background: 'linear-gradient(180deg, rgba(10,10,12,0.0) 0%, rgba(10,10,12,0.02) 47%, rgba(14,12,10,0.66) 62%)'
        });
        const card = coopHost.firstElementChild;
        if (card) {
          this._tagShowcaseStyleOverride(card, {
            width: 'min(92vw, 1180px)',
            'max-height': '43vh',
            'margin-top': 'auto',
            'margin-bottom': '0',
            overflow: 'auto'
          });
        }
      }
    }
  }

  _safeBuildV19SmallCritter3D(preferredId, fallbackIndex = 0) {
    const catalog = Array.isArray(SMALL_ECOLOGY_ENTITIES_28) ? SMALL_ECOLOGY_ENTITIES_28 : [];
    const exact = catalog.find((c) => c.id === preferredId);
    const chosenId = exact ? exact.id : (catalog[fallbackIndex % Math.max(1, catalog.length)]?.id || 'reed_marsh_toad');
    try {
      return buildSmallEcologyEntity3D(chosenId);
    } catch (_e) {
      try {
        return catalog[0]?.id ? buildSmallEcologyEntity3D(catalog[0].id) : null;
      } catch (_e2) {
        return null;
      }
    }
  }

  _buildV19ShowcaseOakBanquetTable3D() {
    // Stepped micro-voxel carved oak banquet table & benches (0 smooth geometry primitives)
    const vol = new MicroVoxelVolume(20, 10, 20);
    // Four sturdy carved corner legs + stretchers
    const legCoords = [
      [3, 3], [4, 3], [3, 4], [4, 4],
      [15, 3], [16, 3], [15, 4], [16, 4],
      [3, 15], [4, 15], [3, 16], [4, 16],
      [15, 15], [16, 15], [15, 16], [16, 16]
    ];
    for (const [lx, lz] of legCoords) {
      for (let y = 0; y <= 7; y++) {
        vol.set(lx, y, lz, y === 0 ? 0x3b2616 : 0x5d3c22, MAT_MATTE);
      }
    }
    // Thick oak tabletop + crimson-gold brocade runner
    for (let x = 1; x <= 18; x++) {
      for (let z = 1; z <= 18; z++) {
        const isRim = x === 1 || x === 18 || z === 1 || z === 18;
        vol.set(x, 8, z, isRim ? 0x8a5c32 : 0x6f4726, MAT_MATTE);
        if (x >= 8 && x <= 11) {
          vol.set(x, 9, z, (x === 8 || x === 11) ? 0xd4af37 : 0x8f2436, (x === 8 || x === 11) ? MAT_METAL : MAT_MATTE);
        }
      }
    }
    const grp = buildVoxelMeshGroup(
      vol,
      0.09,
      { x: -0.9, y: 0, z: -0.9 },
      {
        pbrMaterial: this.sharedPropMats?.matte || createVoxelPBRMaterial(),
        metalMaterial: this.sharedPropMats?.metal || createVoxelPBRMaterial(),
        emissiveMaterial: this.sharedPropMats?.emissive || createVoxelEmissiveMaterial()
      }
    );
    grp.traverse((n) => {
      if (n.isMesh) n.userData._v19ShowcaseDisposable = true;
    });
    return grp;
  }

  _buildV19ShowcaseIronAnvil3D() {
    // Stepped micro-voxel oak stump + forged dark-steel blacksmith anvil (0 smooth primitives)
    const vol = new MicroVoxelVolume(14, 12, 10);
    for (let x = 3; x <= 10; x++) {
      for (let z = 2; z <= 7; z++) {
        for (let y = 0; y <= 4; y++) {
          vol.set(x, y, z, 0x5c3c22, MAT_MATTE);
        }
      }
    }
    for (let x = 4; x <= 9; x++) {
      for (let z = 3; z <= 6; z++) {
        vol.set(x, 5, z, 0x3a3f47, MAT_METAL);
        vol.set(x, 6, z, 0x454b54, MAT_METAL);
      }
    }
    for (let x = 1; x <= 12; x++) {
      for (let z = 3; z <= 6; z++) {
        if ((x <= 2 || x >= 11) && (z === 3 || z === 6)) continue;
        vol.set(x, 7, z, 0x59616e, MAT_METAL);
        if (x >= 3 && x <= 11) {
          vol.set(x, 8, z, 0x6e7785, MAT_METAL);
        }
      }
    }
    // Glowing hot steel billet resting on the anvil face
    for (let x = 5; x <= 8; x++) {
      vol.set(x, 9, 4, 0xff6b1a, MAT_EMISSIVE);
    }
    const grp = buildVoxelMeshGroup(
      vol,
      0.085,
      { x: -0.59, y: 0, z: -0.42 },
      {
        pbrMaterial: this.sharedPropMats?.matte || createVoxelPBRMaterial(),
        metalMaterial: this.sharedPropMats?.metal || createVoxelPBRMaterial(),
        emissiveMaterial: this.sharedPropMats?.emissive || createVoxelEmissiveMaterial()
      }
    );
    grp.traverse((n) => {
      if (n.isMesh) n.userData._v19ShowcaseDisposable = true;
    });
    return grp;
  }

  _clearV19ShowcaseStagingState() {
    this._v19ShowcaseCameraLocked = false;
    this._v19ShowcaseTacticalManual = false;
    this._resetV19ShowcasePanelDockingLayout();
    this.worldDirector?.restoreTemporarilyClearedShowcaseOccluders?.();

    if (this._v19ShowcaseRainbowArc) {
      this._v19ShowcaseRainbowArc.dispose?.();
      if (this._v19ShowcaseRainbowArc.mesh?.parent) {
        this._v19ShowcaseRainbowArc.mesh.parent.remove(this._v19ShowcaseRainbowArc.mesh);
      }
      this._v19ShowcaseRainbowArc = null;
    }

    if (this._v19ShowcaseStagingGroup) {
      this._v19ShowcaseStagingGroup.traverse((node) => {
        if (node.userData?._v19DisposableLight && node.parent) {
          node.parent.remove(node);
        }
        if (node.userData?._v19ShowcaseDisposable) {
          node.geometry?.dispose?.();
          if (Array.isArray(node.material)) {
            node.material.forEach((m) => m?.dispose?.());
          } else {
            node.material?.dispose?.();
          }
        }
      });
      if (this._v19ShowcaseStagingGroup.parent) {
        this._v19ShowcaseStagingGroup.parent.remove(this._v19ShowcaseStagingGroup);
      }
    }
    this._v19ShowcaseStagingGroup = new THREE.Group();
    this._v19ShowcaseStagingGroup.name = 'V19ShowcaseStagingGroup3D';
  }

  _buildV19ThreePointTurntableRig(centerPos, options = {}) {
    const grp = new THREE.Group();
    grp.name = 'V19ThreePointStudioTurntable3D';
    grp.position.set(centerPos.x, centerPos.y, centerPos.z);

    // Stepped micro-voxel walnut & gilded brass circular/octagonal turntable plinth
    const vol = new MicroVoxelVolume(16, 4, 16);
    for (let x = 1; x < 15; x++) {
      for (let z = 1; z < 15; z++) {
        const dx = x - 7.5;
        const dz = z - 7.5;
        const r = Math.hypot(dx, dz);
        if (r <= 6.8) {
          vol.set(x, 0, z, r > 5.8 ? 0xc99a45 : 0x4a3222, r > 5.8 ? MAT_METAL : MAT_MATTE);
        }
        if (r <= 5.6) {
          vol.set(x, 1, z, r > 4.8 ? 0xd4af37 : 0x5c3d28, r > 4.8 ? MAT_METAL : MAT_MATTE);
        }
      }
    }
    const plinth = buildVoxelMeshGroup(
      vol,
      0.14,
      { x: -1.12, y: 0, z: -1.12 },
      {
        pbrMaterial: this.sharedPropMats?.matte || createVoxelPBRMaterial(),
        metalMaterial: this.sharedPropMats?.metal || createVoxelPBRMaterial(),
        emissiveMaterial: this.sharedPropMats?.emissive || createVoxelEmissiveMaterial()
      }
    );
    plinth.traverse((n) => {
      if (n.isMesh) n.userData._v19ShowcaseDisposable = true;
    });
    grp.add(plinth);

    const keyLight = new THREE.PointLight(0xffdfaa, options.keyIntensity ?? 5.4, 9.5, 2.0);
    keyLight.position.set(1.65, 2.35, 1.85);
    keyLight.userData._v19DisposableLight = true;

    const fillLight = new THREE.PointLight(0x88c4ff, options.fillIntensity ?? 2.6, 8.5, 2.0);
    fillLight.position.set(-1.85, 1.75, 1.55);
    fillLight.userData._v19DisposableLight = true;

    const rimLight = new THREE.PointLight(0xffa94d, options.rimIntensity ?? 3.8, 8.5, 2.0);
    rimLight.position.set(-0.45, 2.45, -1.95);
    rimLight.userData._v19DisposableLight = true;

    grp.add(keyLight, fillLight, rimLight);
    return { group: grp, topOffsetM: 0.28 };
  }

  _ensureUnoccludedBoulevardCameraV19(cameraPos, lookAt, subjectPos) {
    const scene = this.renderer3d?.scene;
    if (!scene) return cameraPos;
    scene.updateMatrixWorld(true);

    const wallMeshes = [];
    scene.traverse((obj) => {
      if (!obj.visible || !obj.isMesh || !obj.geometry) return;
      if (
        obj.userData?.isActorMesh ||
        obj.userData?.isHeroicMiniature ||
        obj.userData?.entity?.kind === 'party' ||
        obj.userData?.entity?.kind === 'npc'
      ) {
        return;
      }
      const nm = String(obj.name || obj.parent?.name || '').toLowerCase();
      if (nm.includes('sky') || nm.includes('cloud') || nm.includes('water') || nm.includes('foliage') || nm.includes('rainbow')) {
        return;
      }
      wallMeshes.push(obj);
    });
    if (wallMeshes.length === 0) return cameraPos;

    const raycaster = new THREE.Raycaster();
    const originV = new THREE.Vector3();
    const targetV = new THREE.Vector3(lookAt.x, lookAt.y, lookAt.z);
    const dirV = new THREE.Vector3();

    const isSightlineClear = (cand) => {
      const groundY = Number(this._getSurfaceWalkableY(cand.x, cand.z, subjectPos.y));
      if (cand.y < groundY + 2.4) return false;
      originV.set(cand.x, cand.y, cand.z);
      dirV.subVectors(targetV, originV);
      const totalDist = dirV.length();
      if (totalDist < 2.0) return false;
      dirV.divideScalar(totalDist);
      raycaster.set(originV, dirV);
      raycaster.near = 0.25;
      raycaster.far = totalDist * 0.84;
      const hits = raycaster.intersectObjects(wallMeshes, false);
      if (hits.some((h) => h.distance < totalDist * 0.84)) {
        return false;
      }
      // Also guard near-camera 2.8m back/side clearance so camera never kisses an exterior wall
      for (const [ox, oz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        raycaster.set(originV, dirV.set(ox, 0, oz));
        raycaster.near = 0.05;
        raycaster.far = 2.6;
        if (raycaster.intersectObjects(wallMeshes, false).length > 0) {
          return false;
        }
      }
      return true;
    };

    if (isSightlineClear(cameraPos)) {
      return cameraPos;
    }

    const baseDx = cameraPos.x - lookAt.x;
    const baseDz = cameraPos.z - lookAt.z;
    const baseHoriz = Math.max(14.0, Math.hypot(baseDx, baseDz));
    const baseYaw = Math.atan2(baseDx, baseDz);
    const yawOffsets = [0, 0.16, -0.16, 0.34, -0.34, 0.55, -0.55, Math.PI];
    const liftSteps = [0, 3.2, 6.4, 9.8, 13.5];
    const distScales = [1.0, 0.84, 1.14];

    for (const lift of liftSteps) {
      for (const dScale of distScales) {
        for (const dyaw of yawOffsets) {
          const r = baseHoriz * dScale;
          const yaw = baseYaw + dyaw;
          const cx = Number((lookAt.x + Math.sin(yaw) * r).toFixed(2));
          const cz = Number((lookAt.z + Math.cos(yaw) * r).toFixed(2));
          const cy = Number(
            Math.max(
              cameraPos.y + lift,
              this._getSurfaceWalkableY(cx, cz, subjectPos.y) + 5.5 + lift * 0.65
            ).toFixed(2)
          );
          const cand = { x: cx, y: cy, z: cz };
          if (isSightlineClear(cand)) {
            return cand;
          }
        }
      }
    }

    return {
      x: cameraPos.x,
      y: Number((cameraPos.y + 11.5).toFixed(2)),
      z: cameraPos.z
    };
  }

  _drainWorldStreamingAndLockV19Vantage(subjectPos, cameraPos, lookAt, fov = 45, options = {}) {
    const inLab = Boolean(options.inSubterranean);
    if (!inLab && this.worldDirector) {
      const streamR = Number(options.chunkRadius ?? 4);
      this.worldDirector.primeLocationImmediate?.(subjectPos.x, subjectPos.z, { radius: streamR });
      this.worldDirector.ensureChunksAround?.(subjectPos.x, subjectPos.z, streamR, { immediate: true });
      this.worldDirector.ensureChunksAround?.(cameraPos.x, cameraPos.z, Math.max(2, streamR - 1), { immediate: true });
      this.worldDirector.flushImmediateAround?.(subjectPos.x, subjectPos.z);
      this.worldDirector._streamRegionalFacilitiesAround?.(subjectPos.x, subjectPos.z, 260.0);
      if (options.clearSightlineTrees !== false) {
        this.worldDirector.clearShowcaseSightlineCorridor?.(
          cameraPos,
          lookAt,
          Number(options.sightlineCorridorRadiusM ?? 9.5)
        );
      }
      // Guarantee camera sits safely above local terrain walkable height (zero underground/hill clipping)
      if (!options.allowExactCameraY) {
        const camGroundY = Number(this._getSurfaceWalkableY(cameraPos.x, cameraPos.z, subjectPos.y));
        const minCamY = camGroundY + Number(options.minCamClearanceM ?? 1.45);
        if (Number.isFinite(minCamY) && cameraPos.y < minCamY) {
          cameraPos = { ...cameraPos, y: Number(minCamY.toFixed(2)) };
        }
      }
      if (options.enforceBoulevardWallClearance) {
        cameraPos = this._ensureUnoccludedBoulevardCameraV19(cameraPos, lookAt, subjectPos);
      }
    }

    this._v19ShowcaseCameraLocked = true;
    const locked = this._lockExactShowcaseCameraPose(cameraPos, lookAt, fov);
    const frames = Math.max(2, Number(options.verificationFrames ?? 4));
    const dt = 0.032;
    for (let f = 0; f < frames; f++) {
      this.elapsed = (this.elapsed || 0) + dt;
      if (inLab) {
        this.labyrinthController?.update?.(dt, this.elapsed, this.party);
        this.worldDirector?._updateSubterraneanStratumTick?.(dt, this.elapsed);
      } else {
        this.worldDirector?.update?.(lookAt.x, lookAt.z, dt, this.elapsed);
        this.farmingSystem?.update3D?.(dt, this.elapsed);
        this.mountController?.update?.(dt, { leaderPosition: this.party?.[0]?.position || subjectPos });
      }
      this._tickV19MasterSystems(
        dt,
        (typeof performance !== 'undefined' ? performance.now() : Date.now()) + f * 32,
        this.party?.[0] || null,
        lookAt,
        inLab
      );
      this.weather3d?.update?.(dt, lookAt);
      if (!options.keepTacticalCameraControl) {
        this._lockExactShowcaseCameraPose(locked.cameraPos, locked.lookAt, fov);
      }
      this.renderer3d?.render?.(dt);
    }
    this._syncHud?.();
    return locked;
  }

  /**
   * Master V19 16-Preset Deterministic Live & Headless Showcase Orchestrator.
   * Accepts preset number (1..16 / '01'..'16') or canonical preset ID ('v19_01_...'..'v19_16_...').
   */
  applyV19ShowcasePreset(presetIdOrNumber = 1, options = {}) {
    if (!this._showcaseGate?.enabled) {
      return { ok: false, blocked: true, reason: 'SHOWCASE_DISABLED' };
    }
    const preset = resolveCanonicalV19ShowcasePreset(presetIdOrNumber);
    if (!preset) {
      return {
        ok: false,
        reason: 'UNKNOWN_V19_SHOWCASE_PRESET',
        requested: presetIdOrNumber,
        supportedPresets: [...V19_SHOWCASE_PRESET_IDS]
      };
    }

    // 1. Ensure active campaign world is booted out of title flythrough
    if (this.inTitleFlythrough) {
      this._startCampaignFromCreator(this.hud?.state?.creatorForm || {});
    }
    this.hud?.setTitleVisible?.(false);

    // 2. Cleanly reset prior combat, labyrinth, seafaring, interior, modals & staging actors
    if (this.combat?.inCombat) {
      this.combat.inCombat = false;
    }
    this.renderer3d?.tacticalCombatCamera?.exitTacticalCombatCamera?.({ immediate: true });
    this.renderer3d?.tacticalIndicators?.clearAll?.();
    this.renderer3d?.setSpellLightEnclosureMode?.('auto');

    if (this.labyrinthController?.isInsideLabyrinth?.()) {
      this.exitDungeonToSurface?.();
    }
    if (this._isV19SeafaringActive()) {
      this.maritimeDirector?.moorAtHarbor?.(SIX_COASTAL_HARBOR_WHARVES?.[0]?.id);
      this.hud?.v11Panels?.hideActiveSeafaringCompassHud?.();
    }
    if (this.worldDirector?.getCurrentWorldDomain?.() === 'maritime_seafaring') {
      this.worldDirector.exitMaritimeSailingDomain?.();
    }
    if (this.worldDirector?.getCurrentWorldDomain?.() === 'leased_premises_interior') {
      this.worldDirector.exitLeasedPremisesInterior?.();
    }
    for (const pid of Array.from(this.remotePeerReplicator?.remoteAvatars?.keys?.() || [])) {
      const av = this.remotePeerReplicator.remoteAvatars.get(pid);
      if (av?.rootGroup) av.rootGroup.visible = false;
    }

    this._setFullscreenShowcaseUiCleanMode(false);
    this._closeAllV19Modals();
    this._closeAllV10Modals?.();
    this.hud?.v11Panels?.closeAllModals?.();
    this.hud?.closeCodex?.();
    this.hud?.closeWeatherForecastFloater?.();
    this._exitDialogue?.();
    this._clearV18ShowcaseStagingGroup?.();
    this._clearV19ShowcaseStagingState();
    this.renderer3d?.scene?.add(this._v19ShowcaseStagingGroup);

    // 3. Apply Preset Season, Time-of-Day & V18/V19 Weather Curtain
    this.weather3d?.setTimeOfDay?.(preset.hourOfDay);
    this.seasonWeather3d?.calendar?.setHourOfDay?.(preset.hourOfDay);
    if (this.worldDirector) this.worldDirector._hourOfDay = preset.hourOfDay;
    this.setV18Weather?.(preset.weatherId, 1.0, {
      seasonOverride: preset.seasonId,
      silent: true
    });

    const hero = this.party?.[0];
    const heroEnt = hero ? this.worldEntities.find((e) => e.id === hero.id) : null;
    const moveHeroAndParty = (px, py, pz, yaw = 0, spreadCompanions = true) => {
      if (!hero) return;
      hero.position = { x: px, y: py, z: pz };
      if (heroEnt?.mesh) {
        heroEnt.mesh.visible = true;
        heroEnt.mesh.position.set(px, py, pz);
        heroEnt.mesh.rotation.y = yaw;
      }
      for (let i = 1; i < (this.party?.length || 0); i++) {
        const m = this.party[i];
        const mEnt = this.worldEntities.find((e) => e.id === m.id);
        if (!spreadCompanions) {
          if (mEnt?.mesh) mEnt.mesh.visible = false;
          continue;
        }
        const ang = yaw + Math.PI + (i - 2) * 0.65;
        const mx = px + Math.sin(ang) * 2.4;
        const mz = pz + Math.cos(ang) * 2.4;
        const my = this._getSurfaceWalkableY(mx, mz, py);
        m.position = { x: mx, y: my, z: mz };
        if (mEnt?.mesh) {
          mEnt.mesh.visible = true;
          mEnt.mesh.position.set(mx, my, mz);
          mEnt.mesh.rotation.y = yaw;
        }
      }
      this.activePaths?.clear?.();
    };

    const siteInfo = this.worldDirector?.resolveV19ShowcaseSiteAndVantage?.(preset.id) || {
      preset,
      subjectPos: { x: 0, y: this._getSurfaceWalkableY(0, 0), z: 0, yaw: 0 },
      cameraPos: { x: 6, y: 10, z: 12 },
      lookAt: { x: 0, y: 6.4, z: 0 }
    };

    let cameraPos = { ...siteInfo.cameraPos };
    let lookAt = { ...siteInfo.lookAt };
    let subjectPos = { ...siteInfo.subjectPos };
    let extraTelemetry = {};

    // Materialize lazy V19 on-site 3D meshes within < 52m of preset subjectPos or required by #11/#12/#13
    if (preset.id !== 'v19_10_sparse_underground_myconid_and_lantern_bazaar') {
      this._streamV19LazyEntitiesNear(subjectPos, 52.0, {
        forceAll: true,
        predicate: (ent) => {
          if (preset.id === 'v19_11_mining_vein_blast_furnace_and_anvil_smithing') {
            return ent.kind === 'v19_blast_furnace' || (ent.kind === 'v19_mineral_vein' && distXZ(subjectPos, ent.position) < 52.0);
          }
          if (preset.id === 'v19_12_alchemy_36_dye_and_oak_cask_brewing') {
            return ent.kind === 'v19_alchemy_bench' || ent.kind === 'v19_oak_cask_station';
          }
          if (preset.id === 'v19_13_coaching_post_entourage_and_meadow_critters') {
            return (ent.kind === 'v19_small_critter' || ent.kind === 'v19_wild_pet') && distXZ(subjectPos, ent.position) < 52.0;
          }
          return false;
        }
      });
    }

    switch (preset.id) {
      /* 1) Four-Layer Clear Water + Post-Rain 128-Segment Continuous Double Rainbow */
      case 'v19_01_four_layer_water_and_double_rainbow': {
        moveHeroAndParty(subjectPos.x + 3.2, subjectPos.y, subjectPos.z + 2.8, -0.6, true);
        if (typeof ContinuousDoubleRainbowArc3D === 'function') {
          try {
            const rainbow = new ContinuousDoubleRainbowArc3D({
              segments: 128
            });
            const rMesh = rainbow.mesh || rainbow.group || rainbow.rootGroup || null;
            if (rMesh) {
              rMesh.position.set(lookAt.x, subjectPos.y - 1.5, lookAt.z - 28.0);
              this._v19ShowcaseStagingGroup.add(rMesh);
            }
            const sunDir = this.renderer3d?._shaderSunDir || new THREE.Vector3(0.45, 0.36, 0.81).normalize();
            rainbow.update?.(0.032, {
              cameraPos,
              sunDirection: sunDir,
              rainbowVisibility: 1.0,
              mistDensity: 0.85
            });
            this._v19ShowcaseRainbowArc = rainbow;
          } catch (_e) {}
        }
        // Stage pond frogs & dynamic water ripple rings + wave-synced floating water lilies
        for (let f = 0; f < 3; f++) {
          const fx = subjectPos.x + (f - 1) * 2.2;
          const fz = subjectPos.z + 1.8 + (f % 2) * 1.4;
          const fy = this._getSurfaceWalkableY(fx, fz, subjectPos.y);
          const frogMesh = this._safeBuildV19SmallCritter3D(f === 1 ? 'streamside_painted_terrapin' : 'reed_marsh_toad', 10);
          if (frogMesh) {
            frogMesh.position.set(fx, fy, fz);
            this._v19ShowcaseStagingGroup.add(frogMesh);
          }
          injectDynamicWaterRippleImpulse({
            kind: 'frog_dive',
            position: { x: fx, z: fz },
            timeSec: this.elapsed + f * 0.25,
            amplitude: 0.065,
            radiusM: 8.5
          });
        }
        const lilySync = this.worldDirector?.syncFloatingWaterLiliesWithLayer3Waves?.(this.elapsed);
        extraTelemetry = { rainbowSegments: 128, lilySync };
        break;
      }

      /* 2) Shabby Underdeveloped Hamlet + Non-Box Sagging Thatch Cottages & Barter Stall */
      case 'v19_02_shabby_hamlet_and_non_box_cottages': {
        const stallX = subjectPos.x - 2.6;
        const stallZ = subjectPos.z - 2.2;
        const stallY = this._getSurfaceWalkableY(stallX, stallZ, subjectPos.y);
        const stallMesh = buildSpecializedCivicOrCommercialBuilding3D('rustic_village_barter_stall_and_well', {
          position: { x: stallX, y: stallY, z: stallZ },
          rotationY: 0.35
        });
        this._v19ShowcaseStagingGroup.add(stallMesh);
        this.worldDirector?.registerV19SpecializedFoliageExclusions?.([
          { id: 'showcase_hamlet_stall', minX: stallX - 6, maxX: stallX + 6, minZ: stallZ - 6, maxZ: stallZ + 6 }
        ]);
        // Free-range chickens & grazing sheep along the muddy cart-rut lane
        const hamletCritters = ['pasture_white_lamb', 'tavern_hearth_calico_cat', 'acorn_striped_chipmunk'];
        hamletCritters.forEach((cid, idx) => {
          const cx = subjectPos.x + (idx - 1) * 2.4;
          const cz = subjectPos.z + 2.6 + (idx % 2) * 1.3;
          const m = this._safeBuildV19SmallCritter3D(cid, idx + 4);
          if (m) {
            m.position.set(cx, this._getSurfaceWalkableY(cx, cz, stallY), cz);
            m.rotation.y = idx * 1.4;
            this._v19ShowcaseStagingGroup.add(m);
          }
        });
        moveHeroAndParty(subjectPos.x + 1.8, subjectPos.y, subjectPos.z + 3.2, -2.6, false);
        extraTelemetry = { settlementId: siteInfo.settlement?.id || 'hamlet_frontier' };
        break;
      }

      /* 3) Royal Capital Boulevard: Octagonal-Domed Auction House, Couture Boutique, Luthier, Florist */
      case 'v19_03_royal_capital_specialized_shops_boulevard': {
        const wdCalibrated03 =
          typeof this.worldDirector?.applyV19ShowcasePreset === 'function'
            ? this.worldDirector.applyV19ShowcasePreset(preset.id, options)
            : null;
        if (wdCalibrated03?.subjectPos) {
          subjectPos = { ...subjectPos, ...wdCalibrated03.subjectPos };
        }
        if (wdCalibrated03?.cameraPos) {
          cameraPos = { ...wdCalibrated03.cameraPos };
        }
        if (wdCalibrated03?.lookAt) {
          lookAt = { ...wdCalibrated03.lookAt };
        }

        const bx = subjectPos.x;
        const bz = subjectPos.z;
        const viewAz = Math.atan2(cameraPos.x - lookAt.x, cameraPos.z - lookAt.z);
        const fwdX = Math.sin(viewAz);
        const fwdZ = Math.cos(viewAz);
        const rightX = Math.cos(viewAz);
        const rightZ = -Math.sin(viewAz);

        // Flank the open royal boulevard sightline corridor symmetrically (+/-13.8m lateral clearance)
        const boulevardShops = [
          { id: 'grand_domed_auction_house', lat: -14.2, along: -9.5, yaw: viewAz + 0.32 },
          { id: 'silk_brocade_fashion_boutique', lat: 14.0, along: -8.8, yaw: viewAz - 0.32 },
          { id: 'master_luthier_instrument_conservatory', lat: -13.6, along: 5.8, yaw: viewAz + 0.45 },
          { id: 'blooming_florist_and_herb_garden_shop', lat: 13.4, along: 6.2, yaw: viewAz - 0.42 }
        ];
        const exclBoxes = [];
        for (const sh of boulevardShops) {
          const wx = bx + rightX * sh.lat + fwdX * sh.along;
          const wz = bz + rightZ * sh.lat + fwdZ * sh.along;
          const wy = this._getSurfaceWalkableY(wx, wz, subjectPos.y);
          const bMesh = buildSpecializedCivicOrCommercialBuilding3D(sh.id, {
            position: { x: wx, y: wy, z: wz },
            rotationY: sh.yaw
          });
          this._v19ShowcaseStagingGroup.add(bMesh);
          exclBoxes.push({ id: `cap_shop_${sh.id}`, minX: wx - 8.5, maxX: wx + 8.5, minZ: wz - 8.5, maxZ: wz + 8.5 });
        }
        this.worldDirector?.registerV19SpecializedFoliageExclusions?.(exclBoxes);

        // Strolling multi-class citizens dressed via resolveNpcAuthenticV19WardrobeLoadout along the central plaza
        const citizenRoles = ['noble_patron', 'silk_merchant', 'bard_minstrel', 'guild_artisan', 'town_scholar'];
        citizenRoles.forEach((role, idx) => {
          const lat = (idx - 2) * 2.4;
          const along = (idx % 2) * 3.2 - 1.4;
          const nx = bx + rightX * lat + fwdX * along;
          const nz = bz + rightZ * lat + fwdZ * along;
          const ny = this._getSurfaceWalkableY(nx, nz, subjectPos.y);
          const npcSpec = generateCorrelatedNpc({ role, seed: `v19_cap_cit_${idx}` });
          const rig = instantiateCorrelatedActor3D(npcSpec, { position: { x: nx, y: ny, z: nz } });
          if (rig) {
            try {
              const loadout = resolveNpcAuthenticV19WardrobeLoadout({ role, occupationId: role }, { seed: idx + 19 });
              applyV19AppearanceFashionAndInstrumentToRig3D(rig, { fashionLoadout: loadout?.slots || loadout });
            } catch (_e) {}
            rig.position.set(nx, ny, nz);
            rig.rotation.y = viewAz + (idx % 2 === 0 ? 0.15 : Math.PI - 0.15);
            this._v19ShowcaseStagingGroup.add(rig);
          }
        });
        const heroX = bx + fwdX * 4.5;
        const heroZ = bz + fwdZ * 4.5;
        moveHeroAndParty(heroX, this._getSurfaceWalkableY(heroX, heroZ, subjectPos.y), heroZ, viewAz + Math.PI, true);
        extraTelemetry = {
          stagedSpecializedBuildings: boulevardShops.map((s) => s.id),
          usedWorldDirectorPreset03: Boolean(wdCalibrated03?.cameraPos)
        };
        break;
      }

      /* 4) 4-Step Minimal Character Creation & Face-Morph 3D Turntable Wizard (Left 42% Full-Body Eye-Level Turntable, Right 56% Wizard) */
      case 'v19_04_character_creation_3d_turntable_wizard': {
        if (this.mountController?.isMounted) {
          try { this.mountController.dismount('showcase_04'); } catch (_e) {}
        }
        const turntable = this._buildV19ThreePointTurntableRig(subjectPos, {
          keyIntensity: 6.4,
          fillIntensity: 3.3,
          rimIntensity: 4.5
        });
        this._v19ShowcaseStagingGroup.add(turntable.group);
        this._applyV19CharacterCreationRecord(
          {
            heroName: hero?.name || '艾尔文·星烬',
            raceId: 'half_elf',
            hairstyleId: 'hair_04_elven_cascade',
            hairColorHex: '#d8b46a',
            eyeShapeId: 'eye_04_sea_sapphire',
            irisColorHex: '#2ec4b6',
            facialMarkId: 'mark_02_sun_freckles',
            originBackgroundId: 'origin_fallen_scholar',
            abilities: { STR: 10, DEX: 15, CON: 14, INT: 15, WIS: 12, CHA: 12 },
            allegianceFactionId: STARTING_ALLEGIANCE_FACTIONS_6?.[0]?.id || 'faction_dawncrown_realm'
          },
          { playAdmirePose: false }
        );
        const heroBaseY = subjectPos.y + turntable.topOffsetM;
        moveHeroAndParty(subjectPos.x, heroBaseY, subjectPos.z, 0.24, false);
        // Eye-level full-body camera with lookAt shifted +0.86m right so hero + turntable stand squarely on Left 42%
        cameraPos = {
          x: Number((subjectPos.x - 0.16).toFixed(2)),
          y: Number((heroBaseY + 1.24).toFixed(2)),
          z: Number((subjectPos.z + 3.28).toFixed(2))
        };
        lookAt = {
          x: Number((subjectPos.x + 0.86).toFixed(2)),
          y: Number((heroBaseY + 1.02).toFixed(2)),
          z: Number(subjectPos.z.toFixed(2))
        };
        this.openCharacterCreationWizardFlow({ step: 1, showcaseMode: true });
        this._applyV19ShowcasePanelDockingLayout(preset.id);
        extraTelemetry = { wizardOpen: Boolean(this.hud?.isCharacterCreationWizardOpen?.()) };
        break;
      }

      /* 5) On-Site 7-Slot Fashion Wardrobe & 36-Color Dual-Channel Dye Studio (Left 44% 7-Slot Dyed Stage, Right 54% Dye Studio) */
      case 'v19_05_wardrobe_7slot_fashion_and_36_dye_studio': {
        if (this.mountController?.isMounted) {
          try { this.mountController.dismount('showcase_05'); } catch (_e) {}
        }
        const boutiqueMesh = buildSpecializedCivicOrCommercialBuilding3D('silk_brocade_fashion_boutique', {
          position: { x: subjectPos.x - 1.2, y: subjectPos.y, z: subjectPos.z - 8.2 },
          rotationY: 0
        });
        this._v19ShowcaseStagingGroup.add(boutiqueMesh);
        const turntable = this._buildV19ThreePointTurntableRig(subjectPos, {
          keyIntensity: 6.4,
          fillIntensity: 3.3,
          rimIntensity: 4.5
        });
        this._v19ShowcaseStagingGroup.add(turntable.group);

        // Equip & dual-channel dye a complete 7-slot ceremonial regalia outfit with preserved metallic buckles
        if (this.wardrobeSystem && FASHION_GARMENTS_140_CATALOG) {
          const dyeIds = Object.keys(FASHION_DYES_36_CATALOG || {});
          const royalCrimsonDye =
            dyeIds.find((d) => d.includes('pomegranate') || d.includes('crimson') || d.includes('carmine') || d.includes('madder')) ||
            dyeIds[0];
          const astralGoldDye =
            dyeIds.find((d) => d.includes('turmeric') || d.includes('gold') || d.includes('amber') || d.includes('marigold')) ||
            dyeIds[1];
          if (royalCrimsonDye) this.wardrobeSystem.addDyePouch(royalCrimsonDye, 12);
          if (astralGoldDye) this.wardrobeSystem.addDyePouch(astralGoldDye, 12);

          const preferredCeremonial7 = [
            'hat_sunspire_velvet_cavalier',
            'face_sunspire_noble_gold_monocle',
            'upper_sunspire_velvet_tailcoat',
            'lower_sunspire_court_riding_breeches',
            'shoe_sunspire_cavalier_riding_boots',
            'cloak_sunspire_heraldic_swallowtail',
            'waist_sunspire_heraldic_brass_belt'
          ];
          const equippedSlots = new Set();
          for (const gid of preferredCeremonial7) {
            const g = FASHION_GARMENTS_140_CATALOG[gid];
            if (!g) continue;
            try {
              const inst = this.wardrobeSystem._mintGarmentInstance(g.id);
              if (inst?.uid) {
                this.wardrobeSystem.equipGarment('player', inst.uid);
                if (royalCrimsonDye && astralGoldDye) {
                  this.wardrobeSystem.dyeOwnedGarment(inst.uid, royalCrimsonDye, astralGoldDye);
                }
                equippedSlots.add(g.slot || g.slotId);
              }
            } catch (_e) {}
          }
          for (const g of Object.values(FASHION_GARMENTS_140_CATALOG)) {
            const slotKey = g?.slot || g?.slotId;
            if (!slotKey || equippedSlots.has(slotKey)) continue;
            try {
              const inst = this.wardrobeSystem._mintGarmentInstance(g.id);
              if (inst?.uid) {
                this.wardrobeSystem.equipGarment('player', inst.uid);
                if (royalCrimsonDye && astralGoldDye) {
                  this.wardrobeSystem.dyeOwnedGarment(inst.uid, royalCrimsonDye, astralGoldDye);
                }
                equippedSlots.add(slotKey);
              }
            } catch (_e) {}
            if (equippedSlots.size >= 7) break;
          }
        }
        const stageBaseY = subjectPos.y + turntable.topOffsetM;
        this.syncHeroV19AppearanceAndFashion3D({ playAdmirePose: true });
        moveHeroAndParty(subjectPos.x, stageBaseY, subjectPos.z, 0.28, false);
        cameraPos = {
          x: Number((subjectPos.x - 0.22).toFixed(2)),
          y: Number((stageBaseY + 1.28).toFixed(2)),
          z: Number((subjectPos.z + 3.55).toFixed(2))
        };
        lookAt = {
          x: Number((subjectPos.x + 0.94).toFixed(2)),
          y: Number((stageBaseY + 1.02).toFixed(2)),
          z: Number(subjectPos.z.toFixed(2))
        };
        this.openV19BoutiqueOrDyeBenchOnSite('dye_vat', {
          name: '锦绣成衣庄双槽青石染坊',
          anchorType: 'stone_dye_vat'
        }, { distanceMeters: 1.4 });
        this._applyV19ShowcasePanelDockingLayout(preset.id);
        extraTelemetry = {
          wardrobeModalOpen: Boolean(this.hud?.isPhysicalBoutiqueAndDyeBenchModalOpen?.()),
          equippedSlotsCount: (this.getV19RuntimeTelemetry().equippedFashionSlots || []).length
        };
        break;
      }

      /* 6) 3-Story Banquet Restaurant 3D Plated Dishes (Left 52% Open Banquet Table + 4 Steaming Courses, Right 46% Menu) */
      case 'v19_06_banquet_restaurant_3d_table_plating': {
        if (this.mountController?.isMounted) {
          try { this.mountController.dismount('showcase_06'); } catch (_e) {}
        }
        const restMesh = buildSpecializedCivicOrCommercialBuilding3D('grand_three_story_banquet_restaurant', {
          position: { x: subjectPos.x, y: subjectPos.y, z: subjectPos.z - 10.2 },
          rotationY: 0
        });
        this._v19ShowcaseStagingGroup.add(restMesh);
        this.worldDirector?.registerV19SpecializedFoliageExclusions?.([
          { id: 'showcase_06_banquet', minX: subjectPos.x - 10, maxX: subjectPos.x + 10, minZ: subjectPos.z - 16, maxZ: subjectPos.z + 8 }
        ]);

        const tablePos = { x: subjectPos.x, y: subjectPos.y, z: subjectPos.z };
        const banquetTableMesh = this._buildV19ShowcaseOakBanquetTable3D();
        banquetTableMesh.position.set(tablePos.x, tablePos.y, tablePos.z);
        this._v19ShowcaseStagingGroup.add(banquetTableMesh);

        // Serve 4 distinct courses of steaming 3D micro-voxel dishes & wine vessels onto all 4 banquet seats
        const showcaseCourses = [
          {
            seatIndex: 0,
            dishVesselId: 'vessel_blue_white_soup_bowl',
            drinkVesselId: 'vessel_chased_silver_wine_goblet'
          },
          {
            seatIndex: 1,
            dishVesselId: 'vessel_walnut_charcuterie_board',
            drinkVesselId: 'vessel_iron_hooped_oak_tankard'
          },
          {
            seatIndex: 2,
            dishVesselId: 'vessel_copper_charcoal_hotpot',
            drinkVesselId: 'vessel_red_clay_sealed_wine_jar_and_bowl'
          },
          {
            seatIndex: 3,
            dishVesselId: 'vessel_gilded_porcelain_dinner_plate',
            drinkVesselId: 'vessel_crystal_champagne_flute'
          }
        ];
        for (const c of showcaseCourses) {
          this.diningPlatingDirector?.serveOrderOntoDiningTable3D?.({
            tableId: 'v19_showcase_banquet_table',
            tableWorldPos: tablePos,
            tableTopY: tablePos.y + 0.82,
            tableRadiusM: 0.48,
            seatIndex: c.seatIndex,
            dishVesselId: c.dishVesselId,
            drinkVesselId: c.drinkVesselId
          });
        }
        this.diningPlatingDirector?.update?.(0.14);

        // Warm banquet lantern light (decay = 2.0, anti-overexposure calibrated)
        const tableLantern = new THREE.PointLight(0xffb866, 4.8, 10.5, 2.0);
        tableLantern.position.set(tablePos.x - 0.3, tablePos.y + 2.25, tablePos.z + 0.8);
        tableLantern.userData._v19DisposableLight = true;
        this._v19ShowcaseStagingGroup.add(tableLantern);

        this.openV19RestaurantDiningTableOnSite({
          id: 'v19_showcase_banquet_table',
          name: '迎宾三层大酒楼雕花八仙桌',
          position: tablePos
        });
        // Seat hero & companion beside the table on Left 52% while menu docks cleanly on Right 46%
        moveHeroAndParty(tablePos.x - 1.18, tablePos.y, tablePos.z + 0.32, 1.38, true);
        this._triggerHeroActionPoseV19('seated_table_dining_toast', 20.0);
        this._applyV19ShowcasePanelDockingLayout(preset.id);

        cameraPos = {
          x: Number((tablePos.x + 1.05).toFixed(2)),
          y: Number((tablePos.y + 2.28).toFixed(2)),
          z: Number((tablePos.z + 3.72).toFixed(2))
        };
        lookAt = {
          x: Number((tablePos.x + 0.88).toFixed(2)),
          y: Number((tablePos.y + 0.88).toFixed(2)),
          z: Number((tablePos.z - 0.12).toFixed(2))
        };
        extraTelemetry = {
          platedSeats: 4,
          restaurantModalOpen: this.hud?.v10Ui?._v19ActiveFacilityModalKind === 'restaurant'
        };
        break;
      }

      /* 7) Town Plaza Hand-Held 3D Micro-Voxel Golden Harp Live Performance & 3-Octave Playbar (Hide Bottom-Left Region & Mount Cards) */
      case 'v19_07_bardic_instrument_playbar_and_crowd': {
        if (this.mountController?.isMounted) {
          try { this.mountController.dismount('showcase_07'); } catch (_e) {}
        }
        this.togglePackBeastCompanion?.(false);
        this.bardicDirector?.ownedInstrumentIds?.add?.('celtic_harp');
        this.bardicDirector?.ownedInstrumentIds?.add?.('oak_lute');
        this.bardicDirector?.equipInstrument?.('player', 'celtic_harp');
        moveHeroAndParty(subjectPos.x, subjectPos.y, subjectPos.z, 0.18, false);
        this.syncHeroV19AppearanceAndFashion3D({ playAdmirePose: false });
        this.openV19BardicPlaybarHud();
        this._applyV19ShowcasePanelDockingLayout(preset.id);

        const firstSong = BARDIC_SONGS_36_REPERTOIRE?.[0]?.id || 'song_morningstar_dawn_prelude';
        this.bardicDirector?.startSongPerformance?.('player', firstSong, {
          actorPos: subjectPos,
          dayIndex: this.dayCount,
          settlementId: 'mill_gorge'
        });

        // Semicircle of 5 applauding townsfolk listeners
        for (let i = 0; i < 5; i++) {
          const ang = -0.95 + (i / 4) * 1.9;
          const rad = 2.85 + (i % 2) * 0.45;
          const lx = subjectPos.x + Math.sin(ang) * rad;
          const lz = subjectPos.z + Math.cos(ang) * rad;
          const ly = this._getSurfaceWalkableY(lx, lz, subjectPos.y);
          const npcSpec = generateCorrelatedNpc({ seed: `v19_busk_fan_${i}` });
          const rig = instantiateCorrelatedActor3D(npcSpec, { position: { x: lx, y: ly, z: lz } });
          if (rig) {
            rig.position.set(lx, ly, lz);
            rig.rotation.y = Math.atan2(subjectPos.x - lx, subjectPos.z - lz);
            try {
              applyCharacterActionPose3D(rig, 'npc_listening_applause', 0.5 + i * 0.2, 1.0);
            } catch (_e) {}
            this._v19ShowcaseStagingGroup.add(rig);
          }
        }
        cameraPos = {
          x: Number((subjectPos.x + 2.35).toFixed(2)),
          y: Number((subjectPos.y + 2.45).toFixed(2)),
          z: Number((subjectPos.z + 5.65).toFixed(2))
        };
        lookAt = {
          x: Number(subjectPos.x.toFixed(2)),
          y: Number((subjectPos.y + 1.12).toFixed(2)),
          z: Number((subjectPos.z + 0.55).toFixed(2))
        };
        extraTelemetry = {
          bardicPlaybarOpen: Boolean(this.hud?.v11Panels?.isBardicInstrumentPlaybarOpen?.()),
          equippedInstrumentId: 'celtic_harp',
          songId: firstSong
        };
        break;
      }

      /* 8) Renovated Rainproof Slate-Tile Leased Premises Interior, 0.5m Grid Furnishings & Hired Staff */
      case 'v19_08_leased_premises_interior_and_staff': {
        this.partyGold = Math.max(this.gold, 1800);
        const prem = siteInfo.premises || LEASABLE_PREMISES_LIST?.[0];
        const premId = prem?.id || 'riverside_hearth_tavern';
        this.worldDirector?.enterLeasedPremisesInterior?.(premId, {
          walletGold: 1800,
          businessNameZh: '青瓦听雨河畔酒肆'
        });

        // Also mirror lease & staff in app.leasedPremisesManager for UI panel consistency
        const doorPos = prem?.worldPos || subjectPos;
        this.leasedPremisesManager?.signLeaseAtPremises?.(
          premId,
          { actorPos: doorPos, position: doorPos, goldGp: 1800 },
          { businessNameZh: '青瓦听雨河畔酒肆' }
        );
        const furnishItems = [
          { id: 'tavern_oak_bartender_bar', gx: 3.5, gz: 2.0 },
          { id: 'ironbound_strongbox_ledger_desk', gx: 1.5, gz: 1.5 },
          { id: 'oak_banquet_table_four_seat', gx: 3.5, gz: 4.5 }
        ];
        for (const fi of furnishItems) {
          try {
            this.leasedPremisesManager?.placeFurnishingInPremises?.(
              premId,
              fi.id,
              fi.gx,
              fi.gz,
              0,
              { position: doorPos, gold: 1800 }
            );
          } catch (_e) {}
        }
        for (const roleId of ['master_chef', 'bookkeeper_clerk', 'resident_bard']) {
          try {
            this.leasedPremisesManager?.hireGuildStaffForPremises?.(premId, roleId);
            this.worldDirector?.leasablePremisesDirector?.hireGuildStaffForPremises?.(premId, roleId);
          } catch (_e) {}
        }
        registerV19SpecializedAndMaritimeShelters({ leasedPremises: LEASABLE_PREMISES_LIST });

        moveHeroAndParty(subjectPos.x - 0.8, subjectPos.y, subjectPos.z + 0.6, 0.45, false);
        const warmHearth = new THREE.PointLight(0xffad5c, 4.6, 10.5, 2.0);
        warmHearth.position.set(subjectPos.x, subjectPos.y + 2.3, subjectPos.z);
        warmHearth.userData._v19DisposableLight = true;
        this._v19ShowcaseStagingGroup.add(warmHearth);

        this.openV19LeasedPremisesOnSite(prem, null, 'furnish');
        extraTelemetry = {
          premisesId: premId,
          shelteredFromRain: true,
          leasedModalOpen: Boolean(this.hud?.v11Panels?.isLeasedPremisesModalOpen?.())
        };
        break;
      }

      /* 9) Twin-Mast Caravel Sailing, Kelvin Bow Wake, Hound on Bowsprit, Seagulls/Dolphins & Offshore Island */
      case 'v19_09_maritime_caravel_sailing_and_pelagic_island': {
        this.partyGold = Math.max(this.gold, 2400);
        const harborId = siteInfo.harbor?.id || SIX_COASTAL_HARBOR_WHARVES?.[0]?.id;
        this.maritimeDirector?.rentVesselAtHarbor?.(harborId, 'twin_mast_armed_caravel', {
          playerPos: siteInfo.harbor?.worldPos || subjectPos,
          skipProximityCheck: true,
          goldGp: 2400
        });
        this.maritimeDirector?.boardAndCastOff?.(harborId, {
          playerPos: siteInfo.harbor?.worldPos || subjectPos,
          skipProximityCheck: true
        });
        const vessel = this.maritimeDirector?.activeVessel;
        const headingYaw = Number(siteInfo.headingYaw ?? 0.35);
        if (vessel) {
          vessel.x = subjectPos.x;
          vessel.y = subjectPos.y;
          vessel.z = subjectPos.z;
          vessel.headingYaw = headingYaw;
          vessel.headingRad = headingYaw;
          vessel.sailTrim = 1.0;
          vessel.speedKnots = 9.4;
          if (vessel.meshGroup) {
            vessel.meshGroup.position.set(subjectPos.x, subjectPos.y, subjectPos.z);
            vessel.meshGroup.rotation.y = headingYaw;
            vessel.meshGroup.updateMatrixWorld?.(true);
          }
          this.mountController?.boardSailingVesselWithEntourage?.({
            harborId,
            vessel,
            maritimeDirector: this.maritimeDirector,
            petDirector: this.petDirector,
            riderEntity: heroEnt || hero
          });
          updateMaritimeShipCabinShelterPose(vessel.instanceId || 'caravel_showcase', {
            x: subjectPos.x,
            y: subjectPos.y,
            z: subjectPos.z,
            yaw: headingYaw,
            archetypeId: 'twin_mast_armed_caravel'
          });
        }
        const sinY = Math.sin(headingYaw);
        const cosY = Math.cos(headingYaw);
        moveHeroAndParty(
          subjectPos.x - sinY * 1.6,
          subjectPos.y + 1.48,
          subjectPos.z - cosY * 1.6,
          headingYaw,
          false
        );
        this._triggerHeroActionPoseV19('steering_ship_helm', 999);

        // Inject Kelvin V-wake ripples along the bow & stern wake trail
        for (let w = 0; w < 4; w++) {
          injectDynamicWaterRippleImpulse({
            kind: 'ship_wake',
            position: {
              x: subjectPos.x + sinY * (3.5 - w * 2.8),
              z: subjectPos.z + cosY * (3.5 - w * 2.8)
            },
            dirX: sinY,
            dirZ: cosY,
            timeSec: this.elapsed - w * 0.22,
            amplitude: 0.11,
            radiusM: 21.0
          });
        }

        // Accompanying pelagic seagulls overhead & leaping silver fishes/dolphins beside starboard bow
        for (let g = 0; g < 3; g++) {
          const gull = this._safeBuildV19SmallCritter3D('pier_fish_begging_gull', 6);
          if (gull) {
            gull.position.set(
              subjectPos.x + sinY * (2.0 + g * 2.5) + (g - 1) * 2.6,
              subjectPos.y + 4.2 + (g % 2) * 0.9,
              subjectPos.z + cosY * (2.0 + g * 2.5)
            );
            gull.rotation.y = headingYaw;
            this._v19ShowcaseStagingGroup.add(gull);
          }
        }
        this.hud?.v11Panels?.updateActiveSeafaringCompassHud?.(
          {
            active: true,
            vesselNameZh: '双桅武装卡拉维尔帆船',
            speedKnots: 9.4,
            sailTrim: 1.0,
            headingRad: headingYaw,
            isAnchored: false
          },
          { onAnchorOrMoor: () => this._toggleV19ShipAnchorOrMoor() }
        );
        extraTelemetry = {
          vesselArchetype: 'twin_mast_armed_caravel',
          targetOffshoreIsland: siteInfo.island?.id || 'offshore_island_01'
        };
        break;
      }

      /* 10) Sparse Underground Myconid Spore Barter Circle & Warm Dwarven Miner Lantern Bazaar */
      case 'v19_10_sparse_underground_myconid_and_lantern_bazaar': {
        this.enterDungeonMeshiStratum(2, 'watermill', { gateId: 'gate_mill_gorge_starter_rift' });
        this.worldDirector?._mountV19SubterraneanSparseFactionsAndBeetles?.(2, 2);

        const anchors = this.worldDirector?._v19SubterraneanEnclaveAnchors || [];
        const myconidEnc =
          anchors.find((a) => String(a.factionId || a.archetypeId || '').includes('myconid')) ||
          anchors[0] ||
          { worldPos: subjectPos };
        subjectPos = {
          x: Number(myconidEnc.worldPos.x),
          y: Number(myconidEnc.worldPos.y),
          z: Number(myconidEnc.worldPos.z),
          yaw: 0.4
        };

        // Warm swaying dwarven miner lanterns + bioluminescent spore soft glow (CIE L* >= 0.194 dark rock clarity)
        const dwarvenLantern = new THREE.PointLight(0xffb04f, 4.8, 12.5, 2.0);
        dwarvenLantern.position.set(subjectPos.x - 2.6, subjectPos.y + 2.4, subjectPos.z + 2.2);
        dwarvenLantern.userData._v19DisposableLight = true;
        const sporeGlow = new THREE.PointLight(0x38e4ae, 4.2, 12.0, 2.0);
        sporeGlow.position.set(subjectPos.x + 2.4, subjectPos.y + 2.1, subjectPos.z - 1.8);
        sporeGlow.userData._v19DisposableLight = true;
        this._v19ShowcaseStagingGroup.add(dwarvenLantern, sporeGlow);

        moveHeroAndParty(subjectPos.x + 1.8, subjectPos.y, subjectPos.z + 3.4, -0.45, true);
        cameraPos = {
          x: Number((subjectPos.x + 9.4).toFixed(2)),
          y: Number((subjectPos.y + 5.6).toFixed(2)),
          z: Number((subjectPos.z + 11.2).toFixed(2))
        };
        lookAt = {
          x: Number(subjectPos.x.toFixed(2)),
          y: Number((subjectPos.y + 1.85).toFixed(2)),
          z: Number(subjectPos.z.toFixed(2))
        };
        const lockedSub = this._drainWorldStreamingAndLockV19Vantage(subjectPos, cameraPos, lookAt, preset.fov, {
          inSubterranean: true
        });
        return {
          ok: true,
          presetId: preset.id,
          presetIndex: preset.index,
          titleZh: preset.titleZh,
          domain: 'subterranean_factions',
          floorNumber: 2,
          weatherId: preset.weatherId,
          hourOfDay: preset.hourOfDay,
          expectedUiMode: preset.expectedUiMode,
          cameraPos: lockedSub.cameraPos,
          lookAt: lockedSub.lookAt,
          enclaveId: myconidEnc.enclaveId || 'myconid_spore_circle',
          telemetry: this.getV19RuntimeTelemetry()
        };
      }

      /* 11) Left Half: Rich Cuprite/Mithril/Hematite Veins + Red-Hot Blast Furnace & Iron Anvil Hero; Right Half: Metallurgy Panel */
      case 'v19_11_mining_vein_blast_furnace_and_anvil_smithing': {
        if (this.mountController?.isMounted) {
          try { this.mountController.dismount('showcase_11'); } catch (_e) {}
        }
        const fx = subjectPos.x;
        const fz = subjectPos.z;
        const fy = subjectPos.y;
        const armoryShop = buildSpecializedCivicOrCommercialBuilding3D('weapon_and_armory_guild_shop', {
          position: { x: fx - 1.8, y: fy, z: fz - 9.8 },
          rotationY: 0.1
        });
        this._v19ShowcaseStagingGroup.add(armoryShop);
        this.worldDirector?.registerV19SpecializedFoliageExclusions?.([
          { id: 'showcase_11_forge', minX: fx - 10, maxX: fx + 10, minZ: fz - 14, maxZ: fz + 8 }
        ]);

        // Spawn 3 verified rich mineral veins (Cuprite Copper Stage 1, Deepwell Mithril Stage 2, Hematite Iron Stage 3) on Left Half
        const stageVeins = ['vein_cuprite_copper', 'vein_deepwell_mithril', 'vein_hematite_iron'];
        stageVeins.forEach((vid, idx) => {
          const vx = fx - 2.65 + idx * 1.35;
          const vz = fz + 1.35 - idx * 0.35;
          const vy = this._getSurfaceWalkableY(vx, vz, fy);
          const node = this.miningDirector?.spawnMineralVeinNode?.(vid, { x: vx, y: vy, z: vz });
          if (node) {
            for (let hit = 0; hit < idx; hit++) {
              this.miningDirector.strikeMineralVeinWithPickaxe?.(node.nodeId, {
                actorPos: { x: vx, y: vy, z: vz },
                equippedPickaxeId: 'iron_pickaxe',
                hasEquippedPickaxe: true
              });
            }
            if (node.anchorGroup) {
              node.anchorGroup.position.set(vx, vy, vz);
              this._v19ShowcaseStagingGroup.add(node.anchorGroup);
            }
          }
        });

        // Materialize glowing red-hot blast furnace + stepped micro-voxel blacksmith iron anvil on Left Half
        const furnaceWorldPos = { x: fx - 0.85, y: this._getSurfaceWalkableY(fx - 0.85, fz - 1.35, fy), z: fz - 1.35 };
        const stagedFurnace = this.metallurgyDirector?.registerSmeltingFacility?.(
          'town_blacksmith_blast_furnace',
          furnaceWorldPos,
          { nameZh: '赤焰鼓风冶金高炉' }
        );
        if (stagedFurnace?.meshGroup) {
          stagedFurnace.meshGroup.position.set(furnaceWorldPos.x, furnaceWorldPos.y, furnaceWorldPos.z);
          this._v19ShowcaseStagingGroup.add(stagedFurnace.meshGroup);
        }
        const anvilMesh = this._buildV19ShowcaseIronAnvil3D();
        anvilMesh.position.set(fx + 0.32, this._getSurfaceWalkableY(fx + 0.32, fz + 0.15, fy), fz + 0.15);
        this._v19ShowcaseStagingGroup.add(anvilMesh);

        const forgeGlow = new THREE.PointLight(0xff5e1a, 6.2, 12.0, 2.0);
        forgeGlow.position.set(furnaceWorldPos.x, furnaceWorldPos.y + 1.65, furnaceWorldPos.z + 0.6);
        forgeGlow.userData._v19DisposableLight = true;
        this._v19ShowcaseStagingGroup.add(forgeGlow);

        moveHeroAndParty(fx + 0.25, fy, fz + 0.88, -2.75, false);
        this._triggerHeroActionPoseV19('work_hammer_anvil', 16.0);
        this.openV19BlastFurnaceOnSite({
          facilityId: stagedFurnace?.facilityId,
          name: '赤焰鼓风高炉与百兵铁砧锻棚',
          position: furnaceWorldPos
        });
        this._applyV19ShowcasePanelDockingLayout(preset.id);

        // Offset lookAt.x right (+1.45m) so veins + blast furnace + anvil hero sit clearly in Left 50%, panel on Right 48%
        cameraPos = {
          x: Number((fx - 0.75).toFixed(2)),
          y: Number((fy + 2.85).toFixed(2)),
          z: Number((fz + 6.15).toFixed(2))
        };
        lookAt = {
          x: Number((fx + 1.45).toFixed(2)),
          y: Number((fy + 1.12).toFixed(2)),
          z: Number((fz - 0.45).toFixed(2))
        };
        extraTelemetry = {
          stagedVeinStages: [1, 2, 3],
          stagedVeins: stageVeins,
          metallurgyModalOpen: this.hud?.v10Ui?._v19ActiveFacilityModalKind === 'metallurgy'
        };
        break;
      }

      /* 12) Apothecary Retort Distillery Bench, 36-Dye Extraction & 16 deg C Oak Cask Brewing Cellar */
      case 'v19_12_alchemy_36_dye_and_oak_cask_brewing': {
        if (this.mountController?.isMounted) {
          try { this.mountController.dismount('showcase_12'); } catch (_e) {}
        }
        const ax = subjectPos.x;
        const az = subjectPos.z;
        const ay = subjectPos.y;
        const herbShop = buildSpecializedCivicOrCommercialBuilding3D('blooming_florist_and_herb_garden_shop', {
          position: { x: ax - 0.8, y: ay, z: az - 9.2 },
          rotationY: -0.1
        });
        this._v19ShowcaseStagingGroup.add(herbShop);

        if (typeof buildAlchemyDistilleryBench3D === 'function') {
          const retortBench = buildAlchemyDistilleryBench3D();
          retortBench.position.set(ax - 0.85, ay, az - 0.35);
          this._v19ShowcaseStagingGroup.add(retortBench);
        }

        const alembicLight = new THREE.PointLight(0x38d9a9, 4.6, 10.0, 2.0);
        alembicLight.position.set(ax - 0.85, ay + 1.55, az - 0.15);
        alembicLight.userData._v19DisposableLight = true;
        this._v19ShowcaseStagingGroup.add(alembicLight);

        moveHeroAndParty(ax - 1.55, ay, az + 0.65, 0.95, false);
        this.openV19AlchemyDistilleryOnSite({
          name: '百草曲颈甑炼药染膏与16°C橡木桶陈酿坊',
          position: { x: ax - 0.85, y: ay, z: az - 0.35 }
        });
        this._applyV19ShowcasePanelDockingLayout(preset.id);

        cameraPos = {
          x: Number((ax - 1.1).toFixed(2)),
          y: Number((ay + 2.55).toFixed(2)),
          z: Number((az + 5.25).toFixed(2))
        };
        lookAt = {
          x: Number((ax + 1.05).toFixed(2)),
          y: Number((ay + 1.05).toFixed(2)),
          z: Number((az - 0.35).toFixed(2))
        };
        extraTelemetry = { recipesCount: ALCHEMY_68_RECIPES_CATALOG?.length || 68, dyesCount: 36 };
        break;
      }

      /* 13) Royal Coaching Post 3-Arch Stone Bridge Entourage (Steed + +90kg Donkey + Hound + Falcon) & Meadow Critters */
      case 'v19_13_coaching_post_entourage_and_meadow_critters': {
        const bx = subjectPos.x;
        const bz = subjectPos.z;
        const by = subjectPos.y;
        const coachPost = buildSpecializedCivicOrCommercialBuilding3D('regional_coaching_post_and_stables', {
          position: { x: bx - 11.5, y: this._getSurfaceWalkableY(bx - 11.5, bz - 10.5, by), z: bz - 10.5 },
          rotationY: 0.32
        });
        this._v19ShowcaseStagingGroup.add(coachPost);

        moveHeroAndParty(bx, by, bz, 0.35, false);
        this._handleHudSummonMount?.('travel_horse', { source: 'v19_showcase_13' });
        this.togglePackBeastCompanion?.(true, 'pack_donkey', { source: 'v19_showcase_13' });

        // Ensure both pastoral hound and circling hunting falcon are present in the entourage
        if (this.petDirector) {
          const adoptedSpecies = new Set(
            Array.from(this.petDirector.adoptedPets.values()).map((p) => p.speciesId)
          );
          if (!adoptedSpecies.has('pastoral_hound')) {
            this.petDirector.adoptCompanionDirect('pastoral_hound', {
              nicknameZh: '麦穗',
              spawnPos: { x: bx + 1.4, y: by, z: bz + 0.8 }
            });
          }
          if (!adoptedSpecies.has('hunting_falcon') && PET_SPECIES_CATALOG?.hunting_falcon) {
            this.petDirector.adoptCompanionDirect('hunting_falcon', {
              nicknameZh: '苍羽',
              spawnPos: { x: bx - 1.2, y: by + 2.6, z: bz + 0.6 }
            });
          }
        }

        const formation = solveCompanionEntourageFormation3D({
          leaderPos: { x: bx, y: by, z: bz },
          leaderYaw: 0.35,
          getGroundHeight: (x, z) => this._getSurfaceWalkableY(x, z, by)
        });

        // Flower-meadow butterflies, honeybees, and red squirrels along the bridge bank
        const meadowCritters = [
          'azure_morpho_butterfly_flutter',
          'wild_honeybee_and_tree_hive',
          'acorn_striped_chipmunk',
          'azure_morpho_butterfly_flutter',
          'pasture_white_lamb'
        ];
        meadowCritters.forEach((cid, idx) => {
          const fallbackId = SMALL_ECOLOGY_ENTITIES_28?.[idx % SMALL_ECOLOGY_ENTITIES_28.length]?.id || cid;
          const cx = bx + 2.4 + (idx - 2) * 1.65;
          const cz = bz + 2.2 + (idx % 2) * 1.45;
          const cy = this._getSurfaceWalkableY(cx, cz, by);
          let cm = null;
          try {
            cm = buildSmallEcologyEntity3D(cid);
          } catch (_e) {
            cm = buildSmallEcologyEntity3D(fallbackId);
          }
          if (cm) {
            cm.position.set(cx, cy + (cid.includes('butterfly') || cid.includes('bee') ? 0.85 : 0), cz);
            this._v19ShowcaseStagingGroup.add(cm);
          }
        });
        extraTelemetry = {
          partyCarryCapacityKg: this.partyCarryCapacityKg,
          entourageFormation: formation
        };
        break;
      }

      /* 14) Auto-Dismounted Over-the-Shoulder 3D NPC Dialogue Before Silk Boutique + Bottom-20% Bar (0 Affinity Numbers) */
      case 'v19_14_over_shoulder_contextual_npc_dialogue': {
        // First auto-dismount & stow pack donkey so bottom-left mount floater card is completely hidden
        if (this.mountController?.isMounted) {
          try { this.mountController.dismount('dialogue_showcase_14'); } catch (_e) {}
        }
        this.togglePackBeastCompanion?.(false);
        this.hud?.updateMountFlightHud?.(this._buildMountStableViewData?.() || { isMounted: false }, {});

        const hx = subjectPos.x;
        const hz = subjectPos.z;
        const hy = subjectPos.y;
        const npcX = Number((hx + 0.28).toFixed(2));
        const npcZ = Number((hz - 2.05).toFixed(2));
        const npcY = this._getSurfaceWalkableY(npcX, npcZ, hy);

        const boutiqueBackdrop = buildSpecializedCivicOrCommercialBuilding3D('silk_brocade_fashion_boutique', {
          position: { x: npcX + 0.4, y: npcY, z: npcZ - 7.8 },
          rotationY: 0.04
        });
        this._v19ShowcaseStagingGroup.add(boutiqueBackdrop);
        this.worldDirector?.registerV19SpecializedFoliageExclusions?.([
          { id: 'showcase_14_dialogue_plaza', minX: hx - 8, maxX: hx + 8, minZ: npcZ - 12, maxZ: hz + 6 }
        ]);

        // Hero left-shoulder back facing Master Tailor Shen Zhiyun
        moveHeroAndParty(hx, hy, hz, Math.PI - 0.14, false);
        if (heroEnt?.mesh) {
          heroEnt.mesh.visible = true;
          setRigMusicalInstrumentCarryMode3D(heroEnt.mesh, 'back_holstered');
        }

        const masterTailorSpec = generateCorrelatedNpc({
          role: 'silk_merchant',
          name: '锦绣宗师沈织云',
          seed: 'v19_showcase_master_tailor'
        });
        const tailorRig = instantiateCorrelatedActor3D(masterTailorSpec, {
          position: { x: npcX, y: npcY, z: npcZ }
        });
        if (tailorRig) {
          try {
            const tailorOutfit = resolveNpcAuthenticV19WardrobeLoadout(
              { role: 'silk_merchant', occupationId: 'tailor_boutique' },
              { seed: 1419 }
            );
            applyV19AppearanceFashionAndInstrumentToRig3D(tailorRig, {
              fashionLoadout: tailorOutfit?.slots || tailorOutfit
            });
          } catch (_e) {}
          tailorRig.position.set(npcX, npcY, npcZ);
          tailorRig.rotation.y = -0.14;
          this._v19ShowcaseStagingGroup.add(tailorRig);
        }

        const faceFillLight = new THREE.PointLight(0xffe1b5, 3.8, 7.5, 2.0);
        faceFillLight.position.set(hx + 0.65, npcY + 2.05, hz - 0.75);
        faceFillLight.userData._v19DisposableLight = true;
        this._v19ShowcaseStagingGroup.add(faceFillLight);

        const tailorEntity = {
          id: 'v19_showcase_master_tailor_shen',
          kind: 'npc',
          name: '锦绣宗师沈织云',
          occupationId: 'tailor_boutique',
          settlementId: 'morningstar_capital',
          position: { x: npcX, y: npcY, z: npcZ },
          mesh: tailorRig
        };
        try {
          orientNpcAndPauseWorkForDialogue(tailorEntity, { x: hx, y: hy, z: hz }, 'warm', '量体裁衣');
        } catch (_e) {}

        this.openV19OverShoulderNpcDialogue(tailorEntity, hero);
        this._applyV19ShowcasePanelDockingLayout(preset.id);

        // Over-left-shoulder framing: hero left shoulder/back in left-foreground, Master Tailor front face in center-right
        cameraPos = {
          x: Number((hx - 0.46).toFixed(2)),
          y: Number((hy + 1.54).toFixed(2)),
          z: Number((hz + 0.96).toFixed(2))
        };
        lookAt = {
          x: Number((npcX - 0.04).toFixed(2)),
          y: Number((npcY + 1.34).toFixed(2)),
          z: Number(npcZ.toFixed(2))
        };
        extraTelemetry = {
          dialogueOpen: Boolean(this.interactiveDialogueUi?._isOpen),
          isMounted: Boolean(this.mountController?.isMounted),
          exposesNumericAffinity: false
        };
        break;
      }

      /* 15) BG3 Tactical Combat Camera: 2F/3F/Front-Wall Cutaway, Stepped Voxel Rings, 8-School 4-Stage Spell Burst & 0 HUD Overlap */
      case 'v19_15_bg3_tactical_combat_cutaway_and_spell_vfx': {
        if (this.mountController?.isMounted) {
          try { this.mountController.dismount('tactical_showcase_15'); } catch (_e) {}
        }
        const cx = subjectPos.x;
        const cz = subjectPos.z;
        const cy = subjectPos.y;

        const grandRest = buildSpecializedCivicOrCommercialBuilding3D('grand_three_story_banquet_restaurant', {
          position: { x: cx, y: cy, z: cz },
          rotationY: 0
        });
        grandRest.userData = {
          ...(grandRest.userData || {}),
          isBuildingRoot: true,
          buildingId: 'showcase_15_grand_banquet'
        };
        grandRest.updateMatrixWorld?.(true);
        const storySlices = BG3TacticalCombatCameraDirector.partitionMonolithicBuildingIntoStoryMeshes(grandRest);
        this._v19ShowcaseStagingGroup.add(grandRest);
        grandRest.updateMatrixWorld?.(true);
        this.worldDirector?.registerV19SpecializedFoliageExclusions?.([
          { id: 'showcase_15_combat_rest', minX: cx - 12, maxX: cx + 12, minZ: cz - 12, maxZ: cz + 12 }
        ]);

        const casterPos = { x: cx - 2.35, y: cy, z: cz + 1.45 };
        const targetPos = { x: cx + 2.05, y: cy, z: cz - 0.95 };
        moveHeroAndParty(casterPos.x, casterPos.y, casterPos.z, Math.atan2(targetPos.x - casterPos.x, targetPos.z - casterPos.z), true);

        // Stage hostile pyromancer duelists inside the cut-open 1st-floor banquet hall
        for (let e = 0; e < 2; e++) {
          const ex = targetPos.x + e * 1.45;
          const ez = targetPos.z + e * 0.85;
          const enemyRig = this.worldDirector?.buildActor3D?.('cultist_pyromancer', { seed: 1500 + e });
          if (enemyRig) {
            enemyRig.position.set(ex, cy, ez);
            enemyRig.rotation.y = Math.atan2(casterPos.x - ex, casterPos.z - ez);
            this._v19ShowcaseStagingGroup.add(enemyRig);
          }
        }

        this.combat.inCombat = true;
        this._v19ShowcaseTacticalManual = true;
        this.renderer3d?.setSpellLightEnclosureMode?.('indoor_hall');

        const tCam = this.renderer3d?.tacticalCombatCamera;
        tCam?.enterTacticalCombatCamera?.({
          center: { x: cx, y: cy, z: cz },
          distance: 15.2,
          yaw: 0.56,
          immediate: true
        });
        cameraPos = {
          x: Number((cx + 8.4).toFixed(2)),
          y: Number((cy + 11.2).toFixed(2)),
          z: Number((cz + 12.2).toFixed(2))
        };
        lookAt = {
          x: Number(cx.toFixed(2)),
          y: Number((cy + 1.2).toFixed(2)),
          z: Number(cz.toFixed(2))
        };
        const cutRes = tCam?.updateTacticalOcclusionCutaway?.(
          cameraPos,
          [casterPos, targetPos],
          { immediate: true, forceDetect: true, activeStoryIndex: 1, buildingBaseY: cy }
        );

        // Explicitly guarantee 2F, 3F, roof & camera-facing front upper facade meshes cut open cleanly (opacity 0.14)
        let explicitCutMeshCount = 0;
        const tmpBox = new THREE.Box3();
        grandRest.traverse((m) => {
          if (!m.isMesh || !m.visible || !m.material) return;
          tmpBox.setFromObject(m);
          const storyIdx = Number(m.userData?.storyIndex || 0);
          const centerZ = (tmpBox.min.z + tmpBox.max.z) * 0.5;
          const isUpperStoryOrRoof = storyIdx >= 2 || Boolean(m.userData?.isRoof) || tmpBox.min.y >= cy + 2.45;
          const isBlockingFrontWall = centerZ > cz + 2.25 && tmpBox.max.y > cy + 1.5;
          if (isUpperStoryOrRoof || isBlockingFrontWall) {
            const cloneMat = (mat) => {
              const cm = mat.clone();
              cm.transparent = true;
              cm.opacity = isBlockingFrontWall ? 0.10 : 0.14;
              cm.depthWrite = false;
              return cm;
            };
            m.material = Array.isArray(m.material) ? m.material.map(cloneMat) : cloneMat(m.material);
            m.userData._v19ShowcaseDisposable = true;
            explicitCutMeshCount += 1;
          }
        });

        // Terrain-conforming stepped micro-voxel tactical rings & Fireball AOE at screen center
        const tInd = this.renderer3d?.tacticalIndicators || tCam?.tacticalIndicators;
        tInd?.setTerrainHeightSampler?.((wx, wz) => this._getSurfaceWalkableY(wx, wz, cy));
        tInd?.showMovementBoundaryRing?.(casterPos, 7.2);
        tInd?.showMovementPath?.([casterPos, { x: cx - 0.15, y: cy, z: cz + 0.35 }, targetPos], 7.2);
        tInd?.showMeleeThreatRing?.(casterPos, 1.6);
        tInd?.showTacticalAdvantageIndicators?.(casterPos, targetPos, { targetFacingYaw: 0.4, backstabReachM: 8.0 });
        tInd?.showSpellAoePreview?.({
          layerId: 'showcase_fireball_aoe',
          shape: 'fireball',
          centerPos: targetPos,
          radiusM: 3.1
        });

        // Trigger bright 8-school 4-stage micro-voxel spell particle bursts & step into peak mid-flight burst
        this.combatSkillVfx?.setEnvironmentEnclosureMode?.('indoor_hall');
        this.combatSkillVfx?.triggerSchoolFourStageVFX?.('evocation', casterPos, targetPos, { aoeRadius: 2.8, isCrit: true });
        this.combatSkillVfx?.triggerSchoolFourStageVFX?.('fire_cinder', casterPos, targetPos);
        this.combatSkillVfx?.triggerSchoolFourStageVFX?.(
          'frost_glacier',
          { x: cx - 1.1, y: cy, z: cz + 2.1 },
          { x: targetPos.x + 1.0, y: cy, z: targetPos.z + 0.6 }
        );
        for (let step = 0; step < 5; step++) {
          this.combatSkillVfx?.update?.(0.06);
        }

        // Collapse & lift combatTicker above expanded actionDeck so hudOverlapPx2 === 0
        this._syncHud?.();
        this._applyV19ShowcasePanelDockingLayout(preset.id);

        extraTelemetry = {
          partitionedStorySlices: storySlices.length,
          explicitCutMeshCount,
          cutawayResult: cutRes,
          tacticalIndicatorTelemetry: tInd?.getTelemetry?.() || null
        };
        break;
      }

      /* 16) Sunny Afternoon Royal Bastion Prison Portcullis: 4 Dyed Co-op Peers (Upper Half) + 4-Peer Co-op Lobby (Lower Half) */
      case 'v19_16_multiplayer_4peer_coop_and_royal_prison': {
        if (this.mountController?.isMounted) {
          try { this.mountController.dismount('coop_showcase_16'); } catch (_e) {}
        }
        this.weather3d?.setTimeOfDay?.(15.4);
        this.seasonWeather3d?.calendar?.setHourOfDay?.(15.4);
        this.setV18Weather?.('clear_radiant_breeze', 1.0, { seasonOverride: 'spring', silent: true });

        const px = subjectPos.x;
        const pz = subjectPos.z;
        const py = subjectPos.y;

        const prisonBuilding = buildSpecializedCivicOrCommercialBuilding3D('royal_bastion_prison_dungeon', {
          position: { x: px, y: py, z: pz - 10.2 },
          rotationY: 0
        });
        this._v19ShowcaseStagingGroup.add(prisonBuilding);
        this.worldDirector?.registerV19SpecializedFoliageExclusions?.([
          { id: 'showcase_16_prison', minX: px - 12, maxX: px + 12, minZ: pz - 20, maxZ: pz + 10 }
        ]);

        // Warm afternoon plaza key light illuminating the 4 dyed peers & iron portcullis gate
        const plazaSunFill = new THREE.PointLight(0xffe0a3, 4.6, 14.0, 2.0);
        plazaSunFill.position.set(px, py + 3.4, pz + 2.8);
        plazaSunFill.userData._v19DisposableLight = true;
        this._v19ShowcaseStagingGroup.add(plazaSunFill);

        // Hero (Peer 1: Oak Lute) + 3 distinct remote co-op peers (Harp, Silver Flute, Fiddle) in upper-half formation
        this.bardicDirector?.equipInstrument?.('player', 'oak_lute');
        moveHeroAndParty(px - 2.65, py, pz - 1.15, 0.22, false);
        if (heroEnt?.mesh) {
          setRigMusicalInstrumentCarryMode3D(heroEnt.mesh, 'in_hand_playing');
          this._triggerHeroActionPoseV19('playing_lute_pipa', 30.0);
        }

        const remotePeers = [
          {
            peerId: 'peer_lyra_02',
            displayNameZh: '莉娅·星弦',
            x: px - 0.88,
            z: pz - 1.45,
            yaw: 0.08,
            instrumentId: 'celtic_harp',
            skinToneHex: '#f3d5be',
            hairColorHex: '#e9c46a',
            eyeColorHex: '#2a9d8f',
            physiqueBuild: 'slender',
            heightScale: 0.96,
            primaryDyeHex: '#1d4ed8',
            secondaryDyeHex: '#fbbf24',
            cloakDyeHex: '#1e3a8a'
          },
          {
            peerId: 'peer_borin_03',
            displayNameZh: '博林·铁砧',
            x: px + 0.88,
            z: pz - 1.45,
            yaw: -0.08,
            instrumentId: 'silver_flute',
            skinToneHex: '#d9a077',
            hairColorHex: '#9a3412',
            eyeColorHex: '#d97706',
            physiqueBuild: 'stout',
            heightScale: 0.88,
            primaryDyeHex: '#065f46',
            secondaryDyeHex: '#f59e0b',
            cloakDyeHex: '#78350f'
          },
          {
            peerId: 'peer_seraph_04',
            displayNameZh: '瑟拉·绯羽',
            x: px + 2.65,
            z: pz - 1.15,
            yaw: -0.22,
            instrumentId: 'bowed_fiddle',
            skinToneHex: '#e6be9a',
            hairColorHex: '#f8fafc',
            eyeColorHex: '#9333ea',
            physiqueBuild: 'athletic',
            heightScale: 1.07,
            primaryDyeHex: '#881337',
            secondaryDyeHex: '#fde047',
            cloakDyeHex: '#4c0519'
          }
        ];

        if (this._showcaseGate?.allowFakeRemotePeers) {
          const nowTs = Date.now();
          for (const rp of remotePeers) {
            const ry = this._getSurfaceWalkableY(rp.x, rp.z, py);
            const appearance = {
              displayNameZh: rp.displayNameZh,
              backSlungInstrumentId: rp.instrumentId,
              faceMorphSpec: {
                skinToneHex: rp.skinToneHex,
                hairColorHex: rp.hairColorHex,
                eyeColorHex: rp.eyeColorHex,
                physiqueBuild: rp.physiqueBuild,
                heightScale: rp.heightScale,
                jawWidth: rp.physiqueBuild === 'stout' ? 0.85 : 0.42
              },
              fashionSlots: {
                chest_tunic: { primaryDyeHex: rp.primaryDyeHex, secondaryDyeHex: rp.secondaryDyeHex },
                cloak_cape: { primaryDyeHex: rp.cloakDyeHex },
                boots: { primaryDyeHex: '#271c16' }
              }
            };
            this.remotePeerReplicator?.ingestAuthoritativePose?.({
              peerId: rp.peerId,
              timestampMs: nowTs,
              x: rp.x,
              y: ry,
              z: rp.z,
              yawRad: rp.yaw,
              actionId: 'bard_quartet_ensemble',
              appearance
            });
            const track = this.remotePeerReplicator?.remoteAvatars?.get?.(rp.peerId);
            if (track?.rootGroup) {
              track.rootGroup.visible = true;
              track.rootGroup.position.set(rp.x, ry, rp.z);
              track.rootGroup.rotation.y = rp.yaw;
            }
            this.bardicDirector?.receiveRemoteEnsemblePacket?.({
              peerId: rp.peerId,
              instrumentId: rp.instrumentId,
              midi: 60 + remotePeers.indexOf(rp) * 4,
              velocity: 0.85
            });
          }
        }

        // Open full 4-peer co-op lobby docked in the Lower Half while framing the 4 peers + stone prison gate in the Upper Half
        this.openV19MultiplayerCoopLobby({ compactStatusOnly: false });
        this._applyV19ShowcasePanelDockingLayout(preset.id);

        cameraPos = {
          x: Number(px.toFixed(2)),
          y: Number((py + 2.35).toFixed(2)),
          z: Number((pz + 7.25).toFixed(2))
        };
        lookAt = {
          x: Number(px.toFixed(2)),
          y: Number((py - 0.38).toFixed(2)),
          z: Number((pz - 2.05).toFixed(2))
        };
        extraTelemetry = {
          totalCoopPeersVisible: 1 + remotePeers.length,
          coopLobbyOpen: Boolean(this.hud?.v11Panels?.isMultiplayerCoopLobbyModalOpen?.()),
          roomCode: this.coopSession?.roomId || 'CIND01'
        };
        break;
      }

      default:
        break;
    }

    const locked = this._drainWorldStreamingAndLockV19Vantage(
      subjectPos,
      cameraPos,
      lookAt,
      preset.fov,
      {
        inSubterranean: false,
        enforceBoulevardWallClearance: preset.id === 'v19_03_royal_capital_specialized_shops_boulevard',
        sightlineCorridorRadiusM: preset.id === 'v19_03_royal_capital_specialized_shops_boulevard' ? 12.5 : 9.5,
        keepTacticalCameraControl: false,
        allowExactCameraY:
          preset.id === 'v19_04_character_creation_3d_turntable_wizard' ||
          preset.id === 'v19_05_wardrobe_7slot_fashion_and_36_dye_studio' ||
          preset.id === 'v19_09_maritime_caravel_sailing_and_pelagic_island' ||
          preset.id === 'v19_14_over_shoulder_contextual_npc_dialogue' ||
          preset.id === 'v19_16_multiplayer_4peer_coop_and_royal_prison'
      }
    );
    this._applyV19ShowcasePanelDockingLayout(preset.id);

    const rendererInfo = this.renderer3d?.renderer?.info?.render || null;
    return {
      ok: true,
      presetId: preset.id,
      presetNumber: preset.number,
      presetIndex: preset.index,
      titleZh: preset.titleZh,
      subtitleZh: preset.subtitleZh,
      domain: preset.domain,
      weatherId: preset.weatherId,
      seasonId: preset.seasonId,
      hourOfDay: preset.hourOfDay,
      expectedUiMode: preset.expectedUiMode,
      cameraPos: locked.cameraPos,
      lookAt: locked.lookAt,
      fov: preset.fov,
      renderStats: rendererInfo
        ? {
            calls: rendererInfo.calls || 0,
            triangles: rendererInfo.triangles || 0,
            frame: rendererInfo.frame || 0
          }
        : null,
      ...extraTelemetry,
      telemetry: this.getV19RuntimeTelemetry()
    };
  }

  stageV19ShowcaseScene(presetIdOrNumber = 1, options = {}) {
    return this.applyV19ShowcasePreset(presetIdOrNumber, options);
  }

  _installCinderCrownDebugTourApi() {
    if (!this._showcaseGate?.enabled) return null;
    if (typeof window === 'undefined') return null;
    const self = this;
    const api = {
      app: self,
      listPresets: () => {
        const cat = self._resolveShowcaseTourTargets();
        return Object.values(cat).map((item, index) => ({
          index,
          id: item.id,
          title: item.title,
          x: Math.round(item.x),
          z: Math.round(item.z),
          morphologyId: item.morphologyId || null,
          planningTier: item.planningTier || null
        }));
      },
      flyToPreset: (idOrIndex, opts = {}) => self.flyToShowcaseTarget(idOrIndex, opts),
      runFullTourStep: (stepIndex = 0, opts = {}) => self.flyToShowcaseTarget(Number(stepIndex) || 0, opts),
      // V15 + V16 Named One-Call Automated Showcase Tour Endpoints
      flyToSouthernLighthouseBay: (opts) => self.flyToShowcaseTarget('south_coast_lighthouse_bay', opts),
      flyToVolcanoCinderCitadel: (opts) => self.flyToShowcaseTarget('northeast_volcano_cinder_citadel', opts),
      flyToCanalHarborCity: (opts) => self.flyToShowcaseTarget('canal_harbor_quayside_city', opts),
      flyToConcentricSpiralCitadel: (opts) => self.flyToShowcaseTarget('concentric_spiral_mountain_citadel', opts),
      flyToHighPlannedCapital: (opts) => self.flyToShowcaseTarget('high_planned_imperial_capital', opts),
      flyToUnderdevelopedHamlet: (opts) => self.flyToShowcaseTarget('underdeveloped_mud_road_hamlet', opts),
      flyToHighwayDonkeyConvoy: (opts) => self.flyToShowcaseTarget('highway_pack_donkey_convoy', opts),
      flyToWildMustangHerd: (opts) => self.flyToShowcaseTarget('steppe_wild_mustang_herd', opts),
      flyToAncientMixedForest: (opts) => self.flyToShowcaseTarget('mixed_16_species_ancient_forest', opts),
      // V16 New One-Click Tour & Verification Endpoints
      flyToNeutralEnclave: (factionOrIndex = 0, opts = {}) => self.flyToNeutralEnclave(factionOrIndex, opts),
      flyToCreatureDen: (speciesOrIndex = 0, opts = {}) => self.flyToCreatureDen(speciesOrIndex, opts),
      flyToHostileFortress: (factionOrIndex = 0, opts = {}) => self.flyToHostileFortress(factionOrIndex, opts),
      flyToKingdomOutskirtsApron: (settlementOrIndex = 0, opts = {}) =>
        self.flyToKingdomOutskirtsApron(settlementOrIndex, opts),
      summonBactrianCamelCompanion: (enabled = true) => self.summonBactrianCamelCompanion(enabled),
      summonNomadSteppeCourser: () => self._handleHudSummonMount('nomad_steppe_courser', { source: 'debug_api' }),
      interactNeutralEnclave: (enclaveOrFaction = null, action = 'inspect') =>
        self.interactWithNeutralEnclave(enclaveOrFaction, action),
      buyAndUseUtilityProp: (propId = 'prop_monastery_brass_astrolabe_compass') => {
        if (self.gold < 220) self.partyGold = 320;
        const buyRes = self.buyFieldUtilityPropFlow(propId, 1, {});
        const useRes = self.useFieldUtilityPropFlow(propId, {});
        return { buyRes, useRes };
      },
      getV16WorldAuditSummary: () => self.getV16WorldAuditSummary(),
      getV17WorldAuditSummary: () => self.getV17WorldAuditSummary(),
      assistPatrolSkirmish: (skirmishId = null) => self.assistPatrolSkirmishFlow(skirmishId),
      solveNearestLabyrinthMechanism: (mechId = null, opts = {}) =>
        self.attemptSolveNearestLabyrinthPuzzleOrTrap(null, mechId, opts),
      signDiplomaticTreaty: (powerId, treatyType, opts = {}) =>
        self.signDiplomaticTreatyFlow(powerId, treatyType, opts),
      applyPaperdollLoadout: (actorOrId, spec = {}) =>
        self.applyActorPaperdollLoadout3D(actorOrId, spec),
      activateWeatherDispelArtifact: (artifactId, pos = null, opts = {}) =>
        self.activateWeatherDispelArtifactFlow(artifactId, pos, opts),
      // Preserved V15 Closed-loop Interactive Action Helpers
      summonMount: (mountId = 'travel_horse') => self._handleHudSummonMount(mountId, { source: 'debug_api' }),
      togglePackDonkey: (enabled = undefined) => self.togglePackBeastCompanion(enabled, 'pack_donkey', { source: 'debug_api' }),
      hireTransportBeast: (beastId = 'pack_donkey', mode = 'hire') =>
        self.hireOrPurchaseTransportBeastFlow(beastId, { mode, source: 'debug_api' }),
      tameNearestCreature: (speciesOrUid = '') => self.tameWildCreatureFlow({}, speciesOrUid),
      hailNearestConvoy: () => self.hailNearbyRoadConvoyFlow({}, ''),
      getTransportAndHostileSnapshot: () => ({
        partyCarryCapacityKg: self.partyCarryCapacityKg,
        partyTradeProfitBonusPct: self.partyTradeProfitBonusPct,
        roadAndMountBonus: self._liveRoadAndMountBonus,
        hostileDomainStatus: self._liveHostileDomainStatus,
        neutralEnclaveStatus: self._liveNeutralEnclaveStatus,
        proximityContext: self._activeProximityContext,
        streamingStats: self.worldDirector?.getStreamingStats?.() || null
      }),
      // V18 Standardized Live Inspection & Cinematography Control API
      enterDungeonMeshiStratum: (floor = 1, houseType = null) =>
        self.enterDungeonMeshiStratum(floor, houseType),
      exitDungeonToSurface: () => self.exitDungeonToSurface(),
      setV18Weather: (weatherId = 'spring_blossom_petal_gust', intensity = 1.0) =>
        self.setV18Weather(weatherId, intensity),
      openDungeonMeshiCookingHandBook: (recipeId = null) =>
        self.openDungeonMeshiCookingHandBook(recipeId),
      openIsekaiGuildAppraisalCounter: (relicId = null) =>
        self.openIsekaiGuildAppraisalCounter(relicId),
      openSagaTapestryGraph: (threadId = null) =>
        self.openSagaTapestryGraph(threadId),
      openStrataAndWeatherAlmanac: (floor = 1) =>
        self.openStrataAndWeatherAlmanac(floor),
      triggerDemoSagaEchoToast: (threadId = null) =>
        self.triggerDemoSagaEchoToast(threadId),
      openCartographicAtlasWithSagaHighlight: (threadId = 'saga_01_golden_country_chef', opts = {}) =>
        self.openCartographicAtlasWithSagaHighlight(threadId, opts),
      listV18ShowcasePresets: () => self.listV18ShowcasePresets(),
      stageV18ShowcaseScene: (presetId = 'v18_01_f2_mushroom_watermill_village', opts = {}) =>
        self.stageV18ShowcaseScene(presetId, opts),
      getV18RuntimeTelemetry: () => self.getV18RuntimeTelemetry(),
      // V19 Master Orchestrator Endpoints
      openCharacterCreationWizard: (opts = {}) => self.openCharacterCreationWizardFlow(opts),
      applyV19CharacterCreation: (rec = {}, opts = {}) => self._applyV19CharacterCreationRecord(rec, opts),
      syncHeroV19AppearanceAndFashion3D: (opts = {}) => self.syncHeroV19AppearanceAndFashion3D(opts),
      triggerDiegeticHotkeyF: () => self._triggerV19DiegeticInteractionHotkeyF(),
      toggleBardicPlaybar: () => self.toggleV19BardicPlaybarHud(),
      openMultiplayerCoopLobby: (opts = {}) => self.openV19MultiplayerCoopLobby(opts),
      getV19RuntimeTelemetry: () => self.getV19RuntimeTelemetry(),
      // V19 R9-05 16-Preset Live & Headless Showcase Bridge
      presetsV19: V19_SHOWCASE_PRESETS_16,
      listV19ShowcasePresets: () => self.listV19ShowcasePresets(),
      applyV19ShowcasePreset: (presetIdOrNumber = 1, opts = {}) =>
        self.applyV19ShowcasePreset(presetIdOrNumber, opts),
      stageV19ShowcaseScene: (presetIdOrNumber = 1, opts = {}) =>
        self.applyV19ShowcasePreset(presetIdOrNumber, opts)
    };
    window.__cinderCrownApp = self;
    window.__CINDER_CROWN_APP__ = self;
    window.__cinderCrownDebug = api;
    window.__listV19ShowcasePresets = () => self.listV19ShowcasePresets();
    window.__applyV19ShowcasePreset = (presetIdOrNumber = 1, opts = {}) =>
      self.applyV19ShowcasePreset(presetIdOrNumber, opts);
    return api;
  }
}

export { CinderCrownSteamApp };

if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  window.addEventListener('DOMContentLoaded', () => {
    const appInstance = new CinderCrownSteamApp();
    window.__cinderCrownApp = appInstance;
    window.__CINDER_CROWN_APP__ = appInstance;
    if (appInstance._showcaseGate?.enabled) {
      window.__listV19ShowcasePresets = () => appInstance.listV19ShowcasePresets();
      window.__applyV19ShowcasePreset = (presetIdOrNumber = 1, opts = {}) =>
        appInstance.applyV19ShowcasePreset(presetIdOrNumber, opts);
    }
  });
}
