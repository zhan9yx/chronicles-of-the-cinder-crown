/**
 * src/rules/UnifiedRulesAndNarrativeBridge.js
 * 《烬冠之门》(Chronicles of the Cinder Crown) — V18 Unified D&D 5e / Isekai Rules, Ecology, Culinary, Relics & 38-Chain / 12-Saga Narrative Bridge
 *
 * Unifies all V18 systems into one cohesive single-import runtime bridge:
 * - 102 Wilderness Fauna & Isekai/Dungeon Monster Ecology Weakness Profiles
 * - 17 Playable Races (incl. 5 V18 Isekai Lineages) & 12 Classes / 28 Subclasses (incl. 4 V18 Isekai Subclasses)
 * - 44 Feats (incl. 16 V17 Open-World Tactical Feats + 12 V18 Isekai & Dungeon Ecology Feats)
 * - 84 Expanded Grimoire Spells (incl. 18 V18 Isekai & Ecology Spells) & 190+ Unified Spells/Actions
 * - 122+ Base Items, 8-Tier F~SSS Monster Cores, 12 Spatial Curios, 14 Unappraised + 14 Appraised Isekai Relics
 * - 16 Legendary 4-Piece Sets (+ 6 Core 3-Piece Sets = 22 Total Sets) & 15-Power Three Diplomatic Treaties
 * - 73 Weapons (61 Forged/Trophy Blueprints + 12 Isekai/Delicious-in-Dungeon Signature Weapons) & Core Inlay
 * - 36 Monster Culinary Ingredients & 28 Delicious-in-Dungeon Monster Feasts (93 Total Culinary Recipes)
 * - 38 Multi-Stage Interlocking Quest Chains (151 Stages / 485 Total Narrative & Echo Branches)
 * - 32 Dynamic Isekai World Events, 12 Interconnected Continental Sagas (60 Nodes), 80 Lore Books & House Notes,
 *   88 Dynamic Tavern Rumors, 51 Bounty Contracts, and 24 Surface/Subterranean Named Isekai NPC Dialogue Trees
 * - Cross-System Closed-Loop Action Executor: executeUnifiedIsekaiAction(actionType, payload, worldState)
 *
 * Pure ES Module — Zero external dependencies, STRICTLY ZERO Unicode emojis, ZERO spaced middle-dots.
 */

let _registeredCombatActionBridge = null;

/**
 * Registers the authoritative CombatActionRegistry implementation from
 * `src/combat/CombatActionRegistry.js` without introducing a static circular import.
 */
export function registerCombatActionRegistryBridge(bridgeApi) {
  if (bridgeApi && typeof bridgeApi === 'object') {
    _registeredCombatActionBridge = bridgeApi;
  }
  return _registeredCombatActionBridge;
}

import {
  ABILITIES,
  BACKGROUNDS,
  UNIVERSAL_ACTION_IDS,
  SPELLS_AND_ACTIONS,
  BG3CombatEngine,
  PARTY_TEMPLATES,
  ENEMY_TEMPLATES,
  MOUNT_AND_PACK_BEAST_TACTICAL_PROFILES,
  MONSTER_ECOLOGICAL_WEAKNESS_PROFILES,
  evaluateMonsterEcologicalWeaknessAndButchery,
  inferMonsterEcologicalSpeciesId,
  applyMountAndPackBeastTacticalEffects,
  evaluateSpatialTacticalModifiers,
  resolveElementalSurfaceComboReaction,
  rollSkillCheck,
  getEffectiveAC,
  getAbilityMod,
  getProficiencyBonus,
  getSpellSaveDC,
  getSpellAttackBonus,
  addCondition,
  removeCondition,
  hasCondition
} from '../rules/DnD5eCombatAndSpells.js';

import {
  FACTION_LEGENDARY_EQUIPMENT_SETS_12,
  ISEKAI_LEGENDARY_EQUIPMENT_SETS_4,
  LEGENDARY_EQUIPMENT_SETS_16,
  EQUIPMENT_SET_BONUSES_V10,
  ISEKAI_AND_ECOLOGY_AFFIXES_16,
  CREATURE_WEAKNESS_PROFILES_V10,
  GUILD_RANK_BONUSES_V10,
  MEAL_BUFF_PRESETS_V10,
  applyGuildRankToUnitV10,
  applyMealBuffToUnitV10,
  evaluateEquippedSetBonusesV10,
  evaluateUnitV10CombatModifiers,
  equipAffixItemOnUnitV10
} from './CombatMathAndAffixLootV10.js';

import {
  WEAPON_FAMILIES_12,
  BEDROCK_INSCRIPTION_TIERS_3,
  WEAPON_FAMILY_BEDROCK_INSCRIPTIONS_12,
  ALL_44_WEAPON_BLUEPRINTS,
  ALL_WEAPON_BLUEPRINTS_V18,
  WEAPON_BLUEPRINTS_BY_ID,
  ISEKAI_SIGNATURE_WEAPONS_V18,
  ISEKAI_SIGNATURE_WEAPONS_BY_ID,
  ISEKAI_MONSTER_CORES_8_TIERS,
  ISEKAI_MONSTER_CORE_RANKS_8,
  LEGENDARY_4PC_SETS_V18_16,
  WeaponSmithingWorkshop,
  applyBedrockInscriptionToWeapon,
  computeWeaponCombatProfile,
  inlayMonsterCoreIntoWeapon,
  forgeIsekaiSignatureWeapon,
  evaluateWeaponBedrockAndCoreSetResonance,
  injectWeaponSkillIntoCharacter
} from './WeaponBuildsAndSmithingSystem.js';

import {
  ProgressionSystem,
  DND5E_FEATS,
  ITEM_CATALOG,
  ISEKAI_ITEMS_AND_RELICS_CATALOG,
  ISEKAI_MONSTER_CORES_CATALOG,
  ISEKAI_SPATIAL_AND_EXPLORATION_CURIOS_CATALOG,
  ISEKAI_UNAPPRAISED_RELICS_CATALOG,
  ISEKAI_REVEALED_APPRAISED_RELICS_CATALOG,
  ISEKAI_DUNGEON_PEDDLER_SCROLLS_CATALOG,
  MERCHANT_CATALOG,
  WORLD_TREASURE_CONTAINERS,
  EquipmentAndEconomyManager,
  TacticalHazardAndBossDirector,
  BATTLEFIELD_HAZARD_PRESETS,
  appraiseMysteryItem,
  applySpatialStorageCarryBonus,
  computePartySpatialCarryBonusKg,
  equipItemOnUnit,
  recomputeUnitEquipmentStats,
  grantPartyXP,
  registerUnifiedV19ReachableItemsCatalog
} from './ProgressionLootAndMerchants.js';

import {
  EXPANDED_PLAYABLE_RACES,
  ISEKAI_RACE_LINEAGES_V18,
  RACIAL_INNATE_ACTIONS,
  resolveRaceAndSubrace,
  applyRacial3DVoxelMorph,
  registerAllRaces
} from './expansions/PlayableRacesAndMorphs.js';

import {
  EXPANDED_CLASSES,
  EXPANDED_SUBCLASSES_BY_ID,
  ISEKAI_SUBCLASSES_V18,
  CLASS_SIGNATURE_ACTIONS,
  EXPANDED_FEATS,
  ISEKAI_FEATS_V18,
  buildExpandedClassCharacter,
  levelUpExpandedCharacter,
  buildExpandedSpellSlots,
  buildExpandedClassResources,
  installExpandedClassCombatHooks,
  V17_OPEN_WORLD_TACTICAL_FEATS_16,
  applyExpandedFeatToCharacter,
  WILD_SHAPE_BEAST_FORMS,
  applyWildShape3DMorph,
  revertWildShape3DMorph
} from './expansions/ClassesSubclassesAndFeats.js';

import {
  EXPANDED_PHB_SPELLS,
  EXPANDED_SPELL_LIST,
  EXPANDED_SPELL_SCROLLS,
  ELEMENTAL_SURFACE_COMBOS,
  SURFACE_DEFINITIONS,
  V17_ENVIRONMENTAL_AND_FACTION_SPELLS_18,
  V18_ISEKAI_AND_DUNGEON_ECOLOGY_SPELLS_18,
  injectExpandedSpellsIntoCatalog,
  resolveAdvancedSurfaceCombo,
  applyAdvancedSurfaceReactionAtPoint,
  getExpandedSpellsForClass
} from './expansions/ExpandedGrimoireSpells.js';

import {
  ALLOWED_TERRAINS_BY_SPECIES,
  FAUNA_CAPSULE_RADII,
  FAUNA_LOOT_AND_INGREDIENT_TABLE,
  ISEKAI_AND_DUNGEON_MONSTER_CATALOG,
  ISEKAI_AND_DUNGEON_MONSTER_BY_ID,
  PREDATOR_PREY_FOOD_CHAIN_MATRIX
} from '../world/WildernessFaunaAndEcology3D.js';

import {
  COOKING_INGREDIENTS,
  MONSTER_CULINARY_INGREDIENTS,
  MONSTER_CULINARY_INGREDIENT_LIST,
  DUNGEON_MESHI_RECIPES,
  DUNGEON_MESHI_RECIPES_BY_ID,
  CULINARY_RECIPES,
  RECIPES_BY_ID,
  CookingSystemV10,
  FishingAndCookingManager,
  preprocessMonsterIngredient
} from '../systems/FishingAndCookingSystem.js';

import {
  AdventurersGuildSystem,
  GUILD_RANKS,
  GUILD_RANK_ORDER,
  PROMOTION_TRIALS,
  ISEKAI_GUILD_COMMISSIONS,
  compareGuildRanks,
  guildCrystalAppraise
} from '../systems/AdventurersGuildSystem.js';

import {
  WORLD_ENCOUNTERS_CATALOG,
  WORLD_ENCOUNTERS_BY_ID,
  V18_ISEKAI_WORLD_EVENTS,
  V18_ISEKAI_WORLD_EVENTS_BY_ID,
  V19_DYNAMIC_WORLD_EVENTS_18,
  V19_DYNAMIC_WORLD_EVENTS_BY_ID,
  LogHorizonEncounterDirector,
  resolveEncounterChoice,
  resolveWorldEventChoice,
  evaluateIncomingSagaResonance
} from '../systems/LogHorizonEncountersAndWorldEvents.js';

import {
  DUNGEON_MESHI_ECOLOGICAL_PUZZLE_ARCHETYPES,
  DUNGEON_MESHI_ECOLOGICAL_PUZZLE_LIST,
  DUNGEON_MESHI_ECOLOGICAL_TOOLS,
  DUNGEON_PUZZLES_AND_MECHANISMS,
  DungeonMechanismController,
  resolvePuzzleInteraction
} from '../dungeons/InteractivePuzzlesAndTraps.js';

import {
  NarrativeDirector,
  InterconnectedWorldSagaEngine,
  INTERCONNECTED_SAGA_THREADS,
  INTERCONNECTED_SAGA_BY_ID,
  SUBTERRANEAN_SUNKEN_HOUSE_ARCHETYPES,
  COMPANION_PERSONAL_QUEST_CATALOG,
  EXHIBITS,
  RECRUITABLE_COMPANIONS,
  GORGE_LANDMARKS,
  SIDE_QUESTS,
  FACTIONS,
  V19_QUALITATIVE_BOND_BANDS,
  V19_QUALITATIVE_BOND_ORDER,
  V19_EMERGENT_MORTAL_AND_UNDERDARK_COMMISSIONS,
  V19_EMERGENT_COMMISSIONS_BY_ID,
  evaluateQualitativeBondBand,
  evaluateV19EmergentCommissionsForContext
} from '../narrative/EmergentQuestsAndLore.js';

import {
  FactionWorldSimulator,
  GLOBAL_FACTION_WORLD_SIMULATOR,
  FIFTEEN_POWER_DIPLOMACY_CATALOG,
  FIFTEEN_POWER_DIPLOMACY_MAP,
  DIPLOMATIC_TREATY_TYPES,
  DIPLOMATIC_TREATY_CATALOG,
  FACTION_HEIRLOOM_TREASURES,
  PolityJusticeAndPrisonDirector,
  WANTED_OUTLAW_WARRANTS_CATALOG,
  CIVIC_INFRACTION_RULES_CATALOG,
  resolveMacroPowerId
} from '../factions/FactionTerritoriesAndDiplomacy.js';

import {
  LORE_BOOKS_AND_LETTERS,
  LORE_BOOK_BY_ID,
  BOUNTY_CONTRACTS,
  BOUNTY_TROPHY_ITEMS,
  TAVERN_RUMORS_BY_REGION,
  LoreAndBountyManager
} from '../narrative/BooksRumorsAndBounties.js';

import {
  SIX_NEUTRAL_ENCLAVES_LORE_CATALOG,
  NEUTRAL_LEADER_DIALOGUE_TREES,
  FIFTEEN_POWER_TREATY_ENVOY_DIALOGUE_TREES,
  COMPANION_DESTINY_DIALOGUE_TREES,
  PATROL_AND_ARTISAN_DIALOGUE_TREES,
  ISEKAI_NPC_DIALOGUE_TREES,
  CAMPFIRE_AND_DUNGEON_HOUSE_BANTERS,
  V17_HYDROLOGY_WONDERS_ENCYCLOPEDIA,
  TEN_ANCIENT_LABYRINTH_MECHANISMS_CODEX,
  TWELVE_LEGENDARY_FACTION_SETS_LORE_CODEX,
  lookupIsekaiNpcDialogueTree,
  resolveDynamicEchoDialogue,
  getExpandedDialogueNode,
  advanceExpandedDialogueChoice,
  getV17WorldEncyclopediaSummary
} from '../data/WorldLoreAndDialogue.js';

import {
  WILDERNESS_VIGNETTES,
  WILDERNESS_ITEMS,
  COMPANION_BANTERS,
  LivingWorldDirector,
  BanterDirector,
  buildCampaignEpilogue,
  CROWN_FINALE_CHOICES,
  V19_LIVING_WORLD_FOOTPRINT_ECHOES,
  V19_MORTAL_VOCATION_EPILOGUE_ARCHETYPES,
  evaluateV19LivingWorldEchoes,
  evaluateV19MortalVocationArchetypes
} from '../narrative/LivingWorldAndEndings.js';

import {
  QUEST_CHAINS_GROUP_A,
  QUEST_CHAINS_GROUP_A_BY_ID,
  GROUP_A_RETROFIT_SAGA_AND_ECHOES,
  QuestChainExecutionEngine,
  GROUP_A_SETTLEMENT_ANCHORS,
  registerQuestChainsGroupA,
  evaluateCrossQuestEchoModifiers as evaluateCrossQuestEchoModifiersGroupA
} from '../quests/MultiStageQuestChainsA.js';

import {
  QUEST_CHAINS_GROUP_B,
  QUEST_CHAIN_B_BY_ID,
  GROUP_B_RETROFIT_SAGA_AND_ECHOES,
  QUEST_GROUP_B_RELICS,
  registerQuestChainsGroupB,
  evaluateCrossQuestEchoModifiers as evaluateCrossQuestEchoModifiersGroupB
} from '../quests/MultiStageQuestChainsB.js';

import { GLOBAL_CONTENT_REGISTRY } from '../registry/PolymorphicBaseClasses.js';

import {
  collectAllV19UnifiedItemsCatalog,
  resolveCanonicalV19ItemId
} from './ItemReachabilityGraphAuditor.js';

import {
  AuthoritativeQuestRewardBridge,
  auditAllQuestGraphsAndRewardBindings,
  resolveAuthoritativeCatalogItem
} from '../quests/QuestGraphAuditAndBindings.js';

import {
  FactionStandingService
} from '../factions/FactionStandingService.js';

import {
  runFullNarrativeAndDialogueVerification
} from '../narrative/NarrativeChoiceVerifier.js';

import {
  ALL_91_V19_WEAPON_BLUEPRINTS,
  V19_REALISTIC_ARMORY_WEAPONS_18
} from '../world/expansions/WeaponryAndForge12Classes.js';

import {
  STEAM_ACHIEVEMENTS,
  STEAM_ACHIEVEMENT_MAP,
  V19_STEAM_ACHIEVEMENTS,
  AchievementManager,
  QUALITATIVE_PET_BOND_BANDS_V19
} from '../platform/SteamPlatformAndSaves.js';

import {
  LEASABLE_PREMISES_CATALOG,
  LEASABLE_PREMISES_LIST,
  PREMISES_FIVE_ARCHETYPE_MODES_CATALOG,
  LeasablePremisesAndShopkeepingManager3D
} from '../systems/LeasablePremisesAndShopkeeping3D.js';

import {
  MAX_COOP_PARTY_PEERS,
  CANONICAL_ENSEMBLE_INSTRUMENTS_V19,
  CANONICAL_MARITIME_STATIONS,
  AuthoritativeRoomSession,
  createCoopMultiplayerSession
} from '../platform/MultiplayerNetcodeAndSync.js';

// ============================================================================
// 1. V18 UNIFIED MASTER CATALOGS & BOOTSTRAPPER
//    102 Ecology Profiles, 17 Races, 28 Subclasses, 44 Feats, 84 Spells (190+ Actions),
//    122+ Items / 14 Relics, 16 Legendary 4pc Sets (22 Total), 73 Weapons, 93 Recipes,
//    38 Quest Chains (151 Stages / 485 Branches), 32 Events, 12 Sagas (60 Nodes),
//    80 Books, 88 Rumors, 51 Bounties, 24 Isekai NPC Dialogue Trees
// ============================================================================

/**
 * Mutable-safe unified action & spell dictionary populated by bootstrapAllRulesAndCatalogs().
 * Merges SPELLS_AND_ACTIONS (139) + EXPANDED_PHB_SPELLS (84) + RACIAL_INNATE_ACTIONS (17) +
 * CLASS_SIGNATURE_ACTIONS (48) + Weapon Skills -> 190+ unique tactical actions & spells.
 */
let _bootstrappedCache = null;
let _isBootstrapping = false;

const _RAW_SPELLS_AND_ACTIONS = {};
const _RAW_ITEMS_CATALOG = {};
const _RAW_FEATS_CATALOG = {};

function _createLazyBootstrappedCatalogProxy(rawTarget) {
  const ensure = () => {
    if (!_bootstrappedCache && !_isBootstrapping) {
      bootstrapAllRulesAndCatalogs();
    }
    return rawTarget;
  };
  return new Proxy(rawTarget, {
    get(target, prop, receiver) {
      if (typeof prop === 'symbol') return Reflect.get(target, prop, receiver);
      ensure();
      return Reflect.get(target, prop, receiver);
    },
    set(target, prop, value, receiver) {
      if (!_bootstrappedCache && !_isBootstrapping && typeof prop !== 'symbol') {
        ensure();
      }
      return Reflect.set(target, prop, value, receiver);
    },
    has(target, prop) {
      ensure();
      return Reflect.has(target, prop);
    },
    ownKeys(target) {
      ensure();
      return Reflect.ownKeys(target);
    },
    getOwnPropertyDescriptor(target, prop) {
      if (typeof prop !== 'symbol') ensure();
      return Reflect.getOwnPropertyDescriptor(target, prop);
    }
  });
}

function _createLazyObjectProxy(builderFn) {
  const rawTarget = {};
  let built = false;
  const ensure = () => {
    if (!built) {
      built = true;
      const computed = builderFn();
      if (computed && typeof computed === 'object') {
        Object.assign(rawTarget, computed);
      }
    }
    return rawTarget;
  };
  return new Proxy(rawTarget, {
    get(target, prop, receiver) {
      if (typeof prop === 'symbol') return Reflect.get(target, prop, receiver);
      ensure();
      return Reflect.get(target, prop, receiver);
    },
    has(target, prop) {
      ensure();
      return Reflect.has(target, prop);
    },
    ownKeys(target) {
      ensure();
      return Reflect.ownKeys(target);
    },
    getOwnPropertyDescriptor(target, prop) {
      if (typeof prop !== 'symbol') ensure();
      return Reflect.getOwnPropertyDescriptor(target, prop);
    }
  });
}

function _createLazyArrayProxy(builderFn) {
  const rawTarget = [];
  let built = false;
  const ensure = () => {
    if (!built) {
      built = true;
      const items = builderFn();
      if (Array.isArray(items) && items.length > 0) {
        for (let i = 0; i < items.length; i++) {
          rawTarget.push(items[i]);
        }
      }
    }
    return rawTarget;
  };
  return new Proxy(rawTarget, {
    get(target, prop, receiver) {
      if (typeof prop !== 'symbol' || prop === Symbol.iterator) ensure();
      const val = Reflect.get(target, prop, receiver);
      return typeof val === 'function' ? val.bind(target) : val;
    },
    has(target, prop) {
      ensure();
      return Reflect.has(target, prop);
    },
    ownKeys(target) {
      ensure();
      return Reflect.ownKeys(target);
    },
    getOwnPropertyDescriptor(target, prop) {
      ensure();
      return Reflect.getOwnPropertyDescriptor(target, prop);
    }
  });
}

export const ALL_SPELLS_AND_ACTIONS = _createLazyBootstrappedCatalogProxy(_RAW_SPELLS_AND_ACTIONS);

/**
 * Unified Item, Relic, Spatial Curio, Monster Core, Set Piece, Weapon & Culinary Ingredient dictionary.
 * Merges ITEM_CATALOG (122 incl. 14 unappraised & 14 appraised relics, 8 monster cores, 12 spatial curios),
 * WILDERNESS_ITEMS, QUEST_GROUP_B_RELICS (12), FACTION_HEIRLOOM_TREASURES, BOUNTY_TROPHY_ITEMS (51),
 * 16 Legendary 4-Piece Set Items (64 pieces), 73 Weapons, 36 Monster Culinary Ingredients & 9 Ecological Tools.
 */
export const ALL_ITEMS_CATALOG = _createLazyBootstrappedCatalogProxy(_RAW_ITEMS_CATALOG);

/**
 * Unified 44 Feats dictionary merging DND5E_FEATS (8) + V17_OPEN_WORLD_TACTICAL_FEATS_16 (16) +
 * ISEKAI_FEATS_V18 (12) + EXPANDED_FEATS (44 canonical keys).
 */
export const ALL_FEATS_CATALOG = _createLazyBootstrappedCatalogProxy(_RAW_FEATS_CATALOG);

/**
 * Combined 73 V18 Weapons Catalog (61 Forged & Hostile Trophy Blueprints + 12 Isekai Signature Weapons).
 */
export const ALL_73_WEAPON_BLUEPRINTS = _createLazyArrayProxy(() => [
  ...(Array.isArray(ALL_WEAPON_BLUEPRINTS_V18) ? ALL_WEAPON_BLUEPRINTS_V18 : []),
  ...(Array.isArray(ISEKAI_SIGNATURE_WEAPONS_V18) ? ISEKAI_SIGNATURE_WEAPONS_V18 : [])
]);

export const ALL_73_WEAPONS_BY_ID = _createLazyObjectProxy(() =>
  ALL_73_WEAPON_BLUEPRINTS.reduce((acc, bp) => {
    if (bp?.id) acc[bp.id] = bp;
    return acc;
  }, {})
);

/**
 * V19 Unified 91 Weapons Catalog (including 18 Realistic Armory Weapons, Bows, Shields & Offhands).
 */
export const ALL_91_WEAPON_BLUEPRINTS = _createLazyArrayProxy(() =>
  Array.isArray(ALL_91_V19_WEAPON_BLUEPRINTS) && ALL_91_V19_WEAPON_BLUEPRINTS.length > 0
    ? [...ALL_91_V19_WEAPON_BLUEPRINTS]
    : [...ALL_73_WEAPON_BLUEPRINTS]
);

export const ALL_91_WEAPONS_BY_ID = _createLazyObjectProxy(() =>
  ALL_91_WEAPON_BLUEPRINTS.reduce((acc, bp) => {
    if (bp?.id) acc[bp.id] = bp;
    return acc;
  }, {})
);

/**
 * V19 Unified 92 Causal World Events Catalog & 80 Steam Achievements Catalog.
 */
export const ALL_92_CAUSAL_WORLD_EVENTS = _createLazyArrayProxy(() =>
  Array.isArray(WORLD_ENCOUNTERS_CATALOG) ? [...WORLD_ENCOUNTERS_CATALOG] : []
);

export const ALL_80_STEAM_ACHIEVEMENTS = _createLazyArrayProxy(() =>
  Array.isArray(STEAM_ACHIEVEMENTS) ? [...STEAM_ACHIEVEMENTS] : []
);

/**
 * Flattened array of all 88 Dynamic Tavern Rumors across 13 regions, preserving regionId & evolvedVariants.
 */
export const ALL_88_DYNAMIC_TAVERN_RUMORS = _createLazyArrayProxy(() =>
  Object.entries(TAVERN_RUMORS_BY_REGION || {}).flatMap(([regionId, list]) =>
    (Array.isArray(list) ? list : []).map((rumor, idx) => ({
      ...rumor,
      id: rumor.id || `rumor_${regionId}_${idx + 1}`,
      regionId
    }))
  )
);

/**
 * Combined 28 Cross-Quest Retrofit Saga & Echo Definitions (14 Group A + 14 Group B).
 */
export const UNIFIED_CROSS_QUEST_RETROFIT_ECHOES_28 = _createLazyObjectProxy(() => ({
  ...(GROUP_A_RETROFIT_SAGA_AND_ECHOES || {}),
  ...(GROUP_B_RETROFIT_SAGA_AND_ECHOES || {})
}));

/**
 * Canonical 1-to-1 bridge mapping all 16 Legendary 4-Piece Equipment Sets
 * (12 Faction Sets + 4 V18 Isekai/Labyrinth Sets) to Macro Powers / Guild Alliances.
 */
export const FACTION_SET_TO_MACRO_POWER_MAP = Object.freeze({
  set_chile_skywolf_nomad: 'neutral_steppe_nomad_khanate',
  set_ancient_oak_symbiosis: 'neutral_druidic_grove_circle',
  set_ironvein_redanvil_plate: 'kingdom_copperanvil_west',
  set_cloudpeak_astral_ascetic: 'neutral_astral_monastic_order',
  set_mithril_clockwork_artificer: 'neutral_clockwork_relic_expedition',
  set_mistfen_venom_apothecary: 'neutral_mistfen_apothecary_coven',
  set_caravanserai_wayfarer_escort: 'neutral_free_caravan_harbor_league',
  set_morningstar_royal_paladin: 'kingdom_crowncrag_east',
  set_silvermoon_bladesinger: 'neutral_astral_monastic_order',
  set_ironthorn_frostgate_legion: 'kingdom_frostspine_north',
  set_greyhaven_stormwake_corsair: 'kingdom_greyharbor_south',
  set_cindercrown_abyss_inquisitor: 'faction_cinder_abyss_cult',
  set_golden_country_gourmet: 'neutral_free_caravan_harbor_league',
  set_otherworlder_stargazer: 'neutral_clockwork_relic_expedition',
  set_orichalcum_guild_grandmaster: 'kingdom_crowncrag_east',
  set_dullahan_twilight_oath: 'kingdom_frostspine_north'
});

/**
 * Combined Array of all 38 Interlocking Multi-Stage Quest Chains
 * (19 Group A + 19 Group B = 151 Playable Stages / 485 Total Narrative & Echo Branches).
 */
export const ALL_QUEST_CHAINS = _createLazyArrayProxy(() => [
  ...(Array.isArray(QUEST_CHAINS_GROUP_A) ? QUEST_CHAINS_GROUP_A : Object.values(QUEST_CHAINS_GROUP_A || {})),
  ...(Array.isArray(QUEST_CHAINS_GROUP_B) ? QUEST_CHAINS_GROUP_B : Object.values(QUEST_CHAINS_GROUP_B || {}))
]);

const ISEKAI_SPECIES_TO_SAGA_AND_TOOL_MAP = Object.freeze({
  gelatinous_mana_slime: {
    linkedSagaId: 'saga_09_slime_aqueduct_purification_project',
    ecologicalToolId: 'chilchuck_iron_piton',
    butcheryRuleZh: '刺击悬浮八面魔核使其失活后，晾晒切条可得史莱姆干凝胶条'
  },
  walking_shriek_mushroom: {
    linkedSagaId: 'saga_01_golden_country_chef',
    ecologicalToolId: 'glowing_spore_bran_pouch',
    butcheryRuleZh: '顺菌褶纹理横向快刀切片保留伞盖鲜味汁液，忌水洗过度'
  },
  treasure_chest_mimic: {
    linkedSagaId: 'saga_04_greysail_mimic_smuggling_case',
    ecologicalToolId: 'true_eye_tuning_fork',
    butcheryRuleZh: '真眼音叉辨明空腔回音后以长针刺入关节缝，沸水脱壳取蟹钳白肉'
  },
  screaming_mandrake: {
    linkedSagaId: 'saga_07_mandrake_midnight_choir_earmuffs',
    ecologicalToolId: 'sheepwool_beeswax_earmuffs',
    butcheryRuleZh: '佩戴双层蜂蜡绵羊绒隔音耳罩阻断尖啸，切去头部叶片取肥厚块根炖煮'
  },
  colonial_living_armor: {
    linkedSagaId: 'saga_03_living_armor_old_veteran',
    ecologicalToolId: 'wormwood_incense_bundle',
    butcheryRuleZh: '点燃陈年苦艾草药束熏入甲缝令软体群生贝松脱，撬甲取肉蒜香快炒'
  },
  basilisk_cockatrice: {
    linkedSagaId: 'saga_05_petrified_gorge_cockatrice_mirror',
    ecologicalToolId: 'quicksilver_concave_mirror',
    butcheryRuleZh: '以水银凹面镜反折石化紫光制服母体，剔除毒腺后取鸡蛇兽丰腴腿肉慢炖'
  },
  giant_dungeon_scorpion: {
    linkedSagaId: 'saga_01_golden_country_chef',
    ecologicalToolId: 'dwarven_brass_folding_ruler',
    butcheryRuleZh: '斩断尾针毒囊并剥除甲壳，壳内雪白蝎肉久煮不老、鲜甜似龙虾'
  },
  kelpie_water_steed: {
    linkedSagaId: 'saga_09_slime_aqueduct_purification_project',
    ecologicalToolId: 'brass_canal_sluice_lever',
    butcheryRuleZh: '借暗渠水闸排干深潭后采集水马海藻鬃毛熬制昆布高汤并炼制防水脂油'
  },
  barometz_plant_lamb: {
    linkedSagaId: 'saga_01_golden_country_chef',
    ecologicalToolId: 'warm_ceylon_honey_tea',
    butcheryRuleZh: '切开藤茎脐带采收果肉型羊排，兼具成熟苹果果香与羔羊油脂风味'
  },
  crimson_labyrinth_red_dragon: {
    linkedSagaId: 'saga_11_sky_island_dragon_recipe_griffon_knight',
    ecologicalToolId: 'dwarven_brass_folding_ruler',
    butcheryRuleZh: '逆鳞下三寸刺破炎囊断火源，厚切赤龙霜降里脊以精金猛火铁锅炙烤'
  },
  dungeon_cleaner_beetle: {
    linkedSagaId: 'saga_10_dungeon_cleaner_unmovable_brick_cipher',
    ecologicalToolId: 'dwarven_brass_folding_ruler',
    butcheryRuleZh: '属于维持迷宫生态砖石自愈的益虫清道夫，宜以石匠折尺校准避让而非滥杀'
  },
  appraisal_grimoire_beholder: {
    linkedSagaId: 'saga_02_otherworlder_hoshino_pocketwatch',
    ecologicalToolId: 'hoshino_1924_pocketwatch',
    butcheryRuleZh: '扰乱主眼反魔锥后摘取透光晶状体，可研磨真眼鉴定透镜并入药明目清汤'
  },
  horned_almiraj_rabbit: {
    linkedSagaId: 'saga_08_almiraj_courier_camel_blizzard_rescue',
    ecologicalToolId: 'warm_ceylon_honey_tea',
    butcheryRuleZh: '高原雪山灵敏信使兽，投喂温热蜂蜜红茶与干草即可结交引路，严禁猎杀盟友信使'
  },
  dungeon_orc_forager: {
    linkedSagaId: 'saga_12_four_companions_campfire_hotpot_memories',
    ecologicalToolId: 'warm_ceylon_honey_tea',
    butcheryRuleZh: '地下半兽人采集团队通晓菌菇发酵秘技，以香料与啤酒交易可换取珍稀迷宫食材'
  },
  kobold_trapwright: {
    linkedSagaId: 'saga_10_dungeon_cleaner_unmovable_brick_cipher',
    ecologicalToolId: 'chilchuck_iron_piton',
    butcheryRuleZh: '以奇尔查克探针锁死绊线簧片解除机括，可回收精良齿轮与熏肉干粮'
  },
  harpy_cliff_songstress: {
    linkedSagaId: 'saga_11_sky_island_dragon_recipe_griffon_knight',
    ecologicalToolId: 'sheepwool_beeswax_earmuffs',
    butcheryRuleZh: '蜂蜡耳罩抵御魅惑歌咏，巢穴崖壁常遗落高营养巨型风鸟蛋'
  },
  dryad_blossom_spirit: {
    linkedSagaId: 'saga_07_mandrake_midnight_choir_earmuffs',
    ecologicalToolId: 'glowing_spore_bran_pouch',
    butcheryRuleZh: '花灵授粉结出的黄金乡南瓜与花蜜果实可直接入馔烘焙甜点'
  },
  demon_general_dullahan: {
    linkedSagaId: 'saga_06_dullahan_seventh_general_oath',
    ecologicalToolId: 'true_eye_tuning_fork',
    butcheryRuleZh: '圣银与阳炎净化瘴气锁链后解除无头骑士执念，遗留S阶黯炎魔核与银百合马刺'
  }
});

function inferFaunaDefaultWeaknesses(speciesId, lootRec) {
  const role = String(lootRec?.ecologicalRole || '').toLowerCase();
  const biomes = Array.isArray(lootRec?.nativeBiomes) ? lootRec.nativeBiomes.join(',') : '';
  if (speciesId.includes('frost') || speciesId.includes('snow') || speciesId.includes('polar') || biomes.includes('frost')) {
    return { weaknesses: ['Fire', 'Bludgeoning'], resistances: ['Cold'], coreTier: 'D' };
  }
  if (speciesId.includes('lava') || speciesId.includes('cinder') || speciesId.includes('salamander') || biomes.includes('volcan')) {
    return { weaknesses: ['Cold', 'Piercing'], resistances: ['Fire'], coreTier: 'C' };
  }
  if (speciesId.includes('fish') || speciesId.includes('trout') || speciesId.includes('crab') || speciesId.includes('eel') || role.includes('aquatic')) {
    return { weaknesses: ['Lightning', 'Piercing'], resistances: ['Cold'], coreTier: 'F' };
  }
  if (role.includes('apex') || role.includes('predator') || speciesId.includes('bear') || speciesId.includes('wolf') || speciesId.includes('griffon')) {
    return { weaknesses: ['Piercing', 'Fire'], resistances: [], coreTier: 'D' };
  }
  return { weaknesses: ['Piercing', 'Slashing'], resistances: [], coreTier: 'F' };
}

function buildUnified102FaunaAndMonsterEcologyTable() {
  const table = {};
  const speciesKeys = Object.keys(ALLOWED_TERRAINS_BY_SPECIES || {});
  const foodChainPredators = PREDATOR_PREY_FOOD_CHAIN_MATRIX || {};

  for (const speciesId of speciesKeys) {
    const allowedTerrains = ALLOWED_TERRAINS_BY_SPECIES[speciesId] || [];
    const lootRec = FAUNA_LOOT_AND_INGREDIENT_TABLE?.[speciesId] || null;
    const isekaiMonster = ISEKAI_AND_DUNGEON_MONSTER_BY_ID?.[speciesId] || null;
    const combatEco =
      MONSTER_ECOLOGICAL_WEAKNESS_PROFILES?.[speciesId] ||
      (speciesId === 'demon_general_dullahan' ? MONSTER_ECOLOGICAL_WEAKNESS_PROFILES?.headless_dullahan : null) ||
      (speciesId === 'crimson_labyrinth_red_dragon' ? MONSTER_ECOLOGICAL_WEAKNESS_PROFILES?.abyssal_flame_dragon : null) ||
      (speciesId === 'harpy_cliff_songstress' ? MONSTER_ECOLOGICAL_WEAKNESS_PROFILES?.siren_harpy : null) ||
      null;
    const sagaMeta = ISEKAI_SPECIES_TO_SAGA_AND_TOOL_MAP[speciesId] || null;
    const fallbackWeak = inferFaunaDefaultWeaknesses(speciesId, lootRec);

    const preyTargets = Array.isArray(foodChainPredators[speciesId]?.preySpecies)
      ? foodChainPredators[speciesId].preySpecies
      : Array.isArray(foodChainPredators[speciesId])
        ? foodChainPredators[speciesId]
        : [];

    const culinaryDrops = isekaiMonster?.culinaryIngredients?.length
      ? isekaiMonster.culinaryIngredients.map((c) => c.ingredientId || c.id || c.nameZh)
      : (lootRec?.ingredients || []).map((ing) => ing.ingredientId || ing.id || ing.nameZh);

    table[speciesId] = Object.freeze({
      speciesId,
      nameZh: isekaiMonster?.nameZh || lootRec?.nameZh || speciesId,
      nameEn: isekaiMonster?.nameEn || lootRec?.nameEn || speciesId,
      category: isekaiMonster ? 'isekai_dungeon_monster' : 'wilderness_or_companion_fauna',
      ecologicalRole: isekaiMonster?.family || lootRec?.ecologicalRole || 'fauna',
      temperament: lootRec?.temperament || (isekaiMonster ? 'dungeon_ecological' : 'neutral_wildlife'),
      allowedTerrains: [...allowedTerrains],
      habitatFloors: isekaiMonster?.habitatFloors ? [...isekaiMonster.habitatFloors] : [],
      capsuleRadiusM: Number(FAUNA_CAPSULE_RADII?.[speciesId] ?? 0.55),
      weaknesses: isekaiMonster?.weaknesses
        ? [...isekaiMonster.weaknesses]
        : combatEco?.weakDamageTypes
          ? [...combatEco.weakDamageTypes]
          : fallbackWeak.weaknesses,
      resistances: isekaiMonster?.resistances
        ? [...isekaiMonster.resistances]
        : combatEco?.resistantDamageTypes
          ? [...combatEco.resistantDamageTypes]
          : fallbackWeak.resistances,
      manaCoreRank: isekaiMonster?.manaStoneGrade || fallbackWeak.coreTier,
      manaCoreNameZh: isekaiMonster?.manaStoneNameZh || null,
      culinaryIngredientIds: culinaryDrops,
      recommendedEcologicalToolId: sagaMeta?.ecologicalToolId || combatEco?.counterItemIds?.[0] || null,
      butcheryAndCulinaryRuleZh:
        sagaMeta?.butcheryRuleZh ||
        isekaiMonster?.ecologyZh ||
        lootRec?.peacefulInteraction?.hintZh ||
        '遵循自然生态节律采集与料理处理，避免浪费猎物素材。',
      preySpeciesIds: preyTargets,
      linkedSagaId: sagaMeta?.linkedSagaId || null
    });
  }

  return Object.freeze(table);
}

/**
 * Complete 102-Species Wilderness Fauna & Isekai/Dungeon Monster Ecology Weakness Master Table.
 */
export const UNIFIED_102_FAUNA_AND_MONSTER_ECOLOGY_WEAKNESS_TABLE =
  _createLazyObjectProxy(() => buildUnified102FaunaAndMonsterEcologyTable());

/**
 * Looks up the unified V18 ecological weakness, habitat, monster core tier, and culinary prep profile
 * for any of the 102 creatures (or resolves enemy unit IDs / aliases automatically).
 */
export function lookupUnifiedCreatureEcologyProfile(speciesOrEnemyId) {
  if (!speciesOrEnemyId) return null;
  const raw = String(speciesOrEnemyId).trim();
  if (UNIFIED_102_FAUNA_AND_MONSTER_ECOLOGY_WEAKNESS_TABLE[raw]) {
    return UNIFIED_102_FAUNA_AND_MONSTER_ECOLOGY_WEAKNESS_TABLE[raw];
  }
  const inferred = inferMonsterEcologicalSpeciesId ? inferMonsterEcologicalSpeciesId(raw) : null;
  if (inferred && UNIFIED_102_FAUNA_AND_MONSTER_ECOLOGY_WEAKNESS_TABLE[inferred]) {
    return UNIFIED_102_FAUNA_AND_MONSTER_ECOLOGY_WEAKNESS_TABLE[inferred];
  }
  const lower = raw.toLowerCase();
  return (
    Object.values(UNIFIED_102_FAUNA_AND_MONSTER_ECOLOGY_WEAKNESS_TABLE).find(
      (entry) =>
        lower.includes(entry.speciesId.toLowerCase()) ||
        entry.nameZh.includes(raw)
    ) || null
  );
}

/**
 * Computes exact branch metrics across all 38 Quest Chains:
 * 38 Chains, 151 Stages, 457 Stage Choice Branches + 28 Cross-Quest Retrofit Echo Branches = 485 Total Branches.
 */
export function getQuestChainsBranchMetrics() {
  let totalStages = 0;
  let stageChoiceBranches = 0;
  for (const chain of ALL_QUEST_CHAINS) {
    const stages = Array.isArray(chain?.stages) ? chain.stages : [];
    totalStages += stages.length;
    for (const st of stages) {
      stageChoiceBranches += Array.isArray(st?.choices) ? st.choices.length : 0;
    }
  }
  const crossQuestEchoBranches = Object.keys(UNIFIED_CROSS_QUEST_RETROFIT_ECHOES_28).length;
  return {
    totalChains: ALL_QUEST_CHAINS.length,
    groupAChains: QUEST_CHAINS_GROUP_A.length,
    groupBChains: QUEST_CHAINS_GROUP_B.length,
    totalStages,
    stageChoiceBranches,
    crossQuestEchoBranches,
    totalBranches: stageChoiceBranches + crossQuestEchoBranches
  };
}

/**
 * Unified Cross-Quest & 12-Saga Echo Evaluator across all 38 Quest Chains (Group A + Group B).
 */
export function evaluateUnifiedCrossQuestEchoModifiers(
  questId,
  stageIndex = 0,
  completedQuests = [],
  sagaSnapshot = null
) {
  if (QUEST_CHAINS_GROUP_A_BY_ID && QUEST_CHAINS_GROUP_A_BY_ID[questId]) {
    return evaluateCrossQuestEchoModifiersGroupA(questId, stageIndex, completedQuests, sagaSnapshot);
  }
  if (QUEST_CHAIN_B_BY_ID && QUEST_CHAIN_B_BY_ID[questId]) {
    return evaluateCrossQuestEchoModifiersGroupB(questId, stageIndex, completedQuests, sagaSnapshot);
  }
  const resA = evaluateCrossQuestEchoModifiersGroupA(questId, stageIndex, completedQuests, sagaSnapshot);
  if (resA?.ok) return resA;
  return evaluateCrossQuestEchoModifiersGroupB(questId, stageIndex, completedQuests, sagaSnapshot);
}

function normalizeUnifiedItemRecord(id, raw) {
  if (!raw || typeof raw !== 'object') return null;
  const rawSlotCandidate =
    typeof raw.slot === 'string' && raw.slot.trim().length > 0
      ? raw.slot.trim()
      : typeof raw.equipSlot === 'string' && raw.equipSlot.trim().length > 0
        ? raw.equipSlot.trim()
        : (raw.category === 'consumable' ? 'consumable' : raw.category || 'material');
  const slot =
    rawSlotCandidate === 'weapon' || rawSlotCandidate === 'dualHands'
      ? 'mainHand'
      : rawSlotCandidate === 'offhand'
        ? 'offHand'
        : String(rawSlotCandidate);
  return {
    ...raw,
    id: String(raw.id || id),
    name: String(raw.name || raw.nameZh || id),
    slot,
    category: raw.category || slot,
    rarity: raw.rarity || 'uncommon',
    icon: raw.icon || 'icon_scroll',
    value: Number(raw.value ?? raw.goldValue ?? raw.baseValueGold ?? 45),
    goldValue: Number(raw.goldValue ?? raw.value ?? raw.baseValueGold ?? 45),
    description: String(raw.description || raw.descZh || raw.effect || raw.stat || raw.lore || ''),
    lore: String(raw.lore || raw.loreZh || raw.description || raw.descZh || '')
  };
}

/**
 * Installs unified Grimoire Spell (84), Racial Innate Action (17), and BG3 Surface Alchemy
 * execution hooks onto BG3CombatEngine alongside installExpandedClassCombatHooks.
 */
export function installUnifiedGrimoireAndRacialCombatHooks(CombatEngineClass = BG3CombatEngine) {
  if (!CombatEngineClass?.prototype) return CombatEngineClass;

  installExpandedClassCombatHooks(CombatEngineClass);

  const proto = CombatEngineClass.prototype;
  if (proto._unifiedBridgeHooksInstalled) {
    return CombatEngineClass;
  }
  proto._unifiedBridgeHooksInstalled = true;

  const prevExecuteAction = proto.executeAction;
  proto.executeAction = function unifiedExecuteAction(params = {}) {
    const {
      actorId,
      actionId,
      targetId = null,
      targetPoint = null,
      upcastSlotLevel = null,
      useScroll = false
    } = params;

    if (!actionId || SPELLS_AND_ACTIONS[actionId] || CLASS_SIGNATURE_ACTIONS[actionId]) {
      const baseRes = prevExecuteAction.call(this, params);
      const def = ALL_SPELLS_AND_ACTIONS[actionId];
      if (baseRes?.ok && def?.damageType) {
        const actor = this.combatants.get(actorId);
        const target = targetId ? this.combatants.get(targetId) : null;
        const impactPt = targetPoint || (target ? target.position : actor?.position);
        if (impactPt) {
          applyAdvancedSurfaceReactionAtPoint(
            this,
            impactPt,
            def.damageType,
            actorId,
            def.aoeRadius || def.aoe?.radius || 2.5
          );
        }
      }
      return baseRes;
    }

    const actionDef =
      ALL_SPELLS_AND_ACTIONS[actionId] || GLOBAL_CONTENT_REGISTRY.spellsAndActions.get(actionId);
    const actor = this.combatants.get(actorId);
    if (!actor || !actionDef) {
      return { ok: false, reason: '无效的施动者或未知的法术与战技。' };
    }
    if (actor.hp <= 0) {
      return { ok: false, reason: '濒死角色无法施展动作。' };
    }

    const effCost = this.getEffectiveActionCost(actor, actionDef);
    if (effCost === 'action' && actor.action < 1) {
      return { ok: false, reason: '本回合标准动作已耗尽。' };
    }
    if (effCost === 'bonus' && actor.bonusAction < 1) {
      return { ok: false, reason: '本回合附赠动作已耗尽。' };
    }
    if (effCost === 'reaction' && actor.reaction < 1) {
      return { ok: false, reason: '本回合反应已耗尽。' };
    }

    const target = targetId ? this.combatants.get(targetId) : null;
    const point = targetPoint || (target ? { ...target.position } : { ...actor.position });

    if (actionDef.range > 0 && actionDef.targetType !== 'self') {
      const dist = this.distance2D(actor.position, point);
      if (dist > actionDef.range + 0.5) {
        return {
          ok: false,
          reason: `目标超出《${actionDef.name}》射程（${dist.toFixed(1)}m > ${actionDef.range}m）。`
        };
      }
    }

    let castLevel = Number(actionDef.level || 0);
    if (castLevel > 0 && !useScroll) {
      const slotRes = this._consumeSpellSlot(actor, castLevel, upcastSlotLevel);
      if (!slotRes.ok) return slotRes;
      castLevel = slotRes.castLevel;
    }

    if (effCost === 'action') actor.action -= 1;
    if (effCost === 'bonus') actor.bonusAction -= 1;
    if (effCost === 'reaction') actor.reaction -= 1;

    if (actionDef.concentration) {
      if (actor.concentratingOn) {
        this.breakConcentration(actor, `改换专注维持《${actionDef.name}》`);
      }
      actor.concentratingOn = {
        spellId: actionDef.id,
        spellName: actionDef.name,
        targetIds: target ? [target.id] : [],
        surfaceId: null
      };
    }

    if (actionDef.attackType === 'teleport' || actionId === 'githyanki_astral_step') {
      const destY =
        point.y !== undefined ? Number(point.y) : this.getElevationAt(point.x, point.z, actor.position.y);
      actor.position = { x: Number(point.x), y: destY, z: Number(point.z) };
      this.log(
        `${actor.name} 施展《${actionDef.name}》，瞬移跃迁至 (${actor.position.x.toFixed(1)}, 高程 ${actor.position.y.toFixed(1)}m, ${actor.position.z.toFixed(1)})。`,
        'spell',
        actionDef.icon || 'icon_scroll'
      );
      return { ok: true, position: { ...actor.position } };
    }

    if (
      actionDef.attackType === 'self_buff' ||
      actionDef.attackType === 'buff' ||
      actionDef.attackType === 'reaction_mitigation'
    ) {
      const recipient = target && actionDef.targetType === 'ally' ? target : actor;
      const condName =
        actionDef.grantsCondition ||
        actionDef.applyCondition ||
        actionDef.inflictsCondition ||
        `buff_${actionDef.id}`;
      addCondition(recipient, condName, actionDef.durationTurns || 4, actor.id);

      if (actionId === 'haste') {
        recipient.action = (recipient.action || 0) + 1;
        recipient.acBonusTemp = (recipient.acBonusTemp || 0) + 2;
        recipient.moveRemaining = Number(
          ((recipient.moveRemaining || recipient.baseMoveSpeed) * 2).toFixed(2)
        );
      } else if (actionId === 'mirror_image') {
        recipient.acBonusTemp = (recipient.acBonusTemp || 0) + 3;
      } else if (actionId === 'armor_of_agathys' || actionId === 'false_life') {
        const tempGain = 5 * Math.max(1, castLevel);
        recipient.tempHp = Math.max(recipient.tempHp || 0, tempGain);
      } else if (actionId === 'stones_endurance') {
        const conMod = getAbilityMod(actor.abilities.CON);
        const mit = this.roller.rollFormula('1d12', { extraFlat: conMod }).total;
        actor.tempHp = (actor.tempHp || 0) + mit;
      } else if (actionId === 'revivify' && recipient.hp <= 0) {
        recipient.hp = 1;
      }

      this.log(
        `${actor.name} 施展《${actionDef.name}》，赋予 ${recipient.name} 状态加持。`,
        'spell',
        actionDef.icon || 'icon_shield'
      );
      return { ok: true, buffedUnitId: recipient.id, condition: condName };
    }

    if (actionDef.surfaceType || actionDef.surfaceEffect) {
      const surf = this.addSurface({
        type: actionDef.surfaceType || actionDef.surfaceEffect,
        x: point.x,
        y: point.y,
        z: point.z,
        radius: actionDef.aoeRadius || actionDef.aoe?.radius || 3.5,
        turnsRemaining: 4,
        ownerId: actor.id
      });
      if (actor.concentratingOn) actor.concentratingOn.surfaceId = surf.id;
    }

    if (actionDef.attackType === 'melee_spell') {
      if (!target) return { ok: false, reason: `《${actionDef.name}》需要指定敌方目标。` };
      const spellAtk = getSpellAttackBonus(actor);
      const d20 = this.roller.rollD20({ modifier: spellAtk, advantage: actor.hidden });
      actor.hidden = false;
      const ac = getEffectiveAC(target);
      const hit = d20.isCrit || (!d20.isFumble && d20.total >= ac);
      if (!hit) {
        this.log(
          `${actor.name} 施展《${actionDef.name}》攻击 ${target.name}（${d20.total} vs AC ${ac}）——未命中。`,
          'spell',
          actionDef.icon
        );
        return { ok: true, hit: false, attackRoll: d20 };
      }
      let formula = actionDef.damageDice || actionDef.damageFormula || '1d8';
      if (actionDef.level === 0 && actor.level >= 5 && actionDef.cantripScaleLv5) {
        formula = actionDef.cantripScaleLv5;
      }
      const dmgRoll = this.roller.rollFormula(formula, { isCrit: d20.isCrit });
      const dealt = this._applyDamage(target, dmgRoll.total, actionDef.damageType || 'Force', actor.id);
      if (actionDef.inflictsCondition) {
        addCondition(target, actionDef.inflictsCondition, 2, actor.id);
      }
      if (actionDef.id === 'shocking_grasp') {
        target.reaction = 0;
      }
      if (actionDef.knockbackMeters && target.hp > 0) {
        const pullOrPushOrigin =
          actionDef.knockbackMeters < 0
            ? {
                x: target.position.x + (target.position.x - actor.position.x),
                y: target.position.y,
                z: target.position.z + (target.position.z - actor.position.z)
              }
            : actor.position;
        this.applyForcedDisplacement(
          pullOrPushOrigin,
          target,
          Math.abs(actionDef.knockbackMeters),
          actor.id
        );
      }
      if (actionDef.damageType) {
        applyAdvancedSurfaceReactionAtPoint(
          this,
          target.position,
          actionDef.damageType,
          actor.id,
          2.0
        );
      }
      this.log(
        `${actor.name} 施展《${actionDef.name}》${d20.isCrit ? '【暴击】' : ''}命中 ${target.name}，造成 ${dealt} 点伤害！`,
        'spell',
        actionDef.icon
      );
      return { ok: true, hit: true, isCrit: d20.isCrit, damage: dealt };
    }

    const res = this._resolveSpellExecution(actor, actionDef, { target, point, castLevel });
    if (res?.ok && actionDef.damageType) {
      applyAdvancedSurfaceReactionAtPoint(
        this,
        point,
        actionDef.damageType,
        actor.id,
        actionDef.aoeRadius || actionDef.aoe?.radius || 2.5
      );
    }
    return res;
  };

  return CombatEngineClass;
}

/**
 * 1. bootstrapAllRulesAndCatalogs()
 * Unifies and registers all V18 master catalogs:
 * - 84 EXPANDED_PHB_SPELLS + 17 RACIAL_INNATE_ACTIONS + 48 CLASS_SIGNATURE_ACTIONS + Base Actions -> 190+ Spells/Actions
 * - 44 Canonical Feats (EXPANDED_FEATS = 44 incl. V17 16 + V18 12)
 * - 122+ ITEM_CATALOG (incl. 14 Unappraised + 14 Appraised Relics, 8 Monster Cores, 12 Spatial Curios) +
 *   16 Legendary 4-Piece Sets (64 set pieces) + 73 Weapons + 36 Monster Culinary Ingredients + 9 Ecological Tools
 * - 17 Playable Races, 12 Classes / 28 Subclasses, and 38 Multi-Stage Quest Chains (151 Stages / 485 Branches)
 */
export function bootstrapAllRulesAndCatalogs(opts = {}) {
  const { targetSpellsCatalog = null, forceRebuild = false } = opts || {};
  if (_bootstrappedCache && !forceRebuild) {
    if (
      targetSpellsCatalog &&
      typeof targetSpellsCatalog === 'object' &&
      !Object.isFrozen(targetSpellsCatalog) &&
      Object.isExtensible(targetSpellsCatalog)
    ) {
      Object.assign(targetSpellsCatalog, _RAW_SPELLS_AND_ACTIONS);
    }
    return _bootstrappedCache;
  }

  _isBootstrapping = true;
  try {
  for (const [id, def] of Object.entries(SPELLS_AND_ACTIONS)) {
    ALL_SPELLS_AND_ACTIONS[id] = def;
    GLOBAL_CONTENT_REGISTRY.registerSpellOrAction(def);
  }

  injectExpandedSpellsIntoCatalog(ALL_SPELLS_AND_ACTIONS);

  for (const [id, def] of Object.entries(RACIAL_INNATE_ACTIONS)) {
    ALL_SPELLS_AND_ACTIONS[id] = def;
    GLOBAL_CONTENT_REGISTRY.registerSpellOrAction(def);
  }

  for (const [id, def] of Object.entries(CLASS_SIGNATURE_ACTIONS)) {
    ALL_SPELLS_AND_ACTIONS[id] = def;
    GLOBAL_CONTENT_REGISTRY.registerSpellOrAction(def);
  }

  for (const [id, def] of Object.entries(V17_ENVIRONMENTAL_AND_FACTION_SPELLS_18 || {})) {
    ALL_SPELLS_AND_ACTIONS[id] = def;
    GLOBAL_CONTENT_REGISTRY.registerSpellOrAction(def);
  }

  for (const [id, def] of Object.entries(V18_ISEKAI_AND_DUNGEON_ECOLOGY_SPELLS_18 || {})) {
    ALL_SPELLS_AND_ACTIONS[id] = def;
    GLOBAL_CONTENT_REGISTRY.registerSpellOrAction(def);
  }

  for (const featSrc of [
    DND5E_FEATS,
    EXPANDED_FEATS,
    V17_OPEN_WORLD_TACTICAL_FEATS_16,
    ISEKAI_FEATS_V18
  ]) {
    if (!featSrc || typeof featSrc !== 'object') continue;
    for (const [fid, fdef] of Object.entries(featSrc)) {
      ALL_FEATS_CATALOG[fid] = fdef;
    }
  }

  for (const maybeMutable of [SPELLS_AND_ACTIONS, targetSpellsCatalog]) {
    if (
      maybeMutable &&
      typeof maybeMutable === 'object' &&
      !Object.isFrozen(maybeMutable) &&
      Object.isExtensible(maybeMutable)
    ) {
      Object.assign(maybeMutable, ALL_SPELLS_AND_ACTIONS);
    }
  }

  const itemSources = [
    ITEM_CATALOG,
    ISEKAI_ITEMS_AND_RELICS_CATALOG,
    ISEKAI_UNAPPRAISED_RELICS_CATALOG,
    ISEKAI_REVEALED_APPRAISED_RELICS_CATALOG,
    ISEKAI_MONSTER_CORES_CATALOG,
    ISEKAI_SPATIAL_AND_EXPLORATION_CURIOS_CATALOG,
    ISEKAI_DUNGEON_PEDDLER_SCROLLS_CATALOG,
    WILDERNESS_ITEMS,
    QUEST_GROUP_B_RELICS,
    FACTION_HEIRLOOM_TREASURES,
    BOUNTY_TROPHY_ITEMS,
    MONSTER_CULINARY_INGREDIENTS,
    DUNGEON_MESHI_ECOLOGICAL_TOOLS
  ];
  for (const src of itemSources) {
    if (!src || typeof src !== 'object') continue;
    for (const [id, raw] of Object.entries(src)) {
      const normalized = normalizeUnifiedItemRecord(id, raw);
      if (normalized) {
        ALL_ITEMS_CATALOG[normalized.id] = normalized;
      }
    }
  }

  // Register all 16 Legendary 4-Piece Equipment Sets (12 Faction + 4 V18 Isekai)
  for (const [setId, setDef] of Object.entries(LEGENDARY_EQUIPMENT_SETS_16 || {})) {
    if (!Array.isArray(setDef?.pieces)) continue;
    setDef.pieces.forEach((piece) => {
      const pieceId = piece.id || `${setId}_${piece.slot}`;
      ALL_ITEMS_CATALOG[pieceId] = normalizeUnifiedItemRecord(pieceId, {
        id: pieceId,
        setId,
        name: piece.pieceTitle || piece.name || pieceId,
        slot: piece.slot,
        category: piece.slot,
        rarity: 'legendary',
        icon: 'icon_crown',
        value: 520,
        description: `${setDef.name}四件套部件（${piece.slot}）`,
        lore: TWELVE_LEGENDARY_FACTION_SETS_LORE_CODEX[setId]?.loreOriginZh || setDef.lore || setDef.name
      });
    });
  }

  // Register all 73 V18 Weapon Blueprints & all 91 V19 Weapon Blueprints into ALL_ITEMS_CATALOG
  for (const wp of [...ALL_73_WEAPON_BLUEPRINTS, ...ALL_91_WEAPON_BLUEPRINTS]) {
    if (!wp?.id) continue;
    if (!ALL_ITEMS_CATALOG[wp.id]) {
      ALL_ITEMS_CATALOG[wp.id] = normalizeUnifiedItemRecord(wp.id, {
        ...wp,
        id: wp.id,
        name: wp.nameZh || wp.name || wp.id,
        slot: wp.slot || 'mainHand',
        category: 'weapon',
        rarity: wp.rarity || 'very_rare',
        icon: wp.icon || 'icon_sword',
        value: Number(wp.valueGold ?? wp.value ?? 480),
        description: wp.passiveTraitZh || wp.descriptionZh || wp.description || wp.nameZh || wp.name
      });
    }
  }

  // V19 R9-10: Synchronize the entire 1,810+ Reachable Unified Items Catalog (garments, 36 dyes,
  // 399 dishes/wines/tableware, 12 instruments/36 scores, ores/ingots/potions, 185 furnishings,
  // vessels/charters, critter materials, civic & subterranean wares) into ALL_ITEMS_CATALOG
  const v19UnifiedCatalog = collectAllV19UnifiedItemsCatalog();
  if (v19UnifiedCatalog?.itemsList && Array.isArray(v19UnifiedCatalog.itemsList)) {
    if (typeof registerUnifiedV19ReachableItemsCatalog === 'function') {
      registerUnifiedV19ReachableItemsCatalog(v19UnifiedCatalog.itemsList);
    }
    for (const v19Item of v19UnifiedCatalog.itemsList) {
      if (!v19Item?.id) continue;
      if (!ALL_ITEMS_CATALOG[v19Item.id]) {
        const rawRef = v19Item.rawSourceRef && typeof v19Item.rawSourceRef === 'object' ? v19Item.rawSourceRef : {};
        ALL_ITEMS_CATALOG[v19Item.id] = normalizeUnifiedItemRecord(v19Item.id, {
          ...rawRef,
          id: v19Item.id,
          name: v19Item.nameZh || rawRef.nameZh || rawRef.name || v19Item.id,
          slot: (typeof rawRef.slot === 'string' && rawRef.slot) || rawRef.equipSlot || v19Item.domainCategory || 'material',
          category: v19Item.domainCategory || rawRef.category || 'material',
          rarity: v19Item.rarity || rawRef.rarity || 'uncommon',
          icon: rawRef.icon || 'icon_scroll',
          value: Number(v19Item.buyPrice ?? rawRef.value ?? rawRef.baseValue ?? 45),
          goldValue: Number(v19Item.buyPrice ?? rawRef.goldValue ?? 45),
          sellPrice: Number(v19Item.sellPrice ?? 18),
          primarySubsystem: v19Item.primarySubsystem,
          description: rawRef.description || rawRef.descZh || rawRef.effectZh || v19Item.nameZh || v19Item.id,
          lore: rawRef.lore || rawRef.loreZh || v19Item.nameZh || ''
        });
      }
    }
  }

  // Register any encounter-specific deeds, charters & trophies across all 92 Causal World Events
  // and V19 Dynamic World Events so zero unregistered ghost reward items can ever occur at runtime
  const registerEmbeddedEventRewardTree = (node, sourceTag = 'causal_world_event') => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      for (const el of node) registerEmbeddedEventRewardTree(el, sourceTag);
      return;
    }
    for (const [key, val] of Object.entries(node)) {
      if (['rewardItems', 'items', 'lootItems', 'grantedItems', 'bonusItems'].includes(key) && Array.isArray(val)) {
        for (const entry of val) {
          const rawId = typeof entry === 'string' ? entry : entry?.id || entry?.itemId;
          if (!rawId) continue;
          const canonicalId = resolveCanonicalV19ItemId ? resolveCanonicalV19ItemId(rawId) : rawId;
          if (canonicalId && ALL_ITEMS_CATALOG[canonicalId] && !ALL_ITEMS_CATALOG[rawId]) {
            ALL_ITEMS_CATALOG[rawId] = ALL_ITEMS_CATALOG[canonicalId];
          } else if (!ALL_ITEMS_CATALOG[rawId]) {
            const labelZh = (typeof entry === 'object' && (entry.nameZh || entry.name)) || rawId;
            ALL_ITEMS_CATALOG[rawId] = normalizeUnifiedItemRecord(rawId, {
              id: rawId,
              name: labelZh,
              slot: 'quest_trophy',
              category: sourceTag,
              rarity: 'rare',
              icon: 'icon_scroll',
              value: 75,
              description: `${labelZh}（动态世界事件与奇遇契证信物）`,
              lore: `${labelZh}——亲历世界因果奇遇所获的纪念契证或稀世物产。`
            });
          }
        }
      } else if (['rewardItemId', 'itemId', 'dropItemId', 'grantedItemId'].includes(key) && typeof val === 'string') {
        const canonicalId = resolveCanonicalV19ItemId ? resolveCanonicalV19ItemId(val) : val;
        if (canonicalId && ALL_ITEMS_CATALOG[canonicalId] && !ALL_ITEMS_CATALOG[val]) {
          ALL_ITEMS_CATALOG[val] = ALL_ITEMS_CATALOG[canonicalId];
        } else if (!ALL_ITEMS_CATALOG[val]) {
          const labelZh = node.nameZh || node.itemNameZh || val;
          ALL_ITEMS_CATALOG[val] = normalizeUnifiedItemRecord(val, {
            id: val,
            name: labelZh,
            slot: 'quest_trophy',
            category: sourceTag,
            rarity: 'rare',
            icon: 'icon_scroll',
            value: 75,
            description: `${labelZh}（动态世界奇遇契证信物）`
          });
        }
      } else if (typeof val === 'object') {
        registerEmbeddedEventRewardTree(val, sourceTag);
      }
    }
  };
  registerEmbeddedEventRewardTree(ALL_92_CAUSAL_WORLD_EVENTS, 'causal_world_event_trophy');
  registerEmbeddedEventRewardTree(V19_DYNAMIC_WORLD_EVENTS_18, 'v19_dynamic_world_event_trophy');
  registerEmbeddedEventRewardTree(V18_ISEKAI_WORLD_EVENTS, 'v18_isekai_event_trophy');

  registerAllRaces(GLOBAL_CONTENT_REGISTRY);
  for (const cls of Object.values(EXPANDED_CLASSES)) {
    GLOBAL_CONTENT_REGISTRY.registerClass(cls);
  }
  registerQuestChainsGroupA(GLOBAL_CONTENT_REGISTRY);
  registerQuestChainsGroupB(GLOBAL_CONTENT_REGISTRY);
  for (const chain of ALL_QUEST_CHAINS) {
    GLOBAL_CONTENT_REGISTRY.registerQuestChain(chain);
  }

  installExpandedClassCombatHooks(BG3CombatEngine);
  installUnifiedGrimoireAndRacialCombatHooks(BG3CombatEngine);

  const questMetrics = getQuestChainsBranchMetrics();
  const subracesCount = Object.values(EXPANDED_PLAYABLE_RACES).reduce(
    (sum, r) => sum + (Array.isArray(r.subraces) ? r.subraces.length : 0),
    0
  );
  const subclassesCount = Object.keys(EXPANDED_SUBCLASSES_BY_ID).length;

  _bootstrappedCache = {
    ok: true,
    spellsAndActions: ALL_SPELLS_AND_ACTIONS,
    totalSpellsAndActions: Object.keys(ALL_SPELLS_AND_ACTIONS).length,
    grimoireSpellsCount: Object.keys(EXPANDED_PHB_SPELLS).length,
    featsCount: Object.keys(ALL_FEATS_CATALOG).length,
    itemsCatalog: ALL_ITEMS_CATALOG,
    totalItems: Object.keys(ALL_ITEMS_CATALOG).length,
    baseItemCatalogCount: Object.keys(ITEM_CATALOG).length,
    unappraisedRelicsCount: Object.keys(ISEKAI_UNAPPRAISED_RELICS_CATALOG).length,
    appraisedRelicsCount: Object.keys(ISEKAI_REVEALED_APPRAISED_RELICS_CATALOG).length,
    legendaryFourPieceSetsCount: Object.keys(LEGENDARY_EQUIPMENT_SETS_16).length,
    totalEquipmentSetsCount: Object.keys(EQUIPMENT_SET_BONUSES_V10).length,
    weaponsCount: ALL_73_WEAPON_BLUEPRINTS.length,
    isekaiSignatureWeaponsCount: ISEKAI_SIGNATURE_WEAPONS_V18.length,
    monsterCoreTiersCount: Object.keys(ISEKAI_MONSTER_CORES_8_TIERS).length,
    monsterCulinaryIngredientsCount: Object.keys(MONSTER_CULINARY_INGREDIENTS).length,
    dungeonMeshiRecipesCount: DUNGEON_MESHI_RECIPES.length,
    totalCulinaryRecipesCount: CULINARY_RECIPES.length,
    ecologySpeciesCount: Object.keys(UNIFIED_102_FAUNA_AND_MONSTER_ECOLOGY_WEAKNESS_TABLE).length,
    racesCount: Object.keys(EXPANDED_PLAYABLE_RACES).length,
    isekaiRaceLineagesCount: Object.keys(ISEKAI_RACE_LINEAGES_V18).length,
    subracesCount,
    classesCount: Object.keys(EXPANDED_CLASSES).length,
    subclassesCount,
    questChainsCount: questMetrics.totalChains,
    totalQuestStages: questMetrics.totalStages,
    totalQuestBranches: questMetrics.totalBranches,
    isekaiWorldEventsCount: V18_ISEKAI_WORLD_EVENTS.length,
    interconnectedSagasCount: INTERCONNECTED_SAGA_THREADS.length,
    interconnectedSagaNodesCount: INTERCONNECTED_SAGA_THREADS.reduce(
      (s, t) => s + (t.nodes?.length || 0),
      0
    ),
    loreBooksCount: LORE_BOOKS_AND_LETTERS.length,
    dynamicTavernRumorsCount: ALL_88_DYNAMIC_TAVERN_RUMORS.length,
    bountyContractsCount: BOUNTY_CONTRACTS.length,
    isekaiNpcDialogueTreesCount: Object.keys(ISEKAI_NPC_DIALOGUE_TREES).length,
    weapons91Count: ALL_91_WEAPON_BLUEPRINTS.length,
    causalWorldEvents92Count: ALL_92_CAUSAL_WORLD_EVENTS.length,
    v19DynamicWorldEvents18Count: Array.isArray(V19_DYNAMIC_WORLD_EVENTS_18) ? V19_DYNAMIC_WORLD_EVENTS_18.length : 0,
    steamAchievements80Count: ALL_80_STEAM_ACHIEVEMENTS.length,
    v19EmergentCommissionsCount: V19_EMERGENT_MORTAL_AND_UNDERDARK_COMMISSIONS.length,
    registrySummary: GLOBAL_CONTENT_REGISTRY.getSummaryCounts()
  };
  return _bootstrappedCache;
  } finally {
    _isBootstrapping = false;
  }
}

/**
 * V19 R9-10: Audits every reward item reference across all 54 Multi-Stage Quest Chains,
 * 92 Causal World Events, 18 V19 Dynamic World Events, and 10 V19 Emergent Commissions
 * against ALL_ITEMS_CATALOG to guarantee 0 unregistered ghost items.
 */
export function auditAllNarrativeAndEventRewardItems() {
  if (!_bootstrappedCache && !_isBootstrapping) {
    bootstrapAllRulesAndCatalogs();
  }
  const checkedRefs = [];
  const unregisteredGhostItems = [];

  const singleRewardKeys = new Set([
    'itemRewardId',
    'rewardItemId',
    'yieldsExhibitId',
    'failItemRewardId',
    'bonusItemId',
    'trophyItemId',
    'dropItemId',
    'grantedItemId',
    'heirloomRelicId',
    'relicItemId',
    'itemId'
  ]);
  const arrayRewardKeys = new Set([
    'itemRewards',
    'rewardItemIds',
    'rewardItems',
    'yieldsExhibitIds',
    'items',
    'lootItems',
    'grantedItems',
    'bonusItems'
  ]);

  const recordRef = (sourceGroup, ownerId, itemId) => {
    if (!itemId || typeof itemId !== 'string' || !itemId.trim()) return;
    const cleanId = itemId.trim();
    checkedRefs.push({ sourceGroup, ownerId, itemId: cleanId });
    const canonical = resolveCanonicalV19ItemId ? resolveCanonicalV19ItemId(cleanId) : cleanId;
    const inBridgeCatalog = Boolean(ALL_ITEMS_CATALOG[cleanId] || ALL_ITEMS_CATALOG[canonical]);
    const inAuthoritativeCatalog = Boolean(resolveAuthoritativeCatalogItem(cleanId));
    if (!inBridgeCatalog || !inAuthoritativeCatalog) {
      unregisteredGhostItems.push({
        sourceGroup,
        ownerId,
        itemId: cleanId,
        inBridgeCatalog,
        inAuthoritativeCatalog
      });
    }
  };

  const scanRewardTree = (sourceGroup, ownerId, node) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      for (const el of node) scanRewardTree(sourceGroup, ownerId, el);
      return;
    }
    for (const [k, v] of Object.entries(node)) {
      if (arrayRewardKeys.has(k) && Array.isArray(v)) {
        for (const it of v) {
          if (typeof it === 'string') recordRef(sourceGroup, ownerId, it);
          else if (it && typeof it === 'object' && (it.id || it.itemId)) recordRef(sourceGroup, ownerId, it.id || it.itemId);
        }
      } else if (singleRewardKeys.has(k) && typeof v === 'string') {
        recordRef(sourceGroup, ownerId, v);
      } else if (typeof v === 'object' && v !== null) {
        scanRewardTree(sourceGroup, ownerId, v);
      }
    }
  };

  for (const comm of V19_EMERGENT_MORTAL_AND_UNDERDARK_COMMISSIONS) {
    scanRewardTree('V19_EMERGENT_COMMISSIONS', comm.id, comm);
  }
  for (const chain of ALL_QUEST_CHAINS) {
    scanRewardTree('ALL_QUEST_CHAINS_54', chain.id, chain);
  }
  scanRewardTree('GROUP_A_ECHOES', 'GROUP_A_ECHOES', GROUP_A_RETROFIT_SAGA_AND_ECHOES);
  scanRewardTree('GROUP_B_ECHOES', 'GROUP_B_ECHOES', GROUP_B_RETROFIT_SAGA_AND_ECHOES);
  scanRewardTree('SIDE_QUESTS', 'SIDE_QUESTS', SIDE_QUESTS);
  scanRewardTree('COMPANION_QUESTS', 'COMPANION_QUESTS', COMPANION_PERSONAL_QUEST_CATALOG);
  scanRewardTree('BOUNTY_CONTRACTS', 'BOUNTY_CONTRACTS', BOUNTY_CONTRACTS);
  scanRewardTree('WILDERNESS_VIGNETTES', 'WILDERNESS_VIGNETTES', WILDERNESS_VIGNETTES);
  scanRewardTree('NEUTRAL_LEADER_DIALOGUES', 'NEUTRAL_LEADER_DIALOGUES', NEUTRAL_LEADER_DIALOGUE_TREES);
  scanRewardTree('TREATY_ENVOY_DIALOGUES', 'TREATY_ENVOY_DIALOGUES', FIFTEEN_POWER_TREATY_ENVOY_DIALOGUE_TREES);
  scanRewardTree('COMPANION_DESTINY_DIALOGUES', 'COMPANION_DESTINY_DIALOGUES', COMPANION_DESTINY_DIALOGUE_TREES);
  scanRewardTree('PATROL_ARTISAN_DIALOGUES', 'PATROL_ARTISAN_DIALOGUES', PATROL_AND_ARTISAN_DIALOGUE_TREES);
  scanRewardTree('ISEKAI_NPC_DIALOGUES', 'ISEKAI_NPC_DIALOGUES', ISEKAI_NPC_DIALOGUE_TREES);
  for (const ev of ALL_92_CAUSAL_WORLD_EVENTS) {
    scanRewardTree('ALL_92_CAUSAL_WORLD_EVENTS', ev.id, ev);
  }
  for (const ev19 of V19_DYNAMIC_WORLD_EVENTS_18 || []) {
    scanRewardTree('V19_DYNAMIC_WORLD_EVENTS_18', ev19.id, ev19);
  }

  const questGraphAudit = auditAllQuestGraphsAndRewardBindings();

  return {
    ok: unregisteredGhostItems.length === 0 && questGraphAudit.ok,
    totalRegisteredItemsCount: Object.keys(ALL_ITEMS_CATALOG).length,
    checkedRewardReferencesCount: checkedRefs.length,
    unregisteredGhostItemsCount: unregisteredGhostItems.length,
    unregisteredGhostItems,
    questGraphAudit
  };
}

// Top-level eager bootstrapAllRulesAndCatalogs() deferred to lazy Proxy / first explicit call (V19 R12-06).

// ============================================================================
// 2. HERO CHARACTER CREATOR (17 Playable Races × 12 Classes / 28 Subclasses)
// ============================================================================

const LEGACY_ORIGIN_ALIASES = Object.freeze({
  cinder_human: { raceId: 'human', subraceId: 'variant_human' },
  high_elf: { raceId: 'elf', subraceId: 'high_elf' },
  wood_elf: { raceId: 'elf', subraceId: 'wood_elf' },
  drow: { raceId: 'elf', subraceId: 'drow' },
  shield_dwarf: { raceId: 'dwarf', subraceId: 'shield_dwarf' },
  gold_dwarf: { raceId: 'dwarf', subraceId: 'gold_dwarf' },
  duergar: { raceId: 'dwarf', subraceId: 'duergar' }
});

const LEGACY_CLASS_ALIASES = Object.freeze({
  battlemaster: { classId: 'fighter', subclassId: 'battle_master' },
  arcanist: { classId: 'wizard', subclassId: 'evocation' },
  stalker: { classId: 'ranger', subclassId: 'gloom_stalker' },
  cleric_bell: { classId: 'cleric', subclassId: 'light_domain' },
  shadowblade: { classId: 'rogue', subclassId: 'thief' },
  pactbinder: { classId: 'warlock', subclassId: 'fiend' }
});

const RELIC_TO_BACKGROUND_AND_ITEM = Object.freeze({
  relic_prism: {
    id: 'relic_prism',
    name: '修道院抄写员（裂冠秘铸护符）',
    icon: 'icon_scroll',
    backgroundId: 'monastery_scribe',
    relicItemId: 'split_crown_forged_amulet',
    desc: '通晓古圣堂葬仪与残卷辨伪（奥术、宗教熟练），随身佩戴《裂冠秘铸护符》。'
  },
  monastery_scribe: {
    id: 'monastery_scribe',
    name: '修道院抄写员（沉钟镇魂铜戒）',
    icon: 'icon_scroll',
    backgroundId: 'monastery_scribe',
    relicItemId: 'bell_ward_copper_ring',
    desc: '曾在沉钟修道院抄录十年税册与圣徒行传（奥术、宗教熟练），获授《沉钟镇魂铜戒》。'
  },
  mercenary_veteran: {
    id: 'mercenary_veteran',
    name: '雇佣老兵（断崖镇雷铁靴）',
    icon: 'icon_sword',
    backgroundId: 'mercenary_veteran',
    relicItemId: 'thundercliff_iron_boots',
    desc: '久经北境封锁线与灰烬战役（运动、威吓熟练），脚踏防推撞的《断崖镇雷铁靴》。'
  },
  relic_seal: {
    id: 'relic_seal',
    name: '雇佣老兵（破碎烬冠真印）',
    icon: 'icon_crown',
    backgroundId: 'mercenary_veteran',
    relicItemId: 'shattered_cinder_crown_true_seal',
    desc: '前王室灰旗卫队遗孤（运动、威吓熟练），怀揣冬至夜遗落的《破碎烬冠真印》。'
  },
  guild_smith_apprentice: {
    id: 'guild_smith_apprentice',
    name: '行会铁匠学徒（银汞窥视胸针）',
    icon: 'icon_anvil',
    backgroundId: 'guild_smith_apprentice',
    relicItemId: 'quicksilver_eye_brooch',
    desc: '观火辨矿、一眼识破假官银与退魔铭文（调查、洞悉熟练），佩戴《银汞窥视胸针》。'
  },
  relic_compass: {
    id: 'relic_compass',
    name: '行会铁匠学徒（银汞窥视胸针）',
    icon: 'icon_anvil',
    backgroundId: 'guild_smith_apprentice',
    relicItemId: 'quicksilver_eye_brooch',
    desc: '熟稔深炉冷铁成色与水银炉渣（调查、洞悉熟练），佩戴《银汞窥视胸针》。'
  },
  wilderness_outlander: {
    id: 'wilderness_outlander',
    name: '荒野巡林客（黑水走私客斗篷）',
    icon: 'icon_bow',
    backgroundId: 'wilderness_outlander',
    relicItemId: 'gorge_smuggler_cloak',
    desc: '熟知碎石峡谷暗渠与断崖高台（察觉、隐匿熟练），身披《黑水走私客斗篷》。'
  },
  relic_cloak: {
    id: 'relic_cloak',
    name: '荒野巡林客（黑水走私客斗篷）',
    icon: 'icon_hide',
    backgroundId: 'wilderness_outlander',
    relicItemId: 'gorge_smuggler_cloak',
    desc: '独行霜松岭与黑水河谷的斥候（察觉、隐匿熟练），身披《黑水走私客斗篷》。'
  }
});

const CLASS_STARTING_GEAR_LOADOUTS = Object.freeze({
  fighter: {
    mainHand: 'cold_iron_armorbreaker_longsword',
    offHand: 'ravencrown_nightwatch_shield',
    armor: 'quicksilver_tempered_chainmail'
  },
  wizard: {
    mainHand: 'starash_channeling_staff',
    offHand: null,
    armor: 'starweave_arcanist_vestment'
  },
  ranger: {
    mainHand: 'frostpine_recurve_bow',
    offHand: null,
    armor: 'frostpine_ranger_brigandine'
  },
  cleric: {
    mainHand: 'sunken_bell_silver_mace',
    offHand: 'abbey_bell_censer',
    armor: 'sunken_abbey_vigil_halfplate'
  },
  rogue: {
    mainHand: 'whispering_quicksilver_rapier',
    offHand: 'shadow_twin_hand_crossbow',
    armor: 'weathered_mercenary_leather'
  },
  warlock: {
    mainHand: 'cinder_pact_ritual_dagger',
    offHand: 'abbey_bell_censer',
    armor: 'starweave_arcanist_vestment'
  },
  paladin: {
    mainHand: 'cold_iron_armorbreaker_longsword',
    offHand: 'silverwatch_tower_aegis',
    armor: 'sunken_abbey_vigil_halfplate'
  },
  barbarian: {
    mainHand: 'ashforged_greatsword',
    offHand: null,
    armor: null
  },
  bard: {
    mainHand: 'whispering_quicksilver_rapier',
    offHand: 'shadow_twin_hand_crossbow',
    armor: 'weathered_mercenary_leather'
  },
  druid: {
    mainHand: 'starash_channeling_staff',
    offHand: 'goblin_oil_lantern_targe',
    armor: 'frostpine_ranger_brigandine'
  },
  monk: {
    mainHand: 'starash_channeling_staff',
    offHand: null,
    armor: null
  },
  sorcerer: {
    mainHand: 'cinder_pact_ritual_dagger',
    offHand: null,
    armor: 'starweave_arcanist_vestment'
  }
});

function buildCanonicalDialogueTags(race, subrace, cls, subclass) {
  const tags = new Set();
  const addBracketPair = (label) => {
    if (!label) return;
    const clean = String(label).replace(/^\[|\]$/g, '').trim();
    if (!clean) return;
    tags.add(`[${clean}]`);
  };

  addBracketPair(race?.dialogueTag || race?.name);
  addBracketPair(subrace?.dialogueTag || subrace?.name);
  addBracketPair(cls?.dialogueTag || cls?.shortName);
  addBracketPair(subclass?.shortName);

  if (race?.id === 'human') addBracketPair('人类');
  if (race?.id === 'elf') addBracketPair('精灵');
  if (subrace?.id === 'high_elf') addBracketPair('高等精灵');
  if (subrace?.id === 'wood_elf') addBracketPair('木精灵');
  if (subrace?.id === 'drow') addBracketPair('卓尔');
  if (race?.id === 'dwarf') addBracketPair('矮人');
  if (subrace?.id === 'shield_dwarf') addBracketPair('盾矮人');
  if (subrace?.id === 'gold_dwarf') addBracketPair('金矮人');
  if (subrace?.id === 'duergar') addBracketPair('灰矮人');
  if (race?.id === 'tiefling') addBracketPair('提夫林');
  if (race?.id === 'dragonborn') addBracketPair('龙裔');
  if (race?.id === 'githyanki' || race?.id === 'clifferry_folk') {
    addBracketPair('崖渡人');
    addBracketPair('崖渡族人');
  }
  if (race?.id === 'half_orc') addBracketPair('半兽人');
  if (race?.id === 'halfling') addBracketPair('半身人');
  if (race?.id === 'gnome') addBracketPair('侏儒');
  if (race?.id === 'half_elf') addBracketPair('半精灵');
  if (race?.id === 'aasimar') addBracketPair('阿斯莫');
  if (race?.id === 'goliath') addBracketPair('歌利亚');

  // V18 5 Isekai Lineages dialogue tags
  if (race?.id === 'beastkin_silverwolf_vanguard') {
    addBracketPair('银狼兽人');
    addBracketPair('兽人亚人');
  }
  if (race?.id === 'beastkin_ambercat_scout') {
    addBracketPair('琥珀猫兽人');
    addBracketPair('兽人亚人');
  }
  if (race?.id === 'half_elf_leyline_scholar') {
    addBracketPair('灵脉半精灵');
    addBracketPair('半精灵');
  }
  if (race?.id === 'hearth_dwarf_gourmet_smith') {
    addBracketPair('炉火美食矮人');
    addBracketPair('矮人');
    addBracketPair('魔物料理人');
  }
  if (race?.id === 'otherworld_star_traveler') {
    addBracketPair('异界星旅者');
    addBracketPair('异乡人');
  }

  return Array.from(tags);
}

/**
 * 2. createFullHeroCharacter(creatorForm = {})
 * Builds a protagonist across ANY of the 17 Playable Races and 12 Classes (28 Subclasses).
 */
export function createFullHeroCharacter(creatorForm = {}) {
  const heroId = creatorForm.id || 'hero_player';
  const heroName = String(creatorForm.heroName || creatorForm.name || '艾尔文·星烬').trim() || '艾尔文·星烬';
  const level = Math.min(12, Math.max(1, Number(creatorForm.level ?? 3) || 3));

  const rawOriginKey = creatorForm.raceId || creatorForm.originId || 'elf';
  const originAlias = LEGACY_ORIGIN_ALIASES[rawOriginKey] || null;
  const { race, subrace } = resolveRaceAndSubrace(
    originAlias ? originAlias.raceId : rawOriginKey,
    creatorForm.subraceId || originAlias?.subraceId || null
  );

  const rawClassKey = creatorForm.classId || 'paladin';
  const classAlias = LEGACY_CLASS_ALIASES[rawClassKey] || null;
  let resolvedClassId = classAlias ? classAlias.classId : rawClassKey;
  let resolvedSubclassId = creatorForm.subclassId || classAlias?.subclassId || null;

  if (!EXPANDED_CLASSES[resolvedClassId] && EXPANDED_SUBCLASSES_BY_ID[resolvedClassId]) {
    resolvedSubclassId = resolvedClassId;
    resolvedClassId = EXPANDED_SUBCLASSES_BY_ID[resolvedClassId].parentClassId;
  }
  const cls = EXPANDED_CLASSES[resolvedClassId] || EXPANDED_CLASSES.paladin;
  const subclass =
    cls.subclasses.find((s) => s.id === resolvedSubclassId) || cls.subclasses[0];

  const rawRelicKey = creatorForm.relicId || creatorForm.backgroundId || 'relic_prism';
  const relicMeta =
    RELIC_TO_BACKGROUND_AND_ITEM[rawRelicKey] || RELIC_TO_BACKGROUND_AND_ITEM.relic_prism;
  const backgroundId = BACKGROUNDS[creatorForm.backgroundId]
    ? creatorForm.backgroundId
    : relicMeta.backgroundId;
  const bg = BACKGROUNDS[backgroundId] || BACKGROUNDS.monastery_scribe;

  const rawBaseAbilities = { ...(creatorForm.baseAbilities || cls.recommendedStats) };

  const hero = buildExpandedClassCharacter({
    id: heroId,
    name: heroName,
    faction: creatorForm.faction || 'party',
    isPlayer: creatorForm.isPlayer !== undefined ? Boolean(creatorForm.isPlayer) : true,
    isCompanion: Boolean(creatorForm.isCompanion),
    raceId: 'human',
    classId: cls.id,
    subclassId: subclass?.id,
    backgroundId,
    level,
    baseAbilities: rawBaseAbilities,
    featIds: Array.isArray(creatorForm.featIds) ? creatorForm.featIds : [],
    extraSpells: Array.isArray(creatorForm.extraSpells) ? creatorForm.extraSpells : [],
    position: creatorForm.position || { x: 0, y: 0, z: 0 },
    portraitIcon: creatorForm.portraitIcon || subclass?.icon || cls.icon
  });

  for (const ab of ABILITIES) {
    hero.abilities[ab] = Number(rawBaseAbilities[ab]) || 10;
  }
  hero.resistances = [];
  race.applyToCharacter(hero, subrace?.id || null);

  hero.raceId = race.id;
  hero.subraceId = subrace?.id || null;
  hero.raceName = subrace?.name || race.name;
  hero.parentRaceName = race.name;
  hero.relicId = rawRelicKey;
  hero.voxelMorph = {
    ...(hero.voxelMorph || {}),
    raceId: race.id,
    subraceId: subrace?.id || null
  };

  const conMod = getAbilityMod(hero.abilities.CON);
  const dexMod = getAbilityMod(hero.abilities.DEX);
  const wisMod = getAbilityMod(hero.abilities.WIS);
  const draconicHpPerLv = cls.id === 'sorcerer' && subclass?.id === 'draconic_bloodline' ? 1 : 0;
  const racialHpPerLv =
    Number(race.bonusHpPerLevel || 0) + Number(subrace?.bonusHpPerLevel || 0);
  const toughHpPerLv = Array.isArray(hero.feats) && hero.feats.includes('tough') ? 2 : 0;
  const extraHpPerLv = draconicHpPerLv + racialHpPerLv + toughHpPerLv;

  const finalMaxHp = Math.max(
    1,
    cls.hitDie +
      conMod +
      extraHpPerLv +
      (level - 1) * (Math.floor(cls.hitDie / 2) + 1 + conMod + extraHpPerLv)
  );
  hero.maxHp = finalMaxHp;
  hero.hp = finalMaxHp;

  if (cls.id === 'barbarian') {
    hero.baseAC = Math.max(14, 10 + dexMod + conMod);
  } else if (cls.id === 'monk') {
    hero.baseAC = Math.max(14, 10 + dexMod + wisMod);
  } else if (cls.id === 'sorcerer') {
    hero.baseAC = subclass?.id === 'draconic_bloodline' ? 13 + dexMod : 12 + dexMod;
  } else if (cls.id === 'wizard') {
    hero.baseAC = 13 + dexMod;
  } else if (cls.id === 'rogue') {
    hero.baseAC = 12 + dexMod;
  }

  const mergedSkillSet = new Set([
    ...(hero.skillProficiencies || []),
    ...(hero.skills || []),
    ...(cls.defaultSkills || []),
    ...(bg.skills || [])
  ]);
  hero.skillProficiencies = Array.from(mergedSkillSet);

  const refreshedSlots = buildExpandedSpellSlots(cls.id, level, subclass?.id);
  hero.spellSlots = { ...refreshedSlots.slots };
  hero.maxSpellSlots = { ...refreshedSlots.maxSlots };
  hero.isPactMagic = refreshedSlots.type === 'pact';
  hero.pactSlots = refreshedSlots.pactSlots;
  hero.maxPactSlots = refreshedSlots.maxPactSlots;
  hero.pactSlotLevel = refreshedSlots.pactSlotLevel;

  const refreshedResources = buildExpandedClassResources(
    cls.id,
    subclass?.id,
    level,
    hero.abilities,
    race.id
  );
  hero.classResources = {
    ...refreshedResources,
    ...(hero.classResources?.relentlessEnduranceCharges ? { relentlessEnduranceCharges: 1 } : {}),
    ...(hero.classResources?.stonesEnduranceCharges ? { stonesEnduranceCharges: 1 } : {})
  };

  if (cls.id === 'wizard' && subclass?.id === 'abjuration' && level >= 2) {
    hero.tempHp = Math.max(hero.tempHp || 0, hero.classResources.arcaneWardMaxHp || 0);
  }

  const maxUnlockSpellLv =
    refreshedSlots.type === 'full' || refreshedSlots.type === 'pact'
      ? level >= 5
        ? 3
        : level >= 3
          ? 2
          : 1
      : refreshedSlots.type === 'half'
        ? level >= 5
          ? 2
          : 1
        : refreshedSlots.type === 'third' && level >= 3
          ? 1
          : -1;

  if (maxUnlockSpellLv >= 0) {
    const grimoirePicks = getExpandedSpellsForClass(cls.id, maxUnlockSpellLv).slice(0, 4);
    for (const sp of grimoirePicks) {
      if (!hero.knownActions.includes(sp.id)) {
        hero.knownActions.push(sp.id);
      }
    }
  }

  hero.knownActions = Array.from(new Set(hero.knownActions)).filter((actId) =>
    Boolean(ALL_SPELLS_AND_ACTIONS[actId])
  );

  const dialogueTags = buildCanonicalDialogueTags(race, subrace, cls, subclass);
  hero.dialogueTags = dialogueTags;
  hero.tags = Array.from(new Set([...(hero.tags || []), ...dialogueTags]));
  hero.bio = `${hero.raceName} | ${cls.shortName}（${subclass?.shortName || cls.shortName}） | 出身：${bg.name}`;

  hero.gold = Number(bg.startingGold || 25) + 35;
  hero.inventory = ['potion_of_healing', 'potion_of_healing', 'alchemist_fire_flask'];

  const loadout = CLASS_STARTING_GEAR_LOADOUTS[cls.id] || CLASS_STARTING_GEAR_LOADOUTS.fighter;
  const gearIdsToEquip = [
    loadout.mainHand,
    loadout.offHand,
    loadout.armor,
    relicMeta.relicItemId
  ].filter(Boolean);

  for (const itemId of gearIdsToEquip) {
    if (ITEM_CATALOG[itemId]) {
      equipItemOnUnit(hero, itemId, null);
    }
  }
  recomputeUnitEquipmentStats(hero);

  if (cls.id === 'barbarian') {
    hero.baseAC = Math.max(
      hero.baseAC,
      10 + getAbilityMod(hero.abilities.DEX) + getAbilityMod(hero.abilities.CON)
    );
  } else if (cls.id === 'monk') {
    hero.baseAC = Math.max(
      hero.baseAC,
      10 + getAbilityMod(hero.abilities.DEX) + getAbilityMod(hero.abilities.WIS)
    );
  } else if (cls.id === 'sorcerer' && subclass?.id === 'draconic_bloodline') {
    hero.baseAC = Math.max(hero.baseAC, 13 + getAbilityMod(hero.abilities.DEX));
  }

  return hero;
}

// ============================================================================
// 3. CHARACTER CREATOR UI CATALOG FOR DiegeticHudController.renderTitleAndCreator
// ============================================================================

function formatAbilityBonusesShort(bonuses = {}) {
  const parts = Object.entries(bonuses)
    .filter(([, val]) => Number(val) !== 0)
    .map(([ab, val]) => `${ab} ${val > 0 ? `+${val}` : val}`);
  return parts.length > 0 ? parts.join(' / ') : '自由血脉特质';
}

export function getCreatorCatalogForUI() {
  const origins = Object.values(EXPANDED_PLAYABLE_RACES).map((race) => {
    const subraces = (race.subraces || []).map((sr) => ({
      id: sr.id,
      parentRaceId: race.id,
      name: sr.name,
      nameEn: sr.nameEn || sr.id,
      icon: sr.icon || race.icon || 'icon_crown',
      dialogueTag: sr.dialogueTag || race.dialogueTag,
      abilityBonuses: { ...(sr.abilityBonuses || {}) },
      innateActions: [...(sr.innateActions || [])],
      passiveTraits: [...(sr.passiveTraits || [])],
      voxelMorph: { ...race.voxelMorph, ...(sr.voxelMorph || {}) },
      desc: `${formatAbilityBonusesShort(sr.abilityBonuses)} | ${(sr.passiveTraits || []).slice(0, 2).join('；') || race.lore}`
    }));

    const subNames = subraces.map((s) => s.name).join(' / ');
    const bonusText = formatAbilityBonusesShort(race.abilityBonuses);
    const traitPreview = (race.passiveTraits || [])[0] || race.lore;

    return {
      id: race.id,
      name: `${race.name}${race.nameEn ? ` ${race.nameEn}` : ''}`,
      shortName: race.name,
      nameEn: race.nameEn,
      icon: race.icon || 'icon_crown',
      dialogueTag: race.dialogueTag,
      isIsekaiLineageV18: Boolean(ISEKAI_RACE_LINEAGES_V18?.[race.id]),
      defaultSubraceId: subraces[0]?.id || null,
      abilityBonuses: { ...race.abilityBonuses },
      moveSpeed: race.moveSpeed,
      darkvision: race.darkvision,
      voxelMorph: { ...race.voxelMorph },
      desc: `${bonusText}${subNames ? `（亚种：${subNames}）` : ''} | ${traitPreview}`,
      lore: race.lore,
      subraces
    };
  });

  const isekaiSubclassIds = new Set(
    (Array.isArray(ISEKAI_SUBCLASSES_V18) ? ISEKAI_SUBCLASSES_V18 : []).map((s) => s.id)
  );

  const classes = Object.values(EXPANDED_CLASSES).map((cls) => {
    const subclasses = (cls.subclasses || []).map((sc) => ({
      id: sc.id,
      parentClassId: cls.id,
      name: sc.name,
      shortName: sc.shortName || sc.name,
      nameEn: sc.nameEn || sc.id,
      icon: sc.icon || cls.icon || 'icon_sword',
      unlockLevel: sc.unlockLevel || 1,
      isIsekaiSubclassV18: isekaiSubclassIds.has(sc.id),
      passiveTraits: [...(sc.passiveTraits || [])],
      signatureActions: Object.values(sc.levelUnlocks || {}).flat(),
      desc: (sc.passiveTraits || [])[0] || sc.lore || ''
    }));

    const subLabel = subclasses.map((s) => s.shortName).join(' / ');
    const casterTag =
      cls.casterProgression === 'full'
        ? `完整施法(${cls.spellcastingAbility})`
        : cls.casterProgression === 'half'
          ? `半施法(${cls.spellcastingAbility})`
          : cls.casterProgression === 'pact'
            ? `契约魔法(${cls.spellcastingAbility})`
            : `武艺专精(${cls.primaryAbility})`;

    return {
      id: cls.id,
      name: cls.name,
      shortName: cls.shortName,
      nameEn: cls.enName,
      icon: cls.icon || 'icon_sword',
      hitDie: cls.hitDie,
      primaryAbility: cls.primaryAbility,
      spellcastingAbility: cls.spellcastingAbility,
      casterProgression: cls.casterProgression,
      defaultSubclassId: subclasses[0]?.id || null,
      stats: `生命骰 d${cls.hitDie} | ${casterTag}`,
      desc: `道途分支：${subLabel}。${cls.lore}`,
      lore: cls.lore,
      subclasses
    };
  });

  const relics = [
    RELIC_TO_BACKGROUND_AND_ITEM.relic_prism,
    RELIC_TO_BACKGROUND_AND_ITEM.mercenary_veteran,
    RELIC_TO_BACKGROUND_AND_ITEM.guild_smith_apprentice,
    RELIC_TO_BACKGROUND_AND_ITEM.wilderness_outlander
  ].map((entry) => ({
    id: entry.id,
    name: entry.name,
    icon: entry.icon,
    desc: entry.desc,
    backgroundId: entry.backgroundId,
    relicItemId: entry.relicItemId
  }));

  return {
    origins,
    classes,
    relics
  };
}

// ============================================================================
// 3B. V17 + V18 RULES-NARRATIVE-DIPLOMACY-ECOLOGY CLOSED-LOOP EVALUATORS
//     Unifies 16 Legendary 4pc Sets (+ 6 3pc Sets = 22), 3-Tier Bedrock & 8-Tier
//     Monster Core +1 Virtual Piece (3+1 Resonance), 44 Feats, and 15-Power Treaties
// ============================================================================

export function evaluateUnitSetAndBedrockDiplomacyProfile(
  unit = null,
  factionSimulator = GLOBAL_FACTION_WORLD_SIMULATOR
) {
  const sim = factionSimulator || GLOBAL_FACTION_WORLD_SIMULATOR;
  const setEval = unit ? evaluateEquippedSetBonusesV10(unit) : { activeSets: [] };
  const pieceCounts = {};
  for (const activeEntry of setEval.activeSets || []) {
    if (activeEntry?.setId) {
      pieceCounts[activeEntry.setId] = Number(activeEntry.pieceCount || 0);
    }
  }

  if (unit?.equipment && typeof unit.equipment === 'object') {
    for (const eqVal of Object.values(unit.equipment)) {
      const itemObj = typeof eqVal === 'string' ? ALL_ITEMS_CATALOG[eqVal] : eqVal;
      if (itemObj?.setId && LEGENDARY_EQUIPMENT_SETS_16[itemObj.setId]) {
        const alreadyCounted = Boolean(
          unit.equippedAffixItems &&
            Object.values(unit.equippedAffixItems).some((a) => a && a.id === itemObj.id)
        );
        if (!alreadyCounted) {
          const bedrockVirt = Math.max(0, Number(itemObj.bedrockResonance?.virtualSetPieceBonus) || 0);
          const coreVirt = Math.max(0, Number(itemObj.inlaidMonsterCore?.virtualSetPieceBonus) || 0);
          const weight = 1 + Math.max(bedrockVirt, coreVirt);
          pieceCounts[itemObj.setId] = (pieceCounts[itemObj.setId] || 0) + weight;
        }
      }
    }
  }

  const rawPrimaryWeapon =
    unit?.meleeWeapon || unit?.rangedWeapon || unit?.equipment?.mainHand || null;
  const primaryWeapon =
    typeof rawPrimaryWeapon === 'string' ? ALL_ITEMS_CATALOG[rawPrimaryWeapon] : rawPrimaryWeapon;
  const forgedResonance =
    unit?.equippedWeaponCombatProfile?.bedrockResonance ||
    primaryWeapon?.bedrockResonance ||
    null;
  const equippedSetIdTokens = Object.entries(pieceCounts).flatMap(([sid, cnt]) =>
    Array(Math.max(0, Math.floor(Number(cnt) || 0))).fill(sid)
  );
  const coreResonance =
    primaryWeapon && typeof evaluateWeaponBedrockAndCoreSetResonance === 'function'
      ? evaluateWeaponBedrockAndCoreSetResonance(equippedSetIdTokens, primaryWeapon)
      : null;

  if (coreResonance?.targetSetId && coreResonance?.virtualSetPieceBonus > 0) {
    const tSet = coreResonance.targetSetId;
    if ((pieceCounts[tSet] || 0) >= 3 && (pieceCounts[tSet] || 0) < 4) {
      pieceCounts[tSet] = (pieceCounts[tSet] || 0) + 1;
    }
  }

  const bedrockTier = Number(forgedResonance?.tier || 0);
  const bedrockVirtualSetBonus = Math.max(
    Number(forgedResonance?.virtualSetPieceBonus || 0),
    Number(coreResonance?.virtualSetPieceBonus || 0)
  );

  const activeSetIds = [];
  const fourPieceSetIds = [];
  const honorificPowerIds = new Set();

  for (const [setId, count] of Object.entries(pieceCounts)) {
    if (count >= 2) {
      activeSetIds.push(setId);
      const linkedPower = FACTION_SET_TO_MACRO_POWER_MAP[setId];
      if (linkedPower) honorificPowerIds.add(linkedPower);
    }
    if (count >= 4) {
      fourPieceSetIds.push(setId);
    }
  }

  if (sim && typeof sim.getActiveTreaties === 'function') {
    for (const tr of sim.getActiveTreaties()) {
      if (tr.id === DIPLOMATIC_TREATY_TYPES.TRADE_RECIPROCITY_PACT) {
        honorificPowerIds.add(tr.powerId);
      }
    }
  }

  const unlockedHeirloomTreasures = [];
  for (const relic of Object.values(FACTION_HEIRLOOM_TREASURES)) {
    const unlockedViaSim = sim ? sim.canPurchaseHeirloomTreasure(relic.factionId) : { unlocked: false };
    const unlockedViaSet = honorificPowerIds.has(relic.factionId);
    if (unlockedViaSim.unlocked || unlockedViaSet) {
      const camelTariff = sim ? sim.getCamelCaravanTariffRate(relic.factionId) : null;
      unlockedHeirloomTreasures.push({
        ...relic,
        unlockedByTradeTreaty: Boolean(
          sim?.hasTreaty(relic.factionId, DIPLOMATIC_TREATY_TYPES.TRADE_RECIPROCITY_PACT)
        ),
        unlockedByFactionSet: activeSetIds.some(
          (sid) => FACTION_SET_TO_MACRO_POWER_MAP[sid] === relic.factionId
        ),
        effectivePriceGold:
          sim?.hasTreaty(relic.factionId, DIPLOMATIC_TREATY_TYPES.TRADE_RECIPROCITY_PACT) ||
          fourPieceSetIds.some((sid) => FACTION_SET_TO_MACRO_POWER_MAP[sid] === relic.factionId)
            ? relic.treatyPriceGold
            : relic.basePriceGold,
        camelTariffDiscountPct: camelTariff?.discountPct ?? 0
      });
    }
  }

  const featIds = Array.from(
    new Set([
      ...(Array.isArray(unit?.feats) ? unit.feats : []),
      ...(Array.isArray(unit?.featIds) ? unit.featIds : [])
    ])
  );

  return {
    pieceCounts,
    activeSetIds,
    fourPieceSetIds,
    bedrockTier,
    bedrockVirtualSetBonus,
    bedrockResonance: forgedResonance,
    monsterCoreResonance: coreResonance,
    honorificPowerIds: Array.from(honorificPowerIds),
    unlockedHeirloomTreasures,
    featIds
  };
}

export function computeUnifiedDiplomaticSkillCheckSpec(
  unit,
  skillName,
  baseDc,
  {
    factionSimulator = GLOBAL_FACTION_WORLD_SIMULATOR,
    targetPowerId = null,
    isMechanismCheck = false,
    extraDcDelta = 0
  } = {}
) {
  if (typeof baseDc !== 'number' || !Number.isFinite(baseDc)) {
    return {
      skill: skillName || null,
      baseDc: null,
      effectiveDc: null,
      totalDcDelta: 0,
      leylineTreatyDcDelta: 0,
      featDcDelta: 0,
      setResonanceDcDelta: 0,
      modifierNotes: []
    };
  }

  const sim = factionSimulator || GLOBAL_FACTION_WORLD_SIMULATOR;
  const profile = evaluateUnitSetAndBedrockDiplomacyProfile(unit, sim);
  const modifierNotes = [];

  let leylineTreatyDcDelta = 0;
  if (sim && typeof sim.getArcaneResearchDcModifier === 'function') {
    leylineTreatyDcDelta = isMechanismCheck
      ? sim.getArcaneResearchDcModifier('调查')
      : sim.getArcaneResearchDcModifier(skillName);
    if (leylineTreatyDcDelta < 0) {
      modifierNotes.push(`学术与灵脉共研协定（DC ${leylineTreatyDcDelta}）`);
    }
  }

  let featDcDelta = 0;
  const feats = new Set(profile.featIds);
  if (
    feats.has('ancient_ruin_mechanist') &&
    (isMechanismCheck || skillName === '调查' || skillName === '巧手')
  ) {
    featDcDelta -= 2;
    modifierNotes.push('专长《古代遗迹机械师》（DC -2）');
  }
  if (feats.has('steppe_caravan_pathfinder') && (skillName === '求生' || skillName === '驯兽')) {
    featDcDelta -= 1;
    modifierNotes.push('专长《荒原驼道寻路者》（DC -1）');
  }
  if (feats.has('mistfen_toxicologist') && (skillName === '医术' || skillName === '自然')) {
    featDcDelta -= 1;
    modifierNotes.push('专长《迷雾百草毒理师》（DC -1）');
  }
  if (feats.has('astral_bell_exorcist') && (skillName === '宗教' || skillName === '奥术')) {
    featDcDelta -= 1;
    modifierNotes.push('专长《星穹梵钟驱魔师》（DC -1）');
  }
  // V18 Isekai & Dungeon Ecology Feats bonuses
  if (
    (feats.has('true_eye_relic_appraiser') || feats.has('isekai_true_sight_appraiser')) &&
    (skillName === '调查' || skillName === '奥术' || skillName === '察觉')
  ) {
    featDcDelta -= 2;
    modifierNotes.push('专长《异界真眼鉴定师》（DC -2）');
  }
  if (
    (feats.has('labyrinth_monster_gastronomist') || feats.has('dungeon_gourmet_chef')) &&
    (skillName === '求生' || skillName === '自然')
  ) {
    featDcDelta -= 2;
    modifierNotes.push('专长《迷宫魔物美食家》（DC -2）');
  }
  if (
    feats.has('mimic_and_trap_whisperer') &&
    (isMechanismCheck || skillName === '巧手' || skillName === '察觉')
  ) {
    featDcDelta -= 2;
    modifierNotes.push('专长《宝箱怪与机括辨音手》（DC -2）');
  }

  let setResonanceDcDelta = 0;
  const resolvedPower = targetPowerId ? resolveMacroPowerId(targetPowerId) || targetPowerId : null;
  if (resolvedPower && profile.honorificPowerIds.includes(resolvedPower)) {
    const hasSetForPower = profile.activeSetIds.some(
      (sid) => FACTION_SET_TO_MACRO_POWER_MAP[sid] === resolvedPower
    );
    if (hasSetForPower) {
      setResonanceDcDelta = -1;
      modifierNotes.push('阵营传奇套装威仪共鸣（DC -1）');
    }
  }

  const totalDcDelta =
    leylineTreatyDcDelta + featDcDelta + setResonanceDcDelta + Number(extraDcDelta || 0);
  const effectiveDc = Math.max(5, Math.round(baseDc + totalDcDelta));

  return {
    skill: skillName,
    baseDc,
    effectiveDc,
    totalDcDelta,
    leylineTreatyDcDelta,
    featDcDelta,
    setResonanceDcDelta,
    grantsFourPieceAdvantage: Boolean(
      resolvedPower &&
        profile.fourPieceSetIds.some((sid) => FACTION_SET_TO_MACRO_POWER_MAP[sid] === resolvedPower)
    ),
    modifierNotes
  };
}

export function rollUnifiedBridgeSkillCheck(unit, skillName, baseDc, options = {}) {
  const spec = computeUnifiedDiplomaticSkillCheckSpec(unit, skillName, baseDc, options);
  const rollRes = rollSkillCheck(unit, skillName, spec.effectiveDc, {
    roller: options.roller || null,
    advantage: Boolean(options.advantage || spec.grantsFourPieceAdvantage),
    disadvantage: Boolean(options.disadvantage)
  });
  return {
    ...rollRes,
    baseDc: spec.baseDc,
    effectiveDc: spec.effectiveDc,
    leylineTreatyDcDelta: spec.leylineTreatyDcDelta,
    featDcDelta: spec.featDcDelta,
    setResonanceDcDelta: spec.setResonanceDcDelta,
    modifierNotes: spec.modifierNotes
  };
}

// ============================================================================
// 4. V18 CROSS-SYSTEM CLOSED-LOOP MAPPINGS FOR executeUnifiedIsekaiAction
// ============================================================================

const RELIC_TO_SAGA_AND_QUEST_ECHO_MAP = Object.freeze({
  unappraised_relic_mossy_pocketwatch: {
    sagaThreadId: 'saga_02_otherworlder_hoshino_pocketwatch',
    sagaNodeId: 'saga_02_node_3_guild_pocketwatch',
    questIds: ['quest_v18_02_otherworlder_astrolabe_covenant', 'chain_starfall_astrolabe'],
    rumorRegionId: 'settlement_copperanvil_hold',
    rumorEvolutionFlags: ['lore_saga02_hoshino_observatory_notes_read']
  },
  unappraised_relic_kana_blackiron_ring: {
    sagaThreadId: 'saga_06_dullahan_seventh_general_oath',
    sagaNodeId: 'saga_06_node_3_sunken_vestry_blood_vow',
    questIds: ['quest_v18_03_seventh_general_dullahan_requiem', 'chain_barrow_oathbreaker'],
    rumorRegionId: 'anchor_sunken_abbey',
    rumorEvolutionFlags: ['lore_saga06_dullahan_vestry_vow_read']
  },
  unappraised_relic_rusted_broken_holy_blade: {
    sagaThreadId: 'saga_06_dullahan_seventh_general_oath',
    sagaNodeId: 'saga_06_node_5_sacred_sword_pedestal_rest',
    questIds: ['quest_v18_03_seventh_general_dullahan_requiem'],
    rumorRegionId: 'anchor_sunken_abbey',
    rumorEvolutionFlags: ['lore_saga06_dullahan_vestry_vow_read']
  },
  unappraised_relic_mad_mage_armillary: {
    sagaThreadId: 'saga_02_otherworlder_hoshino_pocketwatch',
    sagaNodeId: 'saga_02_node_5_sunken_spire_revelation',
    questIds: ['quest_v18_02_otherworlder_astrolabe_covenant'],
    rumorRegionId: 'settlement_starfall_observatory',
    rumorEvolutionFlags: ['lore_saga02_hoshino_observatory_notes_read']
  },
  unappraised_relic_tarnished_golden_spoon: {
    sagaThreadId: 'saga_01_golden_country_chef',
    sagaNodeId: 'saga_01_node_2_inn_spice_ledger',
    questIds: ['quest_v18_01_sunken_golden_country_feast'],
    rumorRegionId: 'anchor_high_town',
    rumorEvolutionFlags: ['lore_saga01_royal_spice_ledger_read', 'lore_saga01_golden_country_almanac_read']
  },
  unappraised_relic_cracked_crimson_eyepatch: {
    sagaThreadId: 'saga_11_sky_island_dragon_recipe_griffon_knight',
    sagaNodeId: 'saga_11_node_1_fallen_meteor_tablet_rumor',
    questIds: ['quest_v18_10_sky_island_dragon_roast_and_old_griffon'],
    rumorRegionId: 'settlement_starfall_observatory',
    rumorEvolutionFlags: ['lore_v18_subterranean_houses_origin_read']
  },
  unappraised_relic_petrified_feather_cloak: {
    sagaThreadId: 'saga_11_sky_island_dragon_recipe_griffon_knight',
    sagaNodeId: 'saga_11_node_2_royal_stable_old_griffon',
    questIds: ['quest_v18_10_sky_island_dragon_roast_and_old_griffon'],
    rumorRegionId: 'anchor_faction_keep',
    rumorEvolutionFlags: ['bounty_bounty_43_sky_island_thunderplume_wyvern_hunt_completed']
  },
  unappraised_relic_muddy_porcelain_teacup: {
    sagaThreadId: 'saga_07_mandrake_midnight_choir_earmuffs',
    sagaNodeId: 'saga_07_node_3_buried_greenhouse_earmuffs',
    questIds: ['quest_v18_07_mandrake_choir_and_mistfen_witch'],
    rumorRegionId: 'settlement_myconid_grotto',
    rumorEvolutionFlags: ['lore_saga07_mistfen_taboo_read']
  },
  unappraised_relic_charred_cookbook_manuscript: {
    sagaThreadId: 'saga_01_golden_country_chef',
    sagaNodeId: 'saga_01_node_3_mill_monster_chef',
    questIds: ['quest_v18_01_sunken_golden_country_feast'],
    rumorRegionId: 'anchor_mill_gorge',
    rumorEvolutionFlags: ['lore_saga01_mill_spice_diary_read', 'lore_saga01_golden_country_almanac_read']
  },
  unappraised_relic_verdigris_compass_box: {
    sagaThreadId: 'saga_04_greysail_mimic_smuggling_case',
    sagaNodeId: 'saga_04_node_4_hermit_mimic_king_appraisal',
    questIds: ['quest_v18_06_mimic_syndicate_and_tax_vault', 'chain_greyhaven_customs'],
    rumorRegionId: 'dungeon_blackwake_cove',
    rumorEvolutionFlags: ['lore_saga04_mimic_smuggling_ledger_read']
  },
  unappraised_relic_silent_silver_bell: {
    sagaThreadId: 'saga_08_almiraj_courier_camel_blizzard_rescue',
    sagaNodeId: 'saga_08_node_2_pass_camel_low_bell_relay',
    questIds: ['quest_v18_09_almiraj_blizzard_and_camel_bell'],
    rumorRegionId: 'dungeon_ironthorn_tollgate',
    rumorEvolutionFlags: ['bounty_bounty_38_blizzard_shaft_yeti_and_surveyor_rescue_completed']
  },
  unappraised_relic_iron_collar_shackle: {
    sagaThreadId: 'saga_03_living_armor_old_veteran',
    sagaNodeId: 'saga_03_node_3_sunken_barracks_letter',
    questIds: ['quest_v18_05_living_armor_wedding_ring_homecoming'],
    rumorRegionId: 'anchor_faction_keep',
    rumorEvolutionFlags: ['lore_saga03_living_armor_garrison_letter_read']
  },
  unappraised_relic_blackened_buckler_plate: {
    sagaThreadId: 'saga_05_petrified_gorge_cockatrice_mirror',
    sagaNodeId: 'saga_05_node_3_sunken_glassblower_atelier',
    questIds: ['quest_v18_08_cockatrice_gorge_mirror_shield'],
    rumorRegionId: 'settlement_emerald_grove',
    rumorEvolutionFlags: ['lore_saga05_cockatrice_mirror_notes_read']
  },
  unappraised_relic_crystal_music_box: {
    sagaThreadId: 'saga_12_four_companions_campfire_hotpot_memories',
    sagaNodeId: 'saga_12_node_3_sunken_inn_kitchen_reunion_diary',
    questIds: ['quest_v18_01_sunken_golden_country_feast'],
    rumorRegionId: 'settlement_goldensheaf_hamlet',
    rumorEvolutionFlags: ['lore_saga12_reunion_hotpot_diary_read']
  }
});

function inferDishSagaAndQuestEchoBinding(recipeId) {
  const id = String(recipeId || '').toLowerCase();
  if (id.includes('living_armor')) {
    return {
      sagaThreadId: 'saga_03_living_armor_old_veteran',
      sagaNodeId: 'saga_03_node_4_one_armed_living_armor',
      questIds: ['quest_v18_05_living_armor_wedding_ring_homecoming', 'quest_v18_01_sunken_golden_country_feast'],
      rumorRegionId: 'anchor_faction_keep',
      rumorEvolutionFlags: ['lore_saga03_living_armor_garrison_letter_read']
    };
  }
  if (id.includes('mimic')) {
    return {
      sagaThreadId: 'saga_04_greysail_mimic_smuggling_case',
      sagaNodeId: 'saga_04_node_3_shipwright_mimic_hatchery',
      questIds: ['quest_v18_06_mimic_syndicate_and_tax_vault'],
      rumorRegionId: 'dungeon_blackwake_cove',
      rumorEvolutionFlags: ['lore_saga04_mimic_smuggling_ledger_read']
    };
  }
  if (id.includes('cockatrice')) {
    return {
      sagaThreadId: 'saga_05_petrified_gorge_cockatrice_mirror',
      sagaNodeId: 'saga_05_node_5_knights_unpetrified_awakening',
      questIds: ['quest_v18_08_cockatrice_gorge_mirror_shield', 'quest_v18_07_mandrake_choir_and_mistfen_witch'],
      rumorRegionId: 'settlement_emerald_grove',
      rumorEvolutionFlags: ['lore_saga05_cockatrice_mirror_notes_read']
    };
  }
  if (id.includes('mandrake')) {
    return {
      sagaThreadId: 'saga_07_mandrake_midnight_choir_earmuffs',
      sagaNodeId: 'saga_07_node_4_elder_choir_mandrake_harvest',
      questIds: ['quest_v18_07_mandrake_choir_and_mistfen_witch'],
      rumorRegionId: 'settlement_myconid_grotto',
      rumorEvolutionFlags: ['lore_saga07_mistfen_taboo_read']
    };
  }
  if (id.includes('dragon') || id.includes('wyvern')) {
    return {
      sagaThreadId: 'saga_11_sky_island_dragon_recipe_griffon_knight',
      sagaNodeId: 'saga_11_node_5_last_cloud_feast_flight',
      questIds: ['quest_v18_10_sky_island_dragon_roast_and_old_griffon'],
      rumorRegionId: 'settlement_starfall_observatory',
      rumorEvolutionFlags: ['bounty_bounty_43_sky_island_thunderplume_wyvern_hunt_completed']
    };
  }
  if (id.includes('hotpot') || id.includes('campfire')) {
    return {
      sagaThreadId: 'saga_12_four_companions_campfire_hotpot_memories',
      sagaNodeId: 'saga_12_node_5_four_companions_hotpot_vigil',
      secondarySaga: {
        sagaThreadId: 'saga_01_golden_country_chef',
        sagaNodeId: 'saga_01_node_3_mill_monster_chef'
      },
      questIds: ['quest_v18_01_sunken_golden_country_feast'],
      rumorRegionId: 'anchor_mill_gorge',
      rumorEvolutionFlags: [
        'lore_saga12_reunion_hotpot_diary_read',
        'lore_saga01_golden_country_almanac_read',
        'lore_saga01_mill_spice_diary_read'
      ]
    };
  }
  return {
    sagaThreadId: 'saga_01_golden_country_chef',
    sagaNodeId: 'saga_01_node_5_golden_country_banquet',
    questIds: ['quest_v18_01_sunken_golden_country_feast'],
    rumorRegionId: 'anchor_mill_gorge',
    rumorEvolutionFlags: [
      'lore_saga01_golden_country_almanac_read',
      'lore_saga01_mill_spice_diary_read'
    ]
  };
}

const ECOLOGICAL_PUZZLE_TO_SAGA_AND_QUEST_MAP = Object.freeze({
  living_armor_wormwood_smoke_brazier: {
    defaultToolId: 'wormwood_incense_bundle',
    sagaThreadId: 'saga_03_living_armor_old_veteran',
    sagaNodeId: 'saga_03_node_4_one_armed_living_armor',
    questIds: ['quest_v18_05_living_armor_wedding_ring_homecoming', 'quest_v18_01_sunken_golden_country_feast'],
    rumorRegionId: 'anchor_faction_keep',
    rumorEvolutionFlags: ['lore_saga03_living_armor_garrison_letter_read']
  },
  mimic_chest_acoustic_discerning_puzzle: {
    defaultToolId: 'true_eye_tuning_fork',
    sagaThreadId: 'saga_04_greysail_mimic_smuggling_case',
    sagaNodeId: 'saga_04_node_4_hermit_mimic_king_appraisal',
    questIds: ['quest_v18_06_mimic_syndicate_and_tax_vault', 'quest_v18_04_guild_orichalcum_promotion_chronicle'],
    rumorRegionId: 'dungeon_blackwake_cove',
    rumorEvolutionFlags: ['lore_saga04_mimic_smuggling_ledger_read']
  },
  walking_mushroom_spore_bridge_cultivator: {
    defaultToolId: 'glowing_spore_bran_pouch',
    sagaThreadId: 'saga_01_golden_country_chef',
    sagaNodeId: 'saga_01_node_4_flamecap_ingredient_hunt',
    questIds: ['quest_v18_01_sunken_golden_country_feast', 'chain_myconid_spore_memory'],
    rumorRegionId: 'settlement_myconid_grotto',
    rumorEvolutionFlags: ['lore_saga01_mushroom_broth_treatise_read']
  },
  sunken_canal_sluice_waterwheel_lock: {
    defaultToolId: 'brass_canal_sluice_lever',
    sagaThreadId: 'saga_09_slime_aqueduct_purification_project',
    sagaNodeId: 'saga_09_node_3_sunken_dyeworks_forty_tanks',
    questIds: ['quest_v18_04_guild_orichalcum_promotion_chronicle'],
    rumorRegionId: 'anchor_high_town',
    rumorEvolutionFlags: ['lore_saga09_slime_purification_report_read']
  },
  mandrake_honey_tea_harvest_bed: {
    defaultToolId: 'sheepwool_beeswax_earmuffs',
    sagaThreadId: 'saga_07_mandrake_midnight_choir_earmuffs',
    sagaNodeId: 'saga_07_node_4_elder_choir_mandrake_harvest',
    questIds: ['quest_v18_07_mandrake_choir_and_mistfen_witch'],
    rumorRegionId: 'settlement_myconid_grotto',
    rumorEvolutionFlags: ['lore_saga07_mistfen_taboo_read']
  },
  dungeon_cleaner_keystone_dovetail_wall: {
    defaultToolId: 'dwarven_brass_folding_ruler',
    sagaThreadId: 'saga_10_dungeon_cleaner_unmovable_brick_cipher',
    sagaNodeId: 'saga_10_node_4_rogue_ashlar_golem_recalibration',
    questIds: ['quest_v18_04_guild_orichalcum_promotion_chronicle'],
    rumorRegionId: 'anchor_mill_gorge',
    rumorEvolutionFlags: ['lore_saga10_unmovable_brick_blueprint_read']
  },
  subterranean_cottage_hearth_stewpot_station: {
    defaultToolId: 'warm_ceylon_honey_tea',
    sagaThreadId: 'saga_12_four_companions_campfire_hotpot_memories',
    sagaNodeId: 'saga_12_node_3_sunken_inn_kitchen_reunion_diary',
    questIds: ['quest_v18_01_sunken_golden_country_feast'],
    rumorRegionId: 'anchor_mill_gorge',
    rumorEvolutionFlags: ['lore_saga12_reunion_hotpot_diary_read']
  },
  otherworlder_hexagram_astrolabe_dial: {
    defaultToolId: 'hoshino_1924_pocketwatch',
    sagaThreadId: 'saga_02_otherworlder_hoshino_pocketwatch',
    sagaNodeId: 'saga_02_node_5_sunken_spire_revelation',
    questIds: ['quest_v18_02_otherworlder_astrolabe_covenant'],
    rumorRegionId: 'settlement_starfall_observatory',
    rumorEvolutionFlags: ['lore_saga02_hoshino_observatory_notes_read']
  },
  cockatrice_quicksilver_mirror_duel: {
    defaultToolId: 'quicksilver_concave_mirror',
    sagaThreadId: 'saga_05_petrified_gorge_cockatrice_mirror',
    sagaNodeId: 'saga_05_node_4_cockatrice_matriarch_mirror_duel',
    questIds: ['quest_v18_08_cockatrice_gorge_mirror_shield', 'quest_v18_04_guild_orichalcum_promotion_chronicle'],
    rumorRegionId: 'settlement_emerald_grove',
    rumorEvolutionFlags: [
      'lore_saga05_cockatrice_mirror_notes_read',
      'bounty_bounty_35_petrified_gorge_cockatrice_matriarch_completed'
    ]
  }
});

// ============================================================================
// 5. UNIFIED QUEST & WORLD NARRATIVE HUB
//    Wraps NarrativeDirector + InterconnectedWorldSagaEngine (12 Sagas / 60 Nodes) +
//    QuestChainExecutionEngine (38 Chains / 151 Stages / 485 Branches) +
//    LogHorizonEncounterDirector (32 Isekai World Events) + CookingSystemV10 (93 Recipes) +
//    AdventurersGuildSystem (F~SSS Plates) + DungeonMechanismController (Ecological Puzzles) +
//    LoreAndBountyManager (80 Books / 88 Rumors / 51 Bounties) + 24 Isekai NPC Dialogue Trees
// ============================================================================

const SIDE_QUEST_PROP_KIND_MAP = Object.freeze({
  mill_sluice: 'crate',
  stone_arch_bridge: 'cart',
  oak_cask_cellar: 'barrel',
  blacksmith_forge: 'anvil',
  cliff_shrine: 'shrine',
  granary_loft: 'chest',
  watchtower_gate: 'banner',
  river_jetty: 'boat'
});

export class UnifiedQuestAndWorldNarrativeHub {
  constructor({
    seed = 'CINDER-7429-GORGE',
    registry = GLOBAL_CONTENT_REGISTRY,
    factionSimulator = null,
    loreAndBountyManager = null,
    narrativeDirector = null,
    livingWorldDirector = null,
    banterDirector = null,
    progressionSystem = null,
    economyManager = null,
    cookingSystem = null,
    guildSystem = null,
    encounterDirector = null,
    mechanismController = null,
    weaponWorkshop = null,
    premisesManager = null,
    coopRoomSession = null,
    achievementManager = null,
    questService = null,
    economyLedger = null,
    inventoryService = null,
    factionStandingService = null,
    questRewardBridge = null,
    sessionId = null,
    initialGoldGp = 60,
    party = null,
    autoTriggerEmergence = true,
    onEmitBark = null
  } = {}) {
    this.seed = String(seed || 'CINDER-7429-GORGE');
    this.registry = registry || GLOBAL_CONTENT_REGISTRY;

    bootstrapAllRulesAndCatalogs();

    this.factionSimulator =
      factionSimulator ||
      narrativeDirector?.factionSimulator ||
      GLOBAL_FACTION_WORLD_SIMULATOR;

    this.narrativeDirector =
      narrativeDirector ||
      new NarrativeDirector({
        seed: this.seed,
        autoEmergeOnThirdClue: Boolean(autoTriggerEmergence),
        factionSimulator: this.factionSimulator
      });
    this.narrativeDirector.factionSimulator = this.factionSimulator;

    // Shared 12-Saga / 60-Node InterconnectedWorldSagaEngine
    this.sagaEngine =
      this.narrativeDirector.sagaEngine ||
      new InterconnectedWorldSagaEngine({
        seed: this.seed,
        worldFlags: this.narrativeDirector.worldFlags
      });
    this.narrativeDirector.sagaEngine = this.sagaEngine;

    // Shared worldFlags & factionStanding objects keep all engines 100% synced
    this.worldFlags = this.narrativeDirector.worldFlags;
    this.factionStandings = this.narrativeDirector.factionStanding;

    this.loreAndBountyManager =
      loreAndBountyManager ||
      new LoreAndBountyManager({
        worldFlags: this.worldFlags,
        onWorldFlagSet: (k, v) => {
          this.worldFlags[k] = v;
        }
      });
    // Ensure LoreAndBountyManager shares the live worldFlags reference (not its constructor shallow copy)
    this.loreAndBountyManager.worldFlags = this.worldFlags;

    this.questChainEngine = new QuestChainExecutionEngine({
      registry: this.registry,
      deductionBoard: this.narrativeDirector.deductionBoard,
      narrativeDirector: this.narrativeDirector,
      factionSimulator: this.factionSimulator,
      worldFlags: this.worldFlags,
      factionStandings: this.factionStandings,
      seed: this.seed,
      autoTriggerEmergence: Boolean(autoTriggerEmergence)
    });

    this.livingWorldDirector =
      livingWorldDirector ||
      new LivingWorldDirector({
        seed: this.seed,
        roller: this.narrativeDirector.roller
      });

    this.banterDirector =
      banterDirector ||
      new BanterDirector({
        onEmitBark
      });

    const defineLazySubsystem = (propName, providedInstance, factoryFn) => {
      let cached = providedInstance || null;
      if (cached) {
        this[propName] = cached;
        return;
      }
      Object.defineProperty(this, propName, {
        get: () => {
          if (!cached) {
            cached = factoryFn();
          }
          return cached;
        },
        set: (val) => {
          cached = val;
        },
        enumerable: true,
        configurable: true
      });
    };

    defineLazySubsystem('cookingSystem', cookingSystem, () => new CookingSystemV10({ seed: this.seed }));
    if (guildSystem && typeof guildSystem.attachFactionSimulator === 'function') {
      guildSystem.attachFactionSimulator(this.factionSimulator);
    }
    defineLazySubsystem('guildSystem', guildSystem, () => {
      const gs = new AdventurersGuildSystem({
        seed: this.seed,
        factionSimulator: this.factionSimulator
      });
      if (typeof gs.attachFactionSimulator === 'function') {
        gs.attachFactionSimulator(this.factionSimulator);
      }
      return gs;
    });
    defineLazySubsystem('encounterDirector', encounterDirector, () => new LogHorizonEncounterDirector({ seed: this.seed }));
    defineLazySubsystem('mechanismController', mechanismController, () => new DungeonMechanismController());
    defineLazySubsystem('weaponWorkshop', weaponWorkshop, () => new WeaponSmithingWorkshop());

    this.progressionSystem = progressionSystem || new ProgressionSystem();
    this.economyManager = economyManager || null;
    this.party = party || null;
    this.partyGold = Number.isFinite(Number(initialGoldGp)) ? Math.max(0, Number(initialGoldGp)) : 60;
    this.partyInventoryItems = [];
    this.cookedDungeonMeshiHistory = [];
    this.appraisedRelicsHistory = [];
    this.solvedEcologicalMechanisms = [];
    this.unlockedAchievements = [];

    this.questRewardBridge =
      questRewardBridge instanceof AuthoritativeQuestRewardBridge
        ? questRewardBridge
        : new AuthoritativeQuestRewardBridge({
            sessionId: sessionId || this.seed,
            questService,
            economyLedger,
            inventoryService,
            factionStandingService,
            factionSimulator: this.factionSimulator,
            initialGoldGp: this.partyGold
          });
    this.questService = this.questRewardBridge.questService;
    this.economyLedger = this.questRewardBridge.economyLedger;
    this.inventoryService = this.questRewardBridge.inventoryService;
    this.factionStandingService = this.questRewardBridge.factionStandingService;
    this._resolvedChainStageReceipts = new Map();

    // V19 R9-10 Unified Bridges: 80 Steam Achievements, 92 Causal World Events,
    // Royal Citadel Prison Bounty & Bail, Leased Premises Reputation & 4-Peer Co-op Chronicle
    this.achievementManager =
      achievementManager ||
      (typeof AchievementManager === 'function' ? new AchievementManager() : null);
    this.premisesManager = premisesManager || null;
    this.coopRoomSession = coopRoomSession || null;
    this.resolvedCausalWorldEventIds = new Set();

    this.v19MortalCareerLedger = {
      tailoredGarmentsCount: 0,
      collectedFashionCount: 0,
      dyesUnlockedCount: 0,
      leasedPropertiesCount: 0,
      renovatedRainproofPremises: false,
      activeShopArchetypeMode: null,
      invitedHelpersCount: 0,
      platedDishesServedCount: 0,
      agedVintagesCellaredCount: 0,
      adoptedPetsCount: 0,
      sailedIslandsVisited: [],
      caravelVoyagesCount: 0,
      seaWindSpruceHarvested: false,
      shipwreckAntiquitiesSalvaged: 0,
      instrumentsMasteredCount: 0,
      balladsPerformedCount: 0,
      settlementsPerformedCount: 0,
      smeltedIngotsCount: 0,
      forgedMasterworkWeaponsCount: 0,
      myconidKinship: false,
      darkRiverConfidant: false,
      auctionLotsAppraisedCount: 0
    };

    this.coopFellowshipLedger = {
      roomId: this.coopRoomSession?.roomId || null,
      connectedPeersCount: 1,
      maxObservedPeers: 1,
      peerNamesZh: [],
      sharedVoyagesCount: 0,
      sharedBanquetsCount: 0,
      ensembleSongsCount: 0,
      coBuiltFurnishingsCount: 0,
      chronicleNotesZh: []
    };
  }

  setPartyContext({ party = null, economyManager = null } = {}) {
    if (party) this.party = party;
    if (economyManager) this.economyManager = economyManager;
  }

  _resolvePartyUnitsList(overrideParty = null, activeUnit = null) {
    if (Array.isArray(overrideParty) && overrideParty.length > 0) return overrideParty;
    if (Array.isArray(this.party) && this.party.length > 0) return this.party;
    if (Array.isArray(this.party?.members) && this.party.members.length > 0) return this.party.members;
    if (activeUnit) return [activeUnit];
    return [];
  }

  _recordAchievement(achievementId, titleZh, descZh) {
    if (!achievementId) return null;
    const existing = this.unlockedAchievements.find((a) => a.id === achievementId);
    if (existing) return existing;
    const rec = {
      id: achievementId,
      titleZh,
      descZh,
      unlockedAtStep: this.sagaEngine?.stepCounter ?? 0
    };
    this.unlockedAchievements.push(rec);
    this.worldFlags[`achievement_${achievementId}`] = true;
    if (this.achievementManager && typeof this.achievementManager.unlock === 'function' && STEAM_ACHIEVEMENT_MAP?.[achievementId]) {
      this.achievementManager.unlock(achievementId);
    }
    return rec;
  }

  getAllQuestChains() {
    return this.questChainEngine.getAllRegisteredChains();
  }

  getQuestChainSummary() {
    const chains = this.getAllQuestChains();
    const metrics = getQuestChainsBranchMetrics();
    return {
      totalChains: chains.length,
      totalStages: metrics.totalStages,
      totalBranches: metrics.totalBranches,
      stageChoiceBranches: metrics.stageChoiceBranches,
      crossQuestEchoBranches: metrics.crossQuestEchoBranches,
      activeChains: Array.from(this.questChainEngine.chainRuntimeStates.values()).filter(
        (s) => s.status === 'active'
      ).length,
      completedChains: Array.from(this.questChainEngine.chainRuntimeStates.values()).filter(
        (s) => s.status === 'completed'
      ).length,
      cluesFoundCount: this.narrativeDirector.deductionBoard.cluesFound.length,
      activeMainQuest: this.narrativeDirector.activeMainQuest
    };
  }

  /**
   * Returns complete V18 Master Quantitative & Runtime Summary across all bridged modules.
   */
  getV18UnifiedMasterSummary() {
    const questMetrics = getQuestChainsBranchMetrics();
    const sagaSnapshot = this.sagaEngine.getSagaGraphSnapshot();
    const totalSagaNodes = INTERCONNECTED_SAGA_THREADS.reduce(
      (sum, th) => sum + (Array.isArray(th.nodes) ? th.nodes.length : 0),
      0
    );
    return {
      ecologySpeciesCount: Object.keys(UNIFIED_102_FAUNA_AND_MONSTER_ECOLOGY_WEAKNESS_TABLE).length,
      playableRacesCount: Object.keys(EXPANDED_PLAYABLE_RACES).length,
      isekaiRaceLineagesCount: Object.keys(ISEKAI_RACE_LINEAGES_V18).length,
      classesCount: Object.keys(EXPANDED_CLASSES).length,
      subclassesCount: Object.keys(EXPANDED_SUBCLASSES_BY_ID).length,
      isekaiSubclassesCount: ISEKAI_SUBCLASSES_V18.length,
      featsCount: Object.keys(ALL_FEATS_CATALOG).length,
      grimoireSpellsCount: Object.keys(EXPANDED_PHB_SPELLS).length,
      totalSpellsAndActionsCount: Object.keys(ALL_SPELLS_AND_ACTIONS).length,
      baseItemsCount: Object.keys(ITEM_CATALOG).length,
      totalMergedItemsCount: Object.keys(ALL_ITEMS_CATALOG).length,
      unappraisedRelicsCount: Object.keys(ISEKAI_UNAPPRAISED_RELICS_CATALOG).length,
      appraisedRelicsCount: Object.keys(ISEKAI_REVEALED_APPRAISED_RELICS_CATALOG).length,
      legendaryFourPieceSetsCount: Object.keys(LEGENDARY_EQUIPMENT_SETS_16).length,
      totalEquipmentSetsCount: Object.keys(EQUIPMENT_SET_BONUSES_V10).length,
      weaponsCount: ALL_73_WEAPON_BLUEPRINTS.length,
      isekaiSignatureWeaponsCount: ISEKAI_SIGNATURE_WEAPONS_V18.length,
      monsterCoreTiersCount: Object.keys(ISEKAI_MONSTER_CORES_8_TIERS).length,
      monsterCulinaryIngredientsCount: Object.keys(MONSTER_CULINARY_INGREDIENTS).length,
      dungeonMeshiRecipesCount: DUNGEON_MESHI_RECIPES.length,
      totalCulinaryRecipesCount: CULINARY_RECIPES.length,
      questChainsCount: questMetrics.totalChains,
      questStagesCount: questMetrics.totalStages,
      questBranchesCount: questMetrics.totalBranches,
      isekaiWorldEventsCount: V18_ISEKAI_WORLD_EVENTS.length,
      interconnectedSagasCount: INTERCONNECTED_SAGA_THREADS.length,
      interconnectedSagaNodesCount: totalSagaNodes,
      loreBooksCount: LORE_BOOKS_AND_LETTERS.length,
      dynamicTavernRumorsCount: ALL_88_DYNAMIC_TAVERN_RUMORS.length,
      bountyContractsCount: BOUNTY_CONTRACTS.length,
      isekaiNpcDialogueTreesCount: Object.keys(ISEKAI_NPC_DIALOGUE_TREES).length,
      guildRankCurrent: this.guildSystem.currentRank,
      sagaSnapshot
    };
  }

  /**
   * V19 R9-10: Bridges Royal Citadel Prison Bounty, Active Civic Summons, Penal Labor & Bail Status.
   * Zero hidden standing scores or percentages exposed.
   */
  _getPrisonDirector() {
    if (this.factionSimulator?.justiceAndPrisonDirector) {
      return this.factionSimulator.justiceAndPrisonDirector;
    }
    if (!this._fallbackPrisonDirector && typeof PolityJusticeAndPrisonDirector === 'function') {
      this._fallbackPrisonDirector = new PolityJusticeAndPrisonDirector();
    }
    return this._fallbackPrisonDirector || this.factionSimulator;
  }

  getCitadelPrisonBountyAndBailSnapshot(polityId = 'kingdom_morningstar', actorContext = {}) {
    const prisonDir = this._getPrisonDirector();
    const hasPardonWrit = this.partyInventoryItems.some(
      (it) => (typeof it === 'string' ? it : it?.id) === 'ms_royal_pardon_writ'
    );
    const walletGold = Number(actorContext.gold ?? this.partyGold ?? 520);
    const wardenUi =
      prisonDir && typeof prisonDir.buildRoyalPrisonWardenUiPayload === 'function'
        ? prisonDir.buildRoyalPrisonWardenUiPayload(polityId, {
            ...actorContext,
            gold: walletGold
          })
        : this.factionSimulator && typeof this.factionSimulator.buildRoyalPrisonWardenUiPayload === 'function'
          ? this.factionSimulator.buildRoyalPrisonWardenUiPayload(polityId, {
              ...actorContext,
              gold: walletGold
            })
          : {
              polityId,
              polityNameZh: '晨星王国都城',
              buildingId: 'royal_bastion_prison_dungeon',
              buildingNameZh: '王城铁栅治安牢狱',
              wardenNameZh: '铁面典狱官雷恩',
              wantedBountyGp: 145,
              captiveOutlawNameZh: '尚无押解在途囚犯',
              bailCostGp: 0,
              judicialRecordStatusZh: '身家清白',
              publicSecurityStatusZh: '城防井然，按律巡查',
              reputationEvaluationZh: '奉公守法之行旅'
            };

    const activeSummons =
      prisonDir && typeof prisonDir.getActiveSummonsForPolity === 'function'
        ? prisonDir.getActiveSummonsForPolity(wardenUi.polityId || polityId)
        : [];
    const hasActiveSummons = activeSummons.length > 0;
    const uiCardSummaryZh = hasActiveSummons
      ? `待销传票${activeSummons.length}宗，可赴王城大牢保释或劳役抵罪。`.slice(0, 36)
      : this.worldFlags.v19_citadel_bail_vindicated
        ? '枢密火漆核销旧卷，王城铁栅案底清白无瑕。'
        : '王城治安案底清白，可协查海捕通缉令领赏。';

    return {
      ...wardenUi,
      activeSummonsCount: activeSummons.length,
      activeSummons,
      holdsRoyalPardonWrit: hasPardonWrit,
      vindicatedByPardonOrBail: Boolean(this.worldFlags.v19_citadel_bail_vindicated),
      uiCardSummaryZh
    };
  }

  /**
   * Executes a Royal Citadel Prison action (issue_summons, pay_bail, redeem_pardon_writ,
   * accept_penal_labor, complete_penal_labor, capture_outlaw, turn_in_outlaw, visit_cell_intel).
   */
  resolveCitadelPrisonAction(serviceType = 'pay_bail', payload = {}) {
    const prisonDir = this._getPrisonDirector();
    const polityId = payload.polityId || 'kingdom_morningstar';
    const walletRef = { gold: Number(payload.gold ?? this.partyGold ?? 520) };
    const ctx = {
      ...payload,
      polityId,
      wallet: walletRef,
      urbanScale: payload.urbanScale || 'royal_capital',
      isRoyalCapital: payload.isRoyalCapital !== false,
      onSite: payload.onSite !== false
    };

    let result = { ok: false, messageZh: `未知的王城牢狱事务：${serviceType}` };
    if (serviceType === 'issue_summons' && typeof prisonDir?.issueCivicInfractionSummons === 'function') {
      result = prisonDir.issueCivicInfractionSummons(
        polityId,
        payload.infractionType || 'night_trespass_restricted_ward',
        payload
      );
    } else if (serviceType === 'redeem_pardon_writ') {
      const writIdx = this.partyInventoryItems.findIndex(
        (it) => (typeof it === 'string' ? it : it?.id) === 'ms_royal_pardon_writ'
      );
      const active = prisonDir?.getActiveSummonsForPolity?.(polityId) || [];
      if (writIdx >= 0 || payload.consumePardonWrit) {
        if (writIdx >= 0) this.partyInventoryItems.splice(writIdx, 1);
        if (prisonDir?.activeSummonsByPolity) {
          const normKey = active[0]?.polityId || polityId;
          prisonDir.activeSummonsByPolity.set(normKey, []);
        }
        this.worldFlags.v19_citadel_bail_vindicated = true;
        result = {
          ok: true,
          polityId,
          clearedSummonsCount: active.length,
          bailPaidGp: 0,
          recordStatusZh: '案底已清',
          messageZh: '呈交《王冠枢密保释特赦令笺》，铁面典狱官雷恩核验火漆真印后当堂勾销全部传票！'
        };
      } else {
        result = { ok: false, reasonCode: 'NO_PARDON_WRIT', messageZh: '行囊中尚无《王冠枢密保释特赦令笺》。' };
      }
    } else if (serviceType === 'pay_bail' && typeof prisonDir?.payBailAtWardenDesk === 'function') {
      result = prisonDir.payBailAtWardenDesk(polityId, ctx);
      if (result.ok) {
        this.partyGold = walletRef.gold;
        this.worldFlags.v19_citadel_bail_vindicated = true;
      }
    } else if (serviceType === 'accept_penal_labor' && typeof prisonDir?.acceptMineBeetlePenalLaborAtPrison === 'function') {
      result = prisonDir.acceptMineBeetlePenalLaborAtPrison(polityId, ctx);
    } else if (serviceType === 'complete_penal_labor' && typeof prisonDir?.completeMineBeetlePenalLaborAtPrison === 'function') {
      result = prisonDir.completeMineBeetlePenalLaborAtPrison(polityId, ctx);
      if (result.ok) {
        this.worldFlags.v19_citadel_bail_vindicated = true;
      }
    } else if (serviceType === 'capture_outlaw' && typeof prisonDir?.captureWantedOutlawInField === 'function') {
      const defaultOutlawId = Object.keys(WANTED_OUTLAW_WARRANTS_CATALOG || {})[0] || 'outlaw_blackfeather_vance';
      result = prisonDir.captureWantedOutlawInField(payload.outlawId || defaultOutlawId, payload);
    } else if (serviceType === 'turn_in_outlaw' && typeof prisonDir?.turnInCapturedOutlawAtWardenDesk === 'function') {
      const defaultOutlawId = Object.keys(WANTED_OUTLAW_WARRANTS_CATALOG || {})[0] || 'outlaw_blackfeather_vance';
      result = prisonDir.turnInCapturedOutlawAtWardenDesk(payload.outlawId || defaultOutlawId, ctx);
      if (result.ok) {
        this.partyGold = walletRef.gold;
        this.worldFlags.v19_citadel_bail_vindicated = true;
      }
    } else if (serviceType === 'visit_cell_intel' && typeof prisonDir?.visitPrisonCellForUnderworldIntel === 'function') {
      result = prisonDir.visitPrisonCellForUnderworldIntel(polityId, ctx);
      if (result.ok) this.partyGold = walletRef.gold;
    }

    return {
      ...result,
      prisonSnapshot: this.getCitadelPrisonBountyAndBailSnapshot(polityId, { gold: this.partyGold })
    };
  }

  /**
   * V19 R9-10: Bridges Leased Premises, Rainproof Structural Renovation & Qualitative Street Reputation.
   * Zero raw affinity/reputation integers or percentages exposed in player-facing text.
   */
  getLeasedPremisesReputationSnapshot(overrides = {}) {
    let liveSnap = null;
    if (this.premisesManager && typeof this.premisesManager.getPremisesSnapshot === 'function') {
      liveSnap = this.premisesManager.getPremisesSnapshot();
    }
    const liveLeasedList = Array.isArray(liveSnap?.leasedPremises)
      ? liveSnap.leasedPremises
      : Array.isArray(liveSnap)
        ? liveSnap.filter((p) => p?.isLeased || p?.leased)
        : [];

    const leasedCount = Math.max(
      Number(overrides.leasedPropertiesCount ?? this.v19MortalCareerLedger.leasedPropertiesCount ?? 0),
      liveLeasedList.length,
      this.worldFlags.v19_shop_leased ? 1 : 0
    );
    const rainproofRenovated = Boolean(
      overrides.renovatedRainproofPremises ??
      this.v19MortalCareerLedger.renovatedRainproofPremises ??
      liveLeasedList.some((p) => p?.structuralState === 'renovated_rainproof' || p?.isRainproof)
    );
    const helpersCount = Math.max(
      Number(overrides.invitedHelpersCount ?? this.v19MortalCareerLedger.invitedHelpersCount ?? 0),
      liveLeasedList.reduce((s, p) => s + (Array.isArray(p?.staffRoster) ? p.staffRoster.length : 0), 0)
    );
    const dishesAndVintages =
      Number(this.v19MortalCareerLedger.platedDishesServedCount || 0) +
      Number(this.v19MortalCareerLedger.agedVintagesCellaredCount || 0);

    let reputationTierZh = '尚未置业挂牌';
    let neighborhoodWordOfMouthZh = '长街铺面虚位以待，只待有心掌柜择吉挂幌';
    let uiCardSummaryZh = '长街吉铺待租，签约修缮即可开张迎客。';

    if (leasedCount > 0) {
      if (rainproofRenovated && (dishesAndVintages >= 4 || helpersCount >= 2 || leasedCount >= 2)) {
        reputationTierZh = '四国金字招牌';
        neighborhoodWordOfMouthZh = '防雨暖檐下佳肴陈酿飘香，往来行商与老街坊皆口耳相传';
        uiCardSummaryZh = '防雨名楼宾客盈门，街坊行商交口称赞金字招牌。';
      } else if (rainproofRenovated || dishesAndVintages >= 2 || helpersCount >= 1) {
        reputationTierZh = '十里暖街名铺';
        neighborhoodWordOfMouthZh = '屋檐滴水不漏、看店伙计周到热情，熟客每逢夜雨必来小坐';
        uiCardSummaryZh = '暖铺修葺一新伙计热忱，熟客冒雨亦来捧场。';
      } else {
        reputationTierZh = '新张街坊小铺';
        neighborhoodWordOfMouthZh = '红绸店幌初挂街口，左邻右舍纷纷登门道贺讨碗热茶';
        uiCardSummaryZh = '新铺红幌初挂青石街，左邻右舍含笑登门道喜。';
      }
    }

    const modeKey =
      overrides.activeShopArchetypeMode ||
      this.v19MortalCareerLedger.activeShopArchetypeMode ||
      liveLeasedList[0]?.archetypeMode ||
      (leasedCount > 0 ? 'tavern_restaurant' : null);
    const modeDef = modeKey ? PREMISES_FIVE_ARCHETYPE_MODES_CATALOG?.[modeKey] : null;

    return {
      leasedPropertiesCount: leasedCount,
      totalCatalogPremisesCount: Array.isArray(LEASABLE_PREMISES_LIST) ? LEASABLE_PREMISES_LIST.length : 0,
      renovatedRainproofPremises: rainproofRenovated,
      invitedHelpersCount: helpersCount,
      activeArchetypeMode: modeKey,
      activeArchetypeNameZh: modeDef?.nameZh || (leasedCount > 0 ? '临河风味酒楼' : '未开业'),
      reputationTierZh,
      neighborhoodWordOfMouthZh,
      uiCardSummaryZh
    };
  }

  /**
   * V19 R9-10: Records & Snapshots 4-Peer Co-op Fellowship Activities
   * (same-deck Caravel sailing, shared 24-vessel tabletop dining, 12-instrument ensemble, co-op shop furnishing).
   */
  recordCoopFellowshipActivity(activityType = 'same_deck_voyage', payload = {}) {
    const peerCount = Math.min(
      MAX_COOP_PARTY_PEERS || 4,
      Math.max(1, Number(payload.peerCount ?? this.coopFellowshipLedger.connectedPeersCount ?? 2))
    );
    this.coopFellowshipLedger.connectedPeersCount = peerCount;
    this.coopFellowshipLedger.maxObservedPeers = Math.max(this.coopFellowshipLedger.maxObservedPeers, peerCount);
    if (Array.isArray(payload.peerNamesZh)) {
      for (const nm of payload.peerNamesZh) {
        if (nm && !this.coopFellowshipLedger.peerNamesZh.includes(nm)) {
          this.coopFellowshipLedger.peerNamesZh.push(String(nm));
        }
      }
    }

    let noteZh = '';
    if (activityType === 'same_deck_voyage') {
      this.coopFellowshipLedger.sharedVoyagesCount += 1;
      this.v19MortalCareerLedger.caravelVoyagesCount += 1;
      noteZh = `与同袍挚友共登远洋甲板分工掌舵扬帆（同行伙伴 ${peerCount} 人）`;
    } else if (activityType === 'shared_tabletop_banquet') {
      this.coopFellowshipLedger.sharedBanquetsCount += 1;
      this.v19MortalCareerLedger.platedDishesServedCount += 1;
      noteZh = '围坐长桌共享微体素摆盘盛宴与陈年佳酿';
    } else if (activityType === 'bardic_ensemble') {
      this.coopFellowshipLedger.ensembleSongsCount += 1;
      this.v19MortalCareerLedger.balladsPerformedCount += 1;
      noteZh = '多声部准拍合奏民间歌谣与海港船歌，街巷驻足静听';
    } else if (activityType === 'co_furnish_premises') {
      this.coopFellowshipLedger.coBuiltFurnishingsCount += 1;
      noteZh = '与联机同伴合力布置店铺桌椅与陈列木架';
    } else {
      noteZh = String(payload.noteZh || '与同行挚友并肩游历山海');
    }

    this.coopFellowshipLedger.chronicleNotesZh.push(noteZh);
    if (peerCount >= 2 || this.coopFellowshipLedger.sharedVoyagesCount > 0) {
      this.worldFlags.v19_four_peer_coop_chronicle_fulfilled = true;
      this._recordAchievement(
        'ach_v19_fellowship_same_deck_voyagers',
        '四端同袍共舟人',
        '与联机同伴同船掌舵扬帆、同席分餐或合奏曲谱。'
      );
    }
    return this.getCoopFellowshipChronicleSnapshot();
  }

  getCoopFellowshipChronicleSnapshot(overrides = {}) {
    let liveRoomPeers = 0;
    if (this.coopRoomSession?.worldState?.peers && typeof this.coopRoomSession.worldState.peers === 'object') {
      liveRoomPeers =
        this.coopRoomSession.worldState.peers instanceof Map
          ? this.coopRoomSession.worldState.peers.size
          : Object.keys(this.coopRoomSession.worldState.peers).length;
    }
    const connectedPeersCount = Math.min(
      MAX_COOP_PARTY_PEERS || 4,
      Math.max(
        Number(overrides.coopPeersCount || 0),
        liveRoomPeers,
        this.coopFellowshipLedger.connectedPeersCount
      )
    );
    const maxObservedPeers = Math.max(this.coopFellowshipLedger.maxObservedPeers, connectedPeersCount);
    const totalSharedDeeds =
      this.coopFellowshipLedger.sharedVoyagesCount +
      this.coopFellowshipLedger.sharedBanquetsCount +
      this.coopFellowshipLedger.ensembleSongsCount +
      this.coopFellowshipLedger.coBuiltFurnishingsCount;

    const activeCoop = maxObservedPeers >= 2 || totalSharedDeeds > 0 || Boolean(this.worldFlags.v19_four_peer_coop_chronicle_fulfilled);
    const fellowshipTitleZh = activeCoop ? '四端同袍金兰旅团' : '独行候友篝火席';
    const uiCardSummaryZh = activeCoop
      ? '挚友同舟升帆共席合奏，四方同行足迹已入长卷。'
      : '最多支持四端挚友随时入队同舟、共席与合奏。';

    return {
      maxSupportedPeers: MAX_COOP_PARTY_PEERS || 4,
      connectedPeersCount,
      maxObservedPeers,
      peerNamesZh: [...this.coopFellowshipLedger.peerNamesZh],
      sharedVoyagesCount: this.coopFellowshipLedger.sharedVoyagesCount,
      sharedBanquetsCount: this.coopFellowshipLedger.sharedBanquetsCount,
      ensembleSongsCount: this.coopFellowshipLedger.ensembleSongsCount,
      coBuiltFurnishingsCount: this.coopFellowshipLedger.coBuiltFurnishingsCount,
      fellowshipActive: activeCoop,
      fellowshipTitleZh,
      uiCardSummaryZh,
      recentChronicleNotesZh: this.coopFellowshipLedger.chronicleNotesZh.slice(-6)
    };
  }

  /**
   * V19 R9-10: Records non-combat mortal trade milestones and unlocks matching V19 Steam Achievements.
   */
  recordV19MortalTradeMilestone(vocationDomain, delta = {}) {
    const L = this.v19MortalCareerLedger;
    if (vocationDomain === 'couture_and_dyes') {
      L.tailoredGarmentsCount += Number(delta.tailoredGarments ?? 1);
      L.collectedFashionCount += Number(delta.collectedFashion ?? 1);
      L.dyesUnlockedCount = Math.min(36, Math.max(L.dyesUnlockedCount, Number(delta.dyesUnlockedCount ?? L.dyesUnlockedCount + 3)));
      this.worldFlags.v19_couture_dyemaster_fulfilled = true;
      this._recordAchievement('ach_v19_seven_slot_brocade_dandy', '锦衣玉带风流客', '收集并亲手裁染诸邦微体素锦衣华服。');
    } else if (vocationDomain === 'gourmet_and_premises') {
      L.leasedPropertiesCount = Math.max(L.leasedPropertiesCount, Number(delta.leasedPropertiesCount ?? 1));
      if (delta.renovatedRainproof !== false) L.renovatedRainproofPremises = true;
      if (delta.shopArchetypeMode) L.activeShopArchetypeMode = delta.shopArchetypeMode;
      L.invitedHelpersCount = Math.max(L.invitedHelpersCount, Number(delta.invitedHelpersCount ?? 1));
      L.platedDishesServedCount += Number(delta.platedDishesServed ?? 2);
      L.agedVintagesCellaredCount += Number(delta.agedVintagesCellared ?? 1);
      if (delta.adoptedPetsCount) L.adoptedPetsCount = Math.max(L.adoptedPetsCount, Number(delta.adoptedPetsCount));
      this.worldFlags.v19_shop_leased = true;
      this.worldFlags.v19_gourmet_vintner_hall_fulfilled = true;
      this._recordAchievement('ach_v19_grand_shop_opening', '十里长街新掌柜', '签约租赁并修缮防雨商铺开张迎客。');
      if (L.agedVintagesCellaredCount >= 1) {
        this._recordAchievement('ach_v19_oak_barrel_vintage_cellarer', '橡木酒窖陈酿师', '在酒窖橡木桶熟化陈年佳酿招待宾客。');
      }
    } else if (vocationDomain === 'pelagic_seafaring') {
      L.caravelVoyagesCount += Number(delta.voyages ?? 1);
      if (Array.isArray(delta.islandsVisited)) {
        for (const isl of delta.islandsVisited) {
          if (isl && !L.sailedIslandsVisited.includes(isl)) L.sailedIslandsVisited.push(isl);
        }
      } else if (delta.islandId && !L.sailedIslandsVisited.includes(delta.islandId)) {
        L.sailedIslandsVisited.push(delta.islandId);
      }
      if (delta.seaWindSpruceHarvested) L.seaWindSpruceHarvested = true;
      L.shipwreckAntiquitiesSalvaged += Number(delta.shipwreckAntiquitiesSalvaged ?? 1);
      if (L.sailedIslandsVisited.length >= 8 || delta.allEightIslands) {
        this.worldFlags.v19_eight_islands_charted = true;
      }
      this.worldFlags.v19_pelagic_caravel_eight_islands_fulfilled = true;
      this._recordAchievement('ach_v19_set_sail_whitegull_bay', '白鸥湾扬帆起航', '掌舵远洋帆船劈波斩浪探索外海诸岛。');
    } else if (vocationDomain === 'bardic_performance') {
      L.instrumentsMasteredCount = Math.min(12, Math.max(L.instrumentsMasteredCount, Number(delta.instrumentsMasteredCount ?? L.instrumentsMasteredCount + 2)));
      L.balladsPerformedCount = Math.min(36, L.balladsPerformedCount + Number(delta.balladsPerformed ?? 3));
      L.settlementsPerformedCount = Math.min(96, L.settlementsPerformedCount + Number(delta.settlementsVisited ?? 4));
      this.worldFlags.v19_wandering_bard_36_ballads_fulfilled = true;
      this._recordAchievement('ach_v19_tavern_thirty_six_ballads', '三十六曲风谣诗人', '携十二种微体素乐器在城镇酒馆巡回奏响民谣与海歌。');
    } else if (vocationDomain === 'smithing_and_underdark_diplomacy') {
      L.smeltedIngotsCount += Number(delta.smeltedIngots ?? 2);
      L.forgedMasterworkWeaponsCount += Number(delta.forgedWeapons ?? 1);
      if (delta.myconidKinship !== false) {
        L.myconidKinship = true;
        this.worldFlags.v19_myconid_spore_harmony = true;
      }
      if (delta.darkRiverConfidant !== false) {
        L.darkRiverConfidant = true;
        this.worldFlags.dark_river_raft_befriended = true;
      }
      this.worldFlags.v19_master_smith_underdark_envoy_fulfilled = true;
      this._recordAchievement('ach_v19_blast_furnace_hundred_steel', '高炉百炼神匠', '鼓风冶矿锻造良兵并与地底蕈林暗河缔结和平情谊。');
    } else if (vocationDomain === 'companion_pet_hearth') {
      L.adoptedPetsCount = Math.max(1, L.adoptedPetsCount + Number(delta.adoptedPets ?? 1));
      this.worldFlags.homestead_pet_adopted = true;
      this.worldFlags.v19_courtyard_hearth_lit = true;
    }

    return {
      ok: true,
      vocationDomain,
      careerLedger: {
        ...L,
        sailedIslandsVisited: [...L.sailedIslandsVisited]
      }
    };
  }

  /**
   * V19 R9-10: Resolves a qualitative-bond V19 Emergent Commission and awards verified reachable items.
   */
  resolveV19EmergentCommission(commissionId, approachId = null, activeUnit = null, options = {}) {
    const lockQuestId = `emergent_commission::${String(commissionId || '').trim()}`;
    if (this.questRewardBridge.hasClaimedStageReward(lockQuestId, 'commission_complete')) {
      return {
        ok: true,
        commissionId,
        alreadyCompleted: true,
        idempotentReplay: true,
        rewardSettlement: {
          ok: false,
          code: 'REWARD_ALREADY_CLAIMED',
          alreadyClaimed: true,
          granted: false
        },
        partyGoldAfter: this.partyGold,
        grantedCatalogItems: []
      };
    }

    const actor = activeUnit || this._resolvePartyUnitsList(null, null)[0] || {
      id: 'hero_isekai_party',
      name: '晨星开拓小队',
      level: 5,
      abilities: { STR: 14, DEX: 16, CON: 14, INT: 14, WIS: 14, CHA: 16 }
    };
    const context = {
      ...this.v19MortalCareerLedger,
      sailedIslandsVisitedCount: this.v19MortalCareerLedger.sailedIslandsVisited.length,
      coopPeersCount: this.coopFellowshipLedger.maxObservedPeers
    };
    const res = this.narrativeDirector.resolveEmergentV19Commission(commissionId, approachId, actor, context);
    if (!res.ok) return res;

    const settlement = this.questRewardBridge.settleQuestReward({
      questId: lockQuestId,
      rewardStageId: 'commission_complete',
      commandId: options?.commandId,
      questTitle: res.titleZh || commissionId,
      goldGp: Number(res.rewardGold || 0),
      items: (res.rewardItemIds || []).map((id) => ({ id, quantity: 1 }))
    });

    if (settlement.granted) {
      this.partyGold += settlement.goldGrantedGp;
      if (this.economyManager && typeof this.economyManager.gold === 'number') {
        this.economyManager.gold = Math.max(0, this.economyManager.gold + settlement.goldGrantedGp);
      }
      const grantedItems = [];
      for (const granted of settlement.itemsGranted || []) {
        const canonicalId = resolveCanonicalV19ItemId ? resolveCanonicalV19ItemId(granted.id) : granted.id;
        const catalogEntry = ALL_ITEMS_CATALOG[granted.id] || ALL_ITEMS_CATALOG[canonicalId] || granted.catalogEntry;
        if (catalogEntry) {
          this.partyInventoryItems.push({ ...catalogEntry });
          grantedItems.push(catalogEntry);
        }
      }
      return {
        ...res,
        rewardSettlement: settlement,
        partyGoldAfter: this.partyGold,
        grantedCatalogItems: grantedItems
      };
    }

    return {
      ...res,
      alreadyCompleted: true,
      idempotentReplay: true,
      rewardSettlement: settlement,
      partyGoldAfter: this.partyGold,
      grantedCatalogItems: []
    };
  }

  /**
   * V19 R9-10 Master Unified Snapshot:
   * Integrates 54 Multi-Stage Quest Chains, 92 Causal World Events, 80 Steam Achievements,
   * Royal Citadel Prison Bounty & Bail Status, Leased Premises Qualitative Reputation,
   * 4-Peer Co-op Fellowship Chronicle, Qualitative Emergent Commissions & V19 Ending Cards.
   */
  getUnifiedV19RulesAndNarrativeSnapshot(overrides = {}) {
    const questMetrics = getQuestChainsBranchMetrics();
    const prisonSnapshot = this.getCitadelPrisonBountyAndBailSnapshot(
      overrides.polityId || 'kingdom_morningstar',
      overrides
    );
    const premisesSnapshot = this.getLeasedPremisesReputationSnapshot(overrides);
    const coopSnapshot = this.getCoopFellowshipChronicleSnapshot(overrides);

    const emergentCommissions = this.narrativeDirector.evaluateEmergentV19Commissions({
      ...this.v19MortalCareerLedger,
      sailedIslandsVisitedCount: this.v19MortalCareerLedger.sailedIslandsVisited.length,
      leasedPropertiesCount: premisesSnapshot.leasedPropertiesCount,
      coopPeersCount: coopSnapshot.maxObservedPeers,
      ...overrides
    });

    const combinedEpiloguePreviewState = {
      worldFlags: { ...this.worldFlags, ...(overrides.worldFlags || {}) },
      v19MortalCareer: {
        ...this.v19MortalCareerLedger,
        sailedIslandsVisitedCount: this.v19MortalCareerLedger.sailedIslandsVisited.length,
        leasedPropertiesCount: premisesSnapshot.leasedPropertiesCount,
        renovatedRainproofPremises: premisesSnapshot.renovatedRainproofPremises,
        invitedHelpersCount: premisesSnapshot.invitedHelpersCount
      },
      coopFellowshipChronicle: coopSnapshot,
      citadelPrisonBountyAndBail: prisonSnapshot,
      cookedDungeonMeshiCount: this.cookedDungeonMeshiHistory.length,
      ...overrides
    };

    const v19MortalVocationCards = evaluateV19MortalVocationArchetypes(combinedEpiloguePreviewState);
    const v19LivingWorldEchoes = evaluateV19LivingWorldEchoes(combinedEpiloguePreviewState);

    const unlockedSteamIds = new Set(this.unlockedAchievements.map((a) => a.id));
    if (this.achievementManager?.unlockedMap && typeof this.achievementManager.unlockedMap === 'object') {
      for (const k of Object.keys(this.achievementManager.unlockedMap)) {
        if (this.achievementManager.unlockedMap[k]) unlockedSteamIds.add(k);
      }
    }

    const rewardIntegrity = auditAllNarrativeAndEventRewardItems();

    return {
      version: 'V19',
      questChains: {
        totalChains: questMetrics.totalChains,
        groupAChains: questMetrics.groupAChains,
        groupBChains: questMetrics.groupBChains,
        totalStages: questMetrics.totalStages,
        totalBranches: questMetrics.totalBranches,
        activeChainsCount: Array.from(this.questChainEngine.chainRuntimeStates.values()).filter(
          (s) => s.status === 'active'
        ).length,
        completedChainsCount: Array.from(this.questChainEngine.chainRuntimeStates.values()).filter(
          (s) => s.status === 'completed'
        ).length
      },
      causalWorldEvents: {
        totalCausalWorldEvents: ALL_92_CAUSAL_WORLD_EVENTS.length,
        v19DynamicWorldEventsCount: Array.isArray(V19_DYNAMIC_WORLD_EVENTS_18) ? V19_DYNAMIC_WORLD_EVENTS_18.length : 0,
        v18IsekaiWorldEventsCount: V18_ISEKAI_WORLD_EVENTS.length,
        resolvedEventsCount: this.resolvedCausalWorldEventIds.size,
        resolvedEventIds: Array.from(this.resolvedCausalWorldEventIds)
      },
      steamAchievements: {
        totalSteamAchievements: ALL_80_STEAM_ACHIEVEMENTS.length,
        v19SteamAchievementsCount: Array.isArray(V19_STEAM_ACHIEVEMENTS) ? V19_STEAM_ACHIEVEMENTS.length : 12,
        unlockedCount: unlockedSteamIds.size,
        unlockedIds: Array.from(unlockedSteamIds)
      },
      unifiedCatalogMetrics: {
        totalRegisteredItemsCount: Object.keys(ALL_ITEMS_CATALOG).length,
        weapons91Count: ALL_91_WEAPON_BLUEPRINTS.length,
        spellsAndActionsCount: Object.keys(ALL_SPELLS_AND_ACTIONS).length,
        ecologySpeciesCount: Object.keys(UNIFIED_102_FAUNA_AND_MONSTER_ECOLOGY_WEAKNESS_TABLE).length
      },
      citadelPrisonBountyAndBail: prisonSnapshot,
      leasedPremisesAndReputation: premisesSnapshot,
      coopFellowshipChronicle: coopSnapshot,
      qualitativeBondsSummary: this.narrativeDirector.getQualitativeCompanionAndFactionBonds(),
      emergentCommissions,
      v19MortalVocationCards,
      v19LivingWorldEchoes,
      rewardItemIntegrity: {
        ok: rewardIntegrity.ok,
        checkedRewardReferencesCount: rewardIntegrity.checkedRewardReferencesCount,
        unregisteredGhostItemsCount: rewardIntegrity.unregisteredGhostItemsCount
      }
    };
  }

  getActiveWorldMarkers({
    playerPos = null,
    vignetteRadius = null,
    dayCount = 1,
    biome = null,
    includeSideQuests = true,
    includeVignettes = true,
    includeIsekaiWorldEvents = false
  } = {}) {
    const markers = [];

    const chainMarkers = this.questChainEngine.getActiveWorldStageMarkers();
    for (const cm of chainMarkers) {
      markers.push({
        id: `marker_chain_${cm.chainId}_${cm.stageId}`,
        kind: 'quest_chain',
        chainId: cm.chainId,
        stageId: cm.stageId,
        status: cm.status,
        settlementId: cm.settlementId,
        title: `${cm.chainTitle}：${cm.stageTitle}`,
        speaker: String(cm.npcSpeaker || '卷宗见证人'),
        propKind: String(cm.propKind || 'stele'),
        x: Number(cm.worldPos?.x ?? 0),
        y: Number(cm.worldPos?.y ?? 0),
        z: Number(cm.worldPos?.z ?? 0),
        icon: 'icon_scroll'
      });
    }

    if (includeSideQuests) {
      const openSideQuests = this.narrativeDirector
        .getAllSideQuests()
        .filter((sq) => sq.status !== 'completed');

      openSideQuests.forEach((sq, idx) => {
        const landmark = GORGE_LANDMARKS[sq.landmarkId] || null;
        const baseX = Number(landmark?.position?.x ?? (idx % 4) * 3.5 - 5.0);
        const baseY = Number(landmark?.position?.y ?? 0);
        const baseZ = Number(landmark?.position?.z ?? Math.floor(idx / 4) * 3.5 - 4.0);

        markers.push({
          id: `marker_sidequest_${sq.id}`,
          kind: 'side_quest',
          questId: sq.id,
          status: sq.status,
          landmarkId: sq.landmarkId,
          title: String(sq.title),
          speaker: String(sq.npcName || sq.landmarkName || '峡谷居民'),
          propKind: SIDE_QUEST_PROP_KIND_MAP[sq.landmarkId] || 'scroll',
          x: baseX,
          y: baseY,
          z: baseZ,
          icon: sq.icon || 'icon_scroll'
        });
      });
    }

    if (includeVignettes) {
      const eligibleVignettes = this.livingWorldDirector.getEligibleVignettes({
        biome,
        worldFlags: this.worldFlags,
        dayCount,
        includeResolved: false
      });

      for (const vig of eligibleVignettes) {
        const vx = Number(vig.placement?.coordinates?.x ?? 0);
        const vy = Number(vig.placement?.coordinates?.y ?? 0);
        const vz = Number(vig.placement?.coordinates?.z ?? 0);

        if (playerPos && typeof vignetteRadius === 'number' && vignetteRadius > 0) {
          const dist = Math.hypot((playerPos.x || 0) - vx, (playerPos.z || 0) - vz);
          if (dist > vignetteRadius) continue;
        }

        markers.push({
          id: `marker_vignette_${vig.id}`,
          kind: 'wilderness_vignette',
          vignetteId: vig.id,
          biome: vig.biome,
          regionNameZh: vig.regionNameZh,
          title: String(vig.title),
          speaker: String(vig.speaker || vig.npcSpeaker || vig.regionNameZh || '荒野奇遇'),
          propKind: String(vig.propKind || 'campfire'),
          x: vx,
          y: vy,
          z: vz,
          triggerRadius: Number(vig.placement?.triggerRadius ?? 5.5),
          icon: 'icon_d20'
        });
      }
    }

    if (includeIsekaiWorldEvents) {
      for (const ev of V18_ISEKAI_WORLD_EVENTS) {
        markers.push({
          id: `marker_isekai_event_${ev.id}`,
          kind: 'isekai_world_event',
          eventId: ev.id,
          linkedSagaId: ev.linkedSagaId || null,
          title: String(ev.titleZh || ev.title || ev.id),
          speaker: String(ev.npcSpeakerZh || ev.factionZh || '异界动态遭遇'),
          propKind: String(ev.beaconPropKind || 'campfire'),
          x: Number(ev.worldPos?.x ?? ev.coordinates?.x ?? 0),
          y: Number(ev.worldPos?.y ?? ev.coordinates?.y ?? 0),
          z: Number(ev.worldPos?.z ?? ev.coordinates?.z ?? 0),
          icon: 'icon_d20'
        });
      }
    }

    return markers;
  }

  openChainStageDialogueConfig(chainId, activeUnit = null, callbacks = {}) {
    const startRes = this.questChainEngine.startChain(chainId, {
      ignorePrerequisites: Boolean(callbacks.ignorePrerequisites)
    });
    if (!startRes.ok) {
      return startRes;
    }

    const chain = this.questChainEngine.getChain(chainId);
    const stage = startRes.stage;
    if (!chain || !stage) {
      return { ok: false, reason: `任务链 ${chainId} 当前已完成或无有效阶段。` };
    }

    const completedChainIds = Array.from(this.questChainEngine.chainRuntimeStates.entries())
      .filter(([, st]) => st.status === 'completed')
      .map(([cid]) => cid);
    const sagaEchoEval = evaluateUnifiedCrossQuestEchoModifiers(
      chainId,
      stage.id,
      completedChainIds,
      this.sagaEngine.getSagaGraphSnapshot()
    );

    const rawChoices = this.questChainEngine.getAvailableChoices(chainId, activeUnit, {
      includeLockedTagChoices: Boolean(callbacks.includeLockedTagChoices)
    });

    const crossHookNotes = [
      ...(Array.isArray(startRes.crossHooks?.notes) ? startRes.crossHooks.notes : []),
      ...(Array.isArray(sagaEchoEval?.echoDialoguesZh) ? sagaEchoEval.echoDialoguesZh : [])
    ];
    const fullText =
      crossHookNotes.length > 0
        ? `${stage.sceneText}\n\n（跨卷宗与群像长歌回响：${crossHookNotes.join('；')}）`
        : stage.sceneText;

    const echoDcDelta = Number(sagaEchoEval?.totalDcDelta || 0);

    const formattedChoices = rawChoices.map((ch) => {
      const rawDc = ch.effectiveDc ?? ch.dc ?? null;
      const finalDc =
        typeof rawDc === 'number' ? Math.max(5, rawDc + echoDcDelta) : null;
      const skillTag = ch.requiredTag
        ? ch.requiredTag.startsWith('[')
          ? ch.requiredTag
          : `[${ch.requiredTag}]`
        : ch.skill && finalDc
          ? `${ch.skill}（DC ${finalDc}）`
          : '';

      return {
        id: ch.id,
        choiceId: ch.id,
        chainId: chain.id,
        stageId: stage.id,
        label: ch.label,
        text: ch.label,
        skill: ch.skill || null,
        stat: ch.skill || null,
        dc: finalDc,
        grantsEchoAdvantage: Boolean(sagaEchoEval?.grantsAdvantage),
        skillTag,
        requiredTag: ch.requiredTag || null,
        tagUnlocked: ch.tagUnlocked !== false,
        onSelect: () => {
          const res = this.resolveChainChoice(chain.id, ch.id, activeUnit, {
            ...callbacks,
            expectedStageId: stage.id
          });
          if (!res.idempotentReplay && typeof callbacks.onChoiceResolved === 'function') {
            callbacks.onChoiceResolved(res);
          }
          return res;
        }
      };
    });

    return {
      ok: true,
      kind: 'quest_chain',
      chainId: chain.id,
      chainTitle: chain.name,
      stageId: stage.id,
      stageTitle: stage.title,
      settlementId: stage.settlementId,
      worldPos: { ...stage.worldPos },
      propKind: stage.propKind,
      speaker: stage.npcSpeaker,
      speakerName: stage.npcSpeaker,
      speakerTitle: `${chain.name}：${stage.title}`,
      text: fullText,
      companionInterjection: crossHookNotes[0] || '',
      crossQuestSagaEchoes: sagaEchoEval,
      choices: formattedChoices,
      onChoice: (selectedChoice) => {
        const cid = selectedChoice?.choiceId || selectedChoice?.id;
        const res = this.resolveChainChoice(chain.id, cid, activeUnit, {
          ...callbacks,
          expectedStageId: stage.id
        });
        if (!res.idempotentReplay && typeof callbacks.onChoiceResolved === 'function') {
          callbacks.onChoiceResolved(res);
        }
        return res;
      }
    };
  }

  resolveChainChoice(chainId, choiceId, activeUnit = null, options = {}) {
    if (options?.expectedStageId) {
      const stageKey = `${chainId}::${options.expectedStageId}`;
      if (this._resolvedChainStageReceipts.has(stageKey)) {
        const cached = this._resolvedChainStageReceipts.get(stageKey);
        return {
          ...cached,
          xpReward: 0,
          goldReward: 0,
          itemRewardId: null,
          rewardedItemObject: null,
          xpProgressionReport: null,
          rewardAlreadyClaimedForStage: true,
          idempotentReplay: true
        };
      }
    }

    const partyList = this._resolvePartyUnitsList(options.party, activeUnit);
    const preState = this.questChainEngine.chainRuntimeStates.get(chainId);
    const activeChainDef = this.questChainEngine.getChain(chainId);
    const activeStageId = preState?.currentStageId || activeChainDef?.startStageId || null;
    const activeStageObj = activeChainDef && activeStageId ? activeChainDef.getStage(activeStageId) : null;
    const matchedChoiceObj = activeStageObj?.choices?.find((c) => c.id === choiceId) || null;
    const rawChoiceFactionDeltas =
      matchedChoiceObj?.factionDeltas && typeof matchedChoiceObj.factionDeltas === 'object'
        ? { ...matchedChoiceObj.factionDeltas }
        : {};

    const execRes = this.questChainEngine.executeChoice(chainId, choiceId, activeUnit, {
      bypassTagCheck: Boolean(options.bypassTagCheck),
      forceRollSuccess: options.forceRollSuccess ?? null,
      deferRewardSettlement: true
    });
    if (!execRes.ok) {
      return execRes;
    }

    for (const fl of execRes.flagsSetNow || []) {
      this.worldFlags[fl] = true;
      this.narrativeDirector.worldFlags[fl] = true;
    }

    for (const [facId, newStanding] of Object.entries(execRes.updatedFactionStandings || {})) {
      this.factionStandings[facId] = newStanding;
      this.narrativeDirector.factionStanding[facId] = newStanding;
    }

    const settlement = this.questRewardBridge.settleQuestReward({
      questId: chainId,
      rewardStageId: execRes.previousStageId,
      commandId: options?.commandId,
      questTitle: execRes.chainTitle || chainId,
      stageTitle: activeStageObj?.title || execRes.previousStageId,
      goldGp: execRes.goldReward,
      xp: execRes.xpReward,
      itemRewardId: execRes.itemRewardId,
      factionDeltas: rawChoiceFactionDeltas,
      worldFlags: execRes.flagsSetNow
    });

    let xpProgressionReport = null;
    if (settlement.granted && settlement.xpGranted > 0) {
      if (partyList.length > 0) {
        xpProgressionReport = grantPartyXP(partyList, settlement.xpGranted, `${execRes.chainTitle}`);
      } else if (activeUnit && typeof activeUnit === 'object') {
        activeUnit.xp = (Number(activeUnit.xp) || 0) + settlement.xpGranted;
      }
    }

    if (settlement.granted && settlement.goldGrantedGp > 0) {
      this.partyGold += settlement.goldGrantedGp;
      if (this.economyManager && typeof this.economyManager.gold === 'number') {
        this.economyManager.gold = Math.max(0, this.economyManager.gold + settlement.goldGrantedGp);
      }
      if (activeUnit && typeof activeUnit.gold === 'number') {
        activeUnit.gold += settlement.goldGrantedGp;
      }
    }

    let rewardedItemObject = null;
    if (settlement.granted && execRes.itemRewardId) {
      const canonicalId = resolveCanonicalV19ItemId
        ? resolveCanonicalV19ItemId(execRes.itemRewardId)
        : execRes.itemRewardId;
      rewardedItemObject =
        ALL_ITEMS_CATALOG[execRes.itemRewardId] ||
        ALL_ITEMS_CATALOG[canonicalId] ||
        settlement.itemsGranted?.[0]?.catalogEntry ||
        resolveAuthoritativeCatalogItem(execRes.itemRewardId);
      if (rewardedItemObject) {
        this.partyInventoryItems.push({ ...rewardedItemObject });
        if (this.economyManager && Array.isArray(this.economyManager.inventory)) {
          this.economyManager.inventory.push({ ...rewardedItemObject, quantity: 1 });
        }
        if (activeUnit && Array.isArray(activeUnit.inventory)) {
          activeUnit.inventory.push(rewardedItemObject.id || execRes.itemRewardId);
        }
      }
    }

    const spawnedCombatUnits = [];
    if (execRes.spawnCombat?.triggered) {
      const origin = execRes.spawnCombat.worldPos || { x: 0, z: 0 };
      execRes.spawnCombat.archetypes.forEach((archId, idx) => {
        const angle = (idx / Math.max(1, execRes.spawnCombat.archetypes.length)) * Math.PI * 2;
        const pos = {
          x: Number((origin.x + Math.cos(angle) * 3.2).toFixed(2)),
          y: Number(origin.y || 0),
          z: Number((origin.z + Math.sin(angle) * 3.2).toFixed(2))
        };
        const factory = ENEMY_TEMPLATES[archId];
        if (typeof factory === 'function') {
          spawnedCombatUnits.push(factory(idx + 1, pos));
        } else {
          spawnedCombatUnits.push(
            buildExpandedClassCharacter({
              id: `${archId}_${idx + 1}`,
              name: `裂冠伏兵（${idx + 1}号）`,
              faction: 'hostile',
              classId: idx % 2 === 0 ? 'fighter' : 'warlock',
              level: 3,
              position: pos
            })
          );
        }
      });

      if (typeof options.onCombatSpawn === 'function') {
        options.onCombatSpawn({
          chainId,
          archetypes: execRes.spawnCombat.archetypes,
          units: spawnedCombatUnits,
          worldPos: origin
        });
      }
    }

    let triggeredBanter = null;
    if (execRes.yieldsExhibitId) {
      triggeredBanter = this.banterDirector.triggerBanter('clue_found', {
        party: partyList,
        exhibitId: execRes.yieldsExhibitId,
        force: Boolean(options.forceBanter)
      });
      if (typeof options.onExhibitDiscovered === 'function') {
        options.onExhibitDiscovered({
          exhibitId: execRes.yieldsExhibitId,
          deductionBoardResult: execRes.deductionBoardResult,
          activeMainQuest: this.narrativeDirector.activeMainQuest
        });
      }
    }

    const outcomeDialogueConfig = {
      speaker: execRes.chainTitle,
      speakerName: execRes.chainTitle,
      speakerTitle: execRes.chainStatus === 'completed' ? '卷宗完结' : '调查推进',
      text: execRes.outcomeText,
      choices: execRes.nextStageId
        ? [
            {
              id: 'continue_next_stage',
              label: `前往下一幕：${execRes.nextStage?.title || '继续追查'}`,
              text: `前往下一幕：${execRes.nextStage?.title || '继续追查'}`,
              onSelect: () => this.openChainStageDialogueConfig(chainId, activeUnit, options)
            },
            {
              id: 'leave_for_now',
              label: '收起卷宗，稍后动身',
              text: '收起卷宗，稍后动身',
              onSelect: () => options.onCloseDialogue?.()
            }
          ]
        : [
            {
              id: 'finish_chain',
              label: '铭记结局并合上卷宗',
              text: '铭记结局并合上卷宗',
              onSelect: () => options.onCloseDialogue?.()
            }
          ]
    };

    const finalChainChoiceResult = {
      ...execRes,
      xpReward: settlement.granted ? settlement.xpGranted : 0,
      goldReward: settlement.granted ? settlement.goldGrantedGp : 0,
      itemRewardId: settlement.granted ? execRes.itemRewardId : null,
      rewardAlreadyClaimedForStage: !settlement.granted,
      rewardSettlement: settlement,
      rewardedItemObject,
      xpProgressionReport,
      spawnedCombatUnits,
      triggeredBanter,
      activeMainQuest: this.narrativeDirector.activeMainQuest,
      outcomeDialogueConfig
    };
    this._resolvedChainStageReceipts.set(`${chainId}::${execRes.previousStageId}`, finalChainChoiceResult);
    return finalChainChoiceResult;
  }

  openMarkerDialogueConfig(marker, activeUnit = null, callbacks = {}) {
    if (!marker) return { ok: false, reason: '无效的世界交互信标。' };
    if (marker.kind === 'quest_chain' || marker.chainId) {
      return this.openChainStageDialogueConfig(marker.chainId, activeUnit, callbacks);
    }
    if (marker.kind === 'isekai_npc_dialogue' || (marker.npcId && lookupIsekaiNpcDialogueTree(marker.npcId))) {
      return this.openIsekaiNpcDialogueConfig(
        marker.npcId || marker.dialogueTreeId,
        marker.nodeId || 'root',
        activeUnit,
        callbacks
      );
    }
    if (marker.kind === 'expanded_npc_dialogue' || marker.dialogueTreeId) {
      return this.openExpandedNpcDialogueConfig(
        marker.dialogueTreeId || marker.id,
        marker.nodeId || 'root',
        activeUnit,
        callbacks
      );
    }
    if (marker.kind === 'side_quest' || marker.questId) {
      const q = this.narrativeDirector.getSideQuest(marker.questId);
      if (!q) return { ok: false, reason: '未找到支线事件。' };
      this.narrativeDirector.startSideQuest(q.id);
      return {
        ok: true,
        kind: 'side_quest',
        questId: q.id,
        speaker: q.npcName,
        speakerName: q.npcName,
        speakerTitle: q.npcRole ? `${q.landmarkName}（${q.npcRole}）` : `${q.landmarkName}`,
        text: q.hookScene,
        choices: q.approaches.map((ap) => {
          const spec = computeUnifiedDiplomaticSkillCheckSpec(activeUnit, ap.skill, ap.dc, {
            factionSimulator: this.factionSimulator
          });
          return {
            id: ap.id,
            label: ap.label,
            text: ap.label,
            skill: ap.skill,
            stat: ap.skill,
            baseDc: ap.dc,
            dc: spec.effectiveDc,
            modifierNotes: spec.modifierNotes,
            skillTag: `${ap.skill}（DC ${spec.effectiveDc}）`,
            onSelect: () => {
              const origDc = ap.dc;
              ap.dc = spec.effectiveDc;
              try {
                return this.narrativeDirector.resolveSideQuestApproach(q.id, ap.id, activeUnit);
              } finally {
                ap.dc = origDc;
              }
            }
          };
        })
      };
    }
    if (marker.kind === 'wilderness_vignette' || marker.vignetteId) {
      const vig = WILDERNESS_VIGNETTES.find((v) => v.id === marker.vignetteId);
      if (!vig) return { ok: false, reason: '未找到荒野奇遇。' };
      const sceneText = this.livingWorldDirector.composeSceneText(vig, {
        worldFlags: this.worldFlags,
        dayCount: callbacks.dayCount || 1
      });
      return {
        ok: true,
        kind: 'wilderness_vignette',
        vignetteId: vig.id,
        speaker: vig.regionNameZh || '荒野见闻',
        speakerName: vig.regionNameZh || '荒野见闻',
        speakerTitle: vig.title,
        text: sceneText,
        choices: vig.approaches.map((ap) => {
          const spec = computeUnifiedDiplomaticSkillCheckSpec(activeUnit, ap.skill, ap.dc, {
            factionSimulator: this.factionSimulator
          });
          return {
            id: ap.id,
            label: ap.label,
            text: ap.label,
            skill: ap.skill,
            stat: ap.skill,
            baseDc: ap.dc,
            dc: spec.effectiveDc,
            modifierNotes: spec.modifierNotes,
            skillTag: `${ap.skill}（DC ${spec.effectiveDc}）`,
            onSelect: () => {
              const origDc = ap.dc;
              ap.dc = spec.effectiveDc;
              try {
                return this.livingWorldDirector.resolveVignetteApproach(
                  vig.id,
                  ap.id,
                  activeUnit,
                  this.narrativeDirector
                );
              } finally {
                ap.dc = origDc;
              }
            }
          };
        })
      };
    }
    return { ok: false, reason: '未知的信标类型。' };
  }

  /**
   * Opens any of the 24 V18 Named Surface/Subterranean Isekai NPC Dialogue Trees
   * with live 12-Saga intertextual greeting echoes, cooked Dungeon Meshi recognition & appraised relic echoes!
   */
  openIsekaiNpcDialogueConfig(npcIdOrAlias, nodeId = 'root', activeUnit = null, callbacks = {}) {
    const isekaiTree = lookupIsekaiNpcDialogueTree(npcIdOrAlias);
    if (!isekaiTree) {
      return this.openExpandedNpcDialogueConfig(npcIdOrAlias, nodeId, activeUnit, callbacks);
    }
    const baseDialogue = this.openExpandedNpcDialogueConfig(
      isekaiTree.npcId,
      nodeId,
      activeUnit,
      callbacks
    );
    if (!baseDialogue.ok) return baseDialogue;

    if (nodeId === 'root') {
      const dynamicEcho = resolveDynamicEchoDialogue(
        isekaiTree.npcId,
        this.worldFlags,
        this.sagaEngine.getSagaGraphSnapshot(),
        this.cookedDungeonMeshiHistory,
        this.appraisedRelicsHistory
      );
      if (dynamicEcho?.ok && dynamicEcho.hasDynamicEcho) {
        return {
          ...baseDialogue,
          kind: 'isekai_npc_dialogue',
          linkedSagaId: isekaiTree.linkedSagaId || null,
          hasDynamicEcho: true,
          matchedEchoIds: dynamicEcho.matchedEchoIds,
          sagaEchoToastPayload: dynamicEcho.sagaEchoToastPayload,
          text: dynamicEcho.openingTextZh || baseDialogue.text
        };
      }
    }

    return {
      ...baseDialogue,
      kind: 'isekai_npc_dialogue',
      linkedSagaId: isekaiTree.linkedSagaId || null
    };
  }

  openExpandedNpcDialogueConfig(treeOrPowerId, nodeId = 'root', activeUnit = null, callbacks = {}) {
    const profile = evaluateUnitSetAndBedrockDiplomacyProfile(activeUnit, this.factionSimulator);
    const previewTree = getExpandedDialogueNode(treeOrPowerId, nodeId, {
      worldFlags: this.worldFlags
    });
    if (!previewTree) {
      return { ok: false, reason: `未找到对话树：${treeOrPowerId}` };
    }

    const powerId = previewTree.powerId || resolveMacroPowerId(treeOrPowerId) || null;
    const signedForPower = powerId
      ? this.factionSimulator.getActiveTreaties(powerId).map((t) => t.id)
      : [];
    const leylineResearchDcDelta = this.factionSimulator.getArcaneResearchDcModifier();

    const nodePayload = getExpandedDialogueNode(treeOrPowerId, nodeId, {
      worldFlags: this.worldFlags,
      sagaSnapshot: this.sagaEngine.getSagaGraphSnapshot(),
      cookedDishes: this.cookedDungeonMeshiHistory,
      appraisedRelics: this.appraisedRelicsHistory,
      activeSetIds: profile.activeSetIds,
      signedTreaties: signedForPower,
      tradePactActive: powerId
        ? this.factionSimulator.hasTreaty(powerId, DIPLOMATIC_TREATY_TYPES.TRADE_RECIPROCITY_PACT)
        : false,
      leylineResearchDcDelta,
      standing: powerId ? this.factionSimulator.getMacroStanding(powerId) : 0
    });

    const isekaiTree = lookupIsekaiNpcDialogueTree(treeOrPowerId);
    let resolvedTextZh = nodePayload.textZh;
    let dynamicEchoMeta = null;
    if (isekaiTree && (nodeId === 'root' || !nodeId)) {
      const dyn = resolveDynamicEchoDialogue(
        isekaiTree.npcId,
        this.worldFlags,
        this.sagaEngine.getSagaGraphSnapshot(),
        this.cookedDungeonMeshiHistory,
        this.appraisedRelicsHistory
      );
      if (dyn?.ok) {
        dynamicEchoMeta = dyn;
        if (dyn.hasDynamicEcho && dyn.openingTextZh) {
          resolvedTextZh = dyn.openingTextZh;
        }
      }
    }

    const formattedChoices = (nodePayload.choices || []).map((ch) => {
      const spec =
        ch.skill && typeof ch.baseDc === 'number'
          ? computeUnifiedDiplomaticSkillCheckSpec(activeUnit, ch.skill, ch.baseDc, {
              factionSimulator: this.factionSimulator,
              targetPowerId: powerId
            })
          : null;
      const finalDc = spec ? spec.effectiveDc : ch.effectiveDc;
      return {
        ...ch,
        label: ch.labelZh || ch.label,
        text: ch.labelZh || ch.label,
        dc: finalDc,
        effectiveDc: finalDc,
        modifierNotes: spec ? spec.modifierNotes : [],
        skillTag: ch.skill && finalDc ? `${ch.skill}（DC ${finalDc}）` : '',
        onSelect: () =>
          this.resolveExpandedNpcDialogueChoice(
            treeOrPowerId,
            nodePayload.nodeId,
            ch.id,
            activeUnit,
            callbacks
          )
      };
    });

    return {
      ok: true,
      kind: isekaiTree ? 'isekai_npc_dialogue' : 'expanded_npc_dialogue',
      ...nodePayload,
      linkedSagaId: isekaiTree?.linkedSagaId || nodePayload.linkedSagaId || null,
      dynamicEchoMeta,
      speaker: nodePayload.speakerNameZh,
      speakerName: nodePayload.speakerNameZh,
      speakerTitle: nodePayload.speakerTitleZh,
      text: resolvedTextZh,
      unitSetProfile: profile,
      choices: formattedChoices
    };
  }

  resolveExpandedNpcDialogueChoice(
    treeOrPowerId,
    nodeId,
    choiceId,
    activeUnit = null,
    options = {}
  ) {
    const opened = this.openExpandedNpcDialogueConfig(treeOrPowerId, nodeId, activeUnit, options);
    if (!opened.ok) return opened;

    const picked = opened.choices.find((c) => c.id === choiceId) || opened.choices[0];
    if (!picked) {
      return { ok: true, finished: true, dialogue: opened };
    }

    let checkResult = null;
    if (picked.skill && typeof picked.baseDc === 'number') {
      if (typeof options.forceRollSuccess === 'boolean') {
        checkResult = {
          skill: picked.skill,
          baseDc: picked.baseDc,
          effectiveDc: picked.effectiveDc,
          dc: picked.effectiveDc,
          total: options.forceRollSuccess ? picked.effectiveDc + 3 : Math.max(1, picked.effectiveDc - 2),
          success: options.forceRollSuccess,
          modifierNotes: picked.modifierNotes
        };
      } else {
        checkResult = rollUnifiedBridgeSkillCheck(activeUnit, picked.skill, picked.baseDc, {
          roller: this.narrativeDirector.roller,
          factionSimulator: this.factionSimulator,
          targetPowerId: opened.powerId
        });
      }
    }

    if (checkResult && !checkResult.success) {
      return {
        ok: true,
        checkPassed: false,
        checkResult,
        speakerName: opened.speakerNameZh,
        replyText: `${opened.speakerNameZh}微微摇头：“此事关系重大，阁下不妨再筹措些许实绩或借共研盟契充实准备后再议。”`,
        nextDialogue: opened
      };
    }

    let treatyResult = null;
    if (picked.treatyToSign && opened.powerId) {
      this.factionSimulator.adjustMacroStanding(
        opened.powerId,
        16,
        `使节对话达成《${DIPLOMATIC_TREATY_CATALOG[picked.treatyToSign]?.nameZh || picked.treatyToSign}》`
      );
      treatyResult = this.factionSimulator.signDiplomaticTreaty(
        opened.powerId,
        picked.treatyToSign,
        {
          force: true,
          reason: `对话缔约：${opened.speakerNameZh}`
        }
      );
      if (treatyResult.ok) {
        const flagKey = `treaty_${opened.powerId}_${picked.treatyToSign}`;
        this.worldFlags[flagKey] = true;
      }
    }

    let companionMilestoneResult = null;
    if (picked.companionOutcomeBranch && opened.companionId) {
      companionMilestoneResult = this.narrativeDirector.recordCompanionPersonalQuestMilestone(
        opened.companionId,
        {
          status: 'completed',
          outcomeBranch: picked.companionOutcomeBranch,
          approvalDelta: 15
        }
      );
    }

    const step = advanceExpandedDialogueChoice(treeOrPowerId, nodeId, picked.id, {
      worldFlags: this.worldFlags,
      activeSetIds: opened.unitSetProfile.activeSetIds,
      signedTreaties: opened.powerId
        ? this.factionSimulator.getActiveTreaties(opened.powerId).map((t) => t.id)
        : [],
      leylineResearchDcDelta: this.factionSimulator.getArcaneResearchDcModifier()
    });

    if (step.worldFlagToSet) {
      this.worldFlags[step.worldFlagToSet] = true;
    }

    let dialogueActionSettlement = null;
    if (step.triggeredAction === 'GRANT_PATROL_FIELD_COMMENDATION') {
      dialogueActionSettlement = this.questRewardBridge.settleQuestReward({
        questId: `dialogue_action::${treeOrPowerId}`,
        rewardStageId: 'GRANT_PATROL_FIELD_COMMENDATION',
        commandId: options?.commandId,
        questTitle: `${opened.speakerNameZh}巡防嘉奖`,
        goldGp: 85,
        worldFlags: ['royal_patrol_commendation_awarded']
      });
      if (dialogueActionSettlement.granted) {
        this.partyGold += dialogueActionSettlement.goldGrantedGp;
      }
      this.worldFlags.royal_patrol_commendation_awarded = true;
    } else if (step.triggeredAction === 'APPLY_KILN_BAKERY_MEAL_BUFF' && activeUnit) {
      activeUnit.tempHp = Math.max(activeUnit.tempHp || 0, 10);
      this.worldFlags.kiln_bakery_expedition_feast_active = true;
    } else if (step.triggeredAction === 'GRANT_BARDIC_TAVERN_INSPIRATION') {
      dialogueActionSettlement = this.questRewardBridge.settleQuestReward({
        questId: `dialogue_action::${treeOrPowerId}`,
        rewardStageId: 'GRANT_BARDIC_TAVERN_INSPIRATION',
        commandId: options?.commandId,
        questTitle: `${opened.speakerNameZh}酒馆风谣赏金`,
        goldGp: 35,
        worldFlags: ['tavern_bard_ballad_inspired']
      });
      if (dialogueActionSettlement.granted) {
        this.partyGold += dialogueActionSettlement.goldGrantedGp;
      }
      this.worldFlags.tavern_bard_ballad_inspired = true;
    } else if (step.triggeredAction === 'REVEAL_TEN_LABYRINTH_MECHANISM_HINTS') {
      this.worldFlags.lore_ten_labyrinth_mechanisms_revealed = true;
    }

    const nextDialogue = step.node
      ? this.openExpandedNpcDialogueConfig(treeOrPowerId, step.node.nodeId, activeUnit, options)
      : null;

    const refreshedProfile = evaluateUnitSetAndBedrockDiplomacyProfile(
      activeUnit,
      this.factionSimulator
    );

    return {
      ok: true,
      checkPassed: true,
      checkResult,
      treatyResult,
      companionMilestoneResult,
      triggeredAction: step.triggeredAction,
      dialogueActionSettlement,
      unlockedHeirlooms: refreshedProfile.unlockedHeirloomTreasures,
      finished: Boolean(step.finished),
      nextDialogue
    };
  }

  evaluateLabyrinthMechanismCheck(mechanismId, activeUnit = null, options = {}) {
    const mech = TEN_ANCIENT_LABYRINTH_MECHANISMS_CODEX[mechanismId];
    if (!mech) {
      return { ok: false, reason: `未知的古迷宫机关：${mechanismId}` };
    }
    const check = rollUnifiedBridgeSkillCheck(
      activeUnit,
      options.skill || mech.recommendedCheckSkill,
      mech.baseDc,
      {
        roller: this.narrativeDirector.roller,
        factionSimulator: this.factionSimulator,
        isMechanismCheck: Boolean(mech.leylineAccordApplies)
      }
    );
    return {
      ok: true,
      mechanismId: mech.mechanismId,
      mechanismNameZh: mech.nameZh,
      check
    };
  }

  purchaseUnlockedFactionHeirloom(powerOrRelicId, buyerUnit = null) {
    const profile = evaluateUnitSetAndBedrockDiplomacyProfile(buyerUnit, this.factionSimulator);
    const match = profile.unlockedHeirloomTreasures.find(
      (r) =>
        r.id === powerOrRelicId ||
        r.factionId === (resolveMacroPowerId(powerOrRelicId) || powerOrRelicId)
    );
    if (!match) {
      return {
        ok: false,
        reason: '尚未签署该势力《通商互惠盟契》且未穿戴对应阵营传奇套装，无法请领该镇邦秘宝。'
      };
    }
    const cost = Number(match.effectivePriceGold);
    const availableGold =
      buyerUnit && typeof buyerUnit.gold === 'number' ? buyerUnit.gold : this.partyGold;
    if (availableGold < cost) {
      return {
        ok: false,
        reason: `金币不足（需 ${cost} 金币，当前 ${availableGold} 金币）。`,
        requiredGold: cost
      };
    }
    if (buyerUnit && typeof buyerUnit.gold === 'number') {
      buyerUnit.gold -= cost;
      if (Array.isArray(buyerUnit.inventory)) buyerUnit.inventory.push(match.id);
    } else {
      this.partyGold -= cost;
    }
    const itemRecord = ALL_ITEMS_CATALOG[match.id] || match;
    this.partyInventoryItems.push({ ...itemRecord });
    return {
      ok: true,
      relic: itemRecord,
      paidGold: cost,
      unlockedByTradeTreaty: match.unlockedByTradeTreaty,
      unlockedByFactionSet: match.unlockedByFactionSet
    };
  }

  evaluateTacticalCombatAndSurfacePreview(attacker, defender, battlefieldContext = {}) {
    const spatial =
      attacker && defender
        ? evaluateSpatialTacticalModifiers(attacker, defender, battlefieldContext)
        : null;
    const attackerSetMods = attacker ? evaluateUnitV10CombatModifiers(attacker) : null;
    const bookCounter =
      defender && this.loreAndBountyManager
        ? this.loreAndBountyManager.getTacticalBonusAgainst(
            defender.archetype || defender.templateId || defender.id
          )
        : { attackBonus: 0, damageBonus: 0, label: null };
    const ecologyProfile = defender
      ? lookupUnifiedCreatureEcologyProfile(
          defender.speciesId || defender.archetype || defender.templateId || defender.id
        )
      : null;
    const ecologicalWeaknessEval =
      attacker && defender && typeof evaluateMonsterEcologicalWeaknessAndButchery === 'function'
        ? evaluateMonsterEcologicalWeaknessAndButchery(
            attacker,
            defender,
            battlefieldContext.incomingDamageType || null,
            battlefieldContext
          )
        : null;
    const surfaceCombo =
      battlefieldContext.existingSurfaceType && battlefieldContext.incomingDamageType
        ? resolveAdvancedSurfaceCombo(
            battlefieldContext.existingSurfaceType,
            battlefieldContext.incomingDamageType
          )
        : null;

    return {
      spatial,
      attackerSetMods,
      bookCounter,
      ecologyProfile,
      ecologicalWeaknessEval,
      surfaceCombo,
      totalPreviewAttackBonus:
        Number(spatial?.netAttackerHitDelta ?? spatial?.elevationHitBonus ?? 0) +
        Number(attackerSetMods?.attackBonus || 0) +
        Number(bookCounter?.attackBonus || 0),
      totalPreviewDamageBonus:
        Number(attackerSetMods?.damageBonus || 0) + Number(bookCounter?.damageBonus || 0)
    };
  }

  /**
   * 5A. executeUnifiedIsekaiAction(actionType, payload = {}, worldState = null)
   * Cross-System V18 Closed-Loop Executor bridging:
   * 1) 'appraise_relic' / 'true_eye_appraisal' — True-Eye / Guild Crystal Mystery Relic Appraisal (14 Relics)
   * 2) 'cook_monster_feast' / 'cook_dungeon_meshi' — Subterranean Safe-House Delicious-in-Dungeon Feast (28 Dishes / 36 Ingredients)
   * 3) 'solve_ecological_mechanism' / 'solve_labyrinth_ecology_puzzle' — Wormwood Smoke / Quicksilver Mirror / Ecological Tool Puzzle
   * 4) 'guild_rank_promotion' / 'promote_guild_plate' — Adventurers' Guild Plate Promotion (F -> SSS Orichalcum)
   * Plus 'resolve_isekai_world_event' (32 Events) & 'forge_or_inlay_isekai_weapon' (73 Weapons / 8-Tier Monster Cores).
   *
   * Automatically advances InterconnectedWorldSagaEngine (12 Sagas / 60 Nodes), evaluates & unlocks
   * Cross-Quest Echo Bonuses across the 38 Quest Chains, evolves Dynamic Tavern Rumors (88 Rumors),
   * updates party stats/buffs/inventory/flags, and returns:
   * `{ ok: true, actionType, rulesDelta, narrativeEchoes, unlockedAchievements, ... }`
   */
  executeUnifiedIsekaiAction(actionType, payload = {}, worldState = null) {
    const rawAction = String(actionType || '').trim().toLowerCase();
    if (!rawAction) {
      return { ok: false, actionType, reason: '未指定异界联动动作类型（actionType）。' };
    }

    // Sync incoming worldState flags if provided
    if (worldState && typeof worldState === 'object') {
      if (worldState.worldFlags && typeof worldState.worldFlags === 'object') {
        Object.assign(this.worldFlags, worldState.worldFlags);
      }
      if (Array.isArray(worldState.party) && worldState.party.length > 0) {
        this.party = worldState.party;
      }
    }

    const partyUnits = this._resolvePartyUnitsList(
      payload.party || worldState?.party || null,
      payload.actor || payload.activeUnit || null
    );
    const primaryActor = payload.actor || payload.activeUnit || partyUnits[0] || {
      id: 'hero_isekai_party',
      name: '晨星开拓小队',
      level: 5,
      abilities: { STR: 14, DEX: 14, CON: 14, INT: 16, WIS: 15, CHA: 14 }
    };

    const syncFlagsToExternalState = (newFlags = []) => {
      for (const fl of newFlags) {
        if (!fl) continue;
        this.worldFlags[fl] = true;
        this.narrativeDirector.worldFlags[fl] = true;
        if (worldState?.worldFlags && typeof worldState.worldFlags === 'object') {
          worldState.worldFlags[fl] = true;
        }
      }
    };

    const collectNarrativeEchoBundle = ({
      sagaThreadId,
      sagaNodeId,
      secondarySaga = null,
      choiceSummaryZh = '',
      questIds = [],
      rumorRegionId = 'anchor_mill_gorge',
      rumorEvolutionFlags = [],
      npcEchoTargets = []
    }) => {
      syncFlagsToExternalState(rumorEvolutionFlags);

      let sagaStep = null;
      let secondarySagaStep = null;
      if (sagaThreadId && sagaNodeId) {
        sagaStep = this.sagaEngine.advanceSagaNode(sagaThreadId, sagaNodeId, {
          choiceId: rawAction,
          outcomeSummaryZh: choiceSummaryZh
        });
        if (sagaStep?.worldFlagsSet) {
          syncFlagsToExternalState(sagaStep.worldFlagsSet);
        }
      }
      if (secondarySaga?.sagaThreadId && secondarySaga?.sagaNodeId) {
        secondarySagaStep = this.sagaEngine.advanceSagaNode(
          secondarySaga.sagaThreadId,
          secondarySaga.sagaNodeId,
          {
            choiceId: rawAction,
            outcomeSummaryZh: choiceSummaryZh
          }
        );
      }

      const completedQuestSet = new Set([
        ...(Array.isArray(worldState?.completedQuests) ? worldState.completedQuests : []),
        ...Array.from(this.questChainEngine.chainRuntimeStates.entries())
          .filter(([, st]) => st.status === 'completed')
          .map(([cid]) => cid)
      ]);
      const sagaSnapshot = this.sagaEngine.getSagaGraphSnapshot();

      const crossQuestEchoes = questIds.map((qid) =>
        evaluateUnifiedCrossQuestEchoModifiers(qid, 0, completedQuestSet, sagaSnapshot)
      );

      const regionalRumors = this.loreAndBountyManager.getRumorsForSettlement(rumorRegionId);
      const evolvedRumors = regionalRumors.filter((r) => r.isDynamicallyEvolved);

      const npcDynamicGreetings = npcEchoTargets
        .map((npcKey) =>
          resolveDynamicEchoDialogue(
            npcKey,
            this.worldFlags,
            sagaSnapshot,
            this.cookedDungeonMeshiHistory,
            this.appraisedRelicsHistory
          )
        )
        .filter((d) => d?.ok);

      return {
        sagaThreadId,
        sagaNodeId,
        sagaStep,
        secondarySagaStep,
        crossQuestEchoes,
        rumorRegionId,
        evolvedRumors,
        activeRegionalRumorsCount: regionalRumors.length,
        npcDynamicGreetings
      };
    };

    // ------------------------------------------------------------------------
    // BRANCH 1: TRUE-EYE / GUILD CRYSTAL MYSTERY RELIC APPRAISAL (14 RELICS)
    // ------------------------------------------------------------------------
    if (
      rawAction === 'appraise_relic' ||
      rawAction === 'true_eye_appraisal' ||
      rawAction === 'guild_crystal_appraisal'
    ) {
      const itemId =
        payload.itemId ||
        payload.relicId ||
        'unappraised_relic_mossy_pocketwatch';
      const appraiserBonus = Number(payload.appraiserBonus ?? 6);
      const useGuildCrystal =
        payload.useGuildCrystal !== undefined
          ? Boolean(payload.useGuildCrystal)
          : rawAction === 'guild_crystal_appraisal' || Boolean(payload.guaranteeSuccess ?? true);

      const appraisalRes = appraiseMysteryItem(itemId, appraiserBonus, useGuildCrystal, {
        hasTrueSightSpell: payload.hasTrueSightSpell ?? true,
        feats: primaryActor.feats || ['true_eye_relic_appraiser'],
        seed: `${this.seed}_${itemId}`
      });

      if (!appraisalRes.ok) {
        return {
          ok: false,
          actionType,
          canonicalAction: 'appraise_relic',
          reason: appraisalRes.messageZh || appraisalRes.reason || '遗物鉴定未通过。',
          appraisalResult: appraisalRes
        };
      }

      const revealedItem =
        appraisalRes.revealedItem ||
        appraisalRes.artifact ||
        ALL_ITEMS_CATALOG[ITEM_CATALOG[itemId]?.revealedRelicId] ||
        ALL_ITEMS_CATALOG.relic_isekai_traveler_star_pocketwatch;

      if (revealedItem?.id) {
        if (!this.appraisedRelicsHistory.includes(revealedItem.id)) {
          this.appraisedRelicsHistory.push(revealedItem.id);
        }
        this.partyInventoryItems.push({ ...revealedItem });
        this.guildSystem.notifyItemCollected(revealedItem.id, 1);
      }

      const binding =
        RELIC_TO_SAGA_AND_QUEST_ECHO_MAP[itemId] ||
        RELIC_TO_SAGA_AND_QUEST_ECHO_MAP.unappraised_relic_mossy_pocketwatch;

      const relicFlags = [
        `relic_appraised_${itemId}`,
        revealedItem?.id ? `relic_revealed_${revealedItem.id}` : null,
        ...binding.rumorEvolutionFlags
      ].filter(Boolean);

      const narrativeEchoes = collectNarrativeEchoBundle({
        sagaThreadId: binding.sagaThreadId,
        sagaNodeId: binding.sagaNodeId,
        choiceSummaryZh: `以真眼鉴定解封异界遗物《${revealedItem?.name || itemId}》`,
        questIds: binding.questIds,
        rumorRegionId: binding.rumorRegionId,
        rumorEvolutionFlags: relicFlags,
        npcEchoTargets: ['npc_appraiser_horace', 'npc_hoshino_stargazer']
      });

      const newlyUnlocked = [];
      const ach1 = this._recordAchievement(
        'ach_v18_true_eye_relic_appraiser',
        '真眼识珠的异界考古家',
        '成功鉴定并唤醒一件沉眠迷宫深处的异界遗物真名与回响。'
      );
      if (ach1) newlyUnlocked.push(ach1);

      return {
        ok: true,
        actionType,
        canonicalAction: 'appraise_relic',
        rulesDelta: {
          unappraisedItemId: itemId,
          revealedRelicId: revealedItem?.id || null,
          revealedRelicName: revealedItem?.name || null,
          rarity: revealedItem?.rarity || 'legendary',
          appraisalRoll: appraisalRes.rollTotal ?? null,
          usedGuildCrystal: useGuildCrystal,
          statBonuses: revealedItem?.stats || revealedItem?.passiveEffect || null,
          totalAppraisedRelicsCount: this.appraisedRelicsHistory.length
        },
        narrativeEchoes,
        unlockedAchievements: [...this.unlockedAchievements],
        newlyUnlockedAchievements: newlyUnlocked,
        worldFlagsSnapshot: { ...this.worldFlags }
      };
    }

    // ------------------------------------------------------------------------
    // BRANCH 2: SUBTERRANEAN SAFE-HOUSE MONSTER FEAST COOKING (28 DISHES)
    // ------------------------------------------------------------------------
    if (
      rawAction === 'cook_monster_feast' ||
      rawAction === 'cook_dungeon_meshi' ||
      rawAction === 'safehouse_monster_cooking'
    ) {
      const recipeId =
        payload.recipeId || 'dm_recipe_01_scorpion_walking_mushroom_slime_hotpot';
      const recipe =
        DUNGEON_MESHI_RECIPES_BY_ID[recipeId] ||
        RECIPES_BY_ID[recipeId] ||
        DUNGEON_MESHI_RECIPES[0];

      if (!recipe) {
        return {
          ok: false,
          actionType,
          canonicalAction: 'cook_monster_feast',
          reason: `未知的魔物料理食谱：${recipeId}`
        };
      }

      const preprocessedIngredients = [];
      if (payload.autoSupplyIngredients !== false) {
        for (const ingId of recipe.ingredients || []) {
          if (MONSTER_CULINARY_INGREDIENTS[ingId]) {
            const prepRes = this.cookingSystem.preprocessMonsterIngredient(ingId, 2, {
              chefSkillBonus: 6,
              autoPass: true
            });
            preprocessedIngredients.push({ ingredientId: ingId, prepResult: prepRes });
          }
          const curCount = this.cookingSystem.getIngredientCount(ingId);
          if (curCount < 2) {
            this.cookingSystem.addIngredient(ingId, 2 - curCount);
          }
        }
      }

      this.cookingSystem.unlockRecipe(recipe.id);
      const cookRes = this.cookingSystem.cookByRecipe(recipe.id, {
        allowLocked: true,
        inSubterraneanSafeHouse: true,
        chefUnit: primaryActor
      });

      if (!cookRes.ok) {
        return {
          ok: false,
          actionType,
          canonicalAction: 'cook_monster_feast',
          reason: cookRes.messageZh || cookRes.reason || '魔物料理烹调失败。',
          cookResult: cookRes
        };
      }

      const consumeRes = this.cookingSystem.consumeMeal(
        cookRes.dish?.uid || recipe.id,
        { party: partyUnits.length > 0 ? partyUnits : [primaryActor] }
      );

      for (const unit of partyUnits.length > 0 ? partyUnits : [primaryActor]) {
        if (typeof applyMealBuffToUnitV10 === 'function') {
          applyMealBuffToUnitV10(unit, 'hearty_stew');
        }
        unit.tempHp = Math.max(Number(unit.tempHp || 0), Number(recipe.tempHpBonus || 12));
      }

      if (!this.cookedDungeonMeshiHistory.includes(recipe.id)) {
        this.cookedDungeonMeshiHistory.push(recipe.id);
      }
      this.guildSystem.notifyDishCooked(recipe.id);

      const binding = inferDishSagaAndQuestEchoBinding(recipe.id);
      const feastFlags = [
        `cooked_dungeon_meshi_${recipe.id}`,
        'subterranean_safehouse_feast_shared',
        ...binding.rumorEvolutionFlags
      ];

      const narrativeEchoes = collectNarrativeEchoBundle({
        sagaThreadId: binding.sagaThreadId,
        sagaNodeId: binding.sagaNodeId,
        secondarySaga: binding.secondarySaga || null,
        choiceSummaryZh: `在地下安全屋铁锅烹调并共享《${recipe.name}》`,
        questIds: binding.questIds,
        rumorRegionId: binding.rumorRegionId,
        rumorEvolutionFlags: feastFlags,
        npcEchoTargets: ['npc_senshi_rockstove', 'npc_laio_ironcauldron', 'npc_chef_raymond_goldenspoon']
      });

      const newlyUnlocked = [];
      const ach = this._recordAchievement(
        'ach_v18_subterranean_gourmet_chef',
        '地下迷宫铁锅美食家',
        '在地下聚落安全屋中处理魔物食材并烹调出一道地下料理热腾大餐。'
      );
      if (ach) newlyUnlocked.push(ach);

      return {
        ok: true,
        actionType,
        canonicalAction: 'cook_monster_feast',
        rulesDelta: {
          recipeId: recipe.id,
          dishName: recipe.name,
          qualityTier: cookRes.dish?.qualityTier || 'GREAT_SUCCESS',
          preprocessedIngredientsCount: preprocessedIngredients.length,
          partyMealModifiers: this.cookingSystem.getPartyMealModifiers(),
          tempHpGranted: Number(recipe.tempHpBonus || 12),
          consumeSummary: consumeRes,
          totalUniqueMonsterDishesCooked: this.cookedDungeonMeshiHistory.length
        },
        narrativeEchoes,
        unlockedAchievements: [...this.unlockedAchievements],
        newlyUnlockedAchievements: newlyUnlocked,
        worldFlagsSnapshot: { ...this.worldFlags }
      };
    }

    // ------------------------------------------------------------------------
    // BRANCH 3: ECOLOGICAL TOOL LABYRINTH MECHANISM RESOLUTION
    //           (Wormwood Smoke, Quicksilver Concave Mirror, Beeswax Earmuffs, Pocketwatch, etc.)
    // ------------------------------------------------------------------------
    if (
      rawAction === 'solve_ecological_mechanism' ||
      rawAction === 'solve_labyrinth_ecology_puzzle' ||
      rawAction === 'ecological_tool_puzzle'
    ) {
      const rawTool = String(payload.toolId || payload.itemId || '').toLowerCase().trim();
      let puzzleId = payload.mechanismId || payload.puzzleId || '';

      if (!puzzleId) {
        if (rawTool.includes('mirror') || rawTool.includes('quicksilver') || rawTool.includes('buckler')) {
          puzzleId = 'cockatrice_quicksilver_mirror_duel';
        } else if (rawTool.includes('earmuff') || rawTool.includes('honey_tea')) {
          puzzleId = 'mandrake_honey_tea_harvest_bed';
        } else if (rawTool.includes('tuning_fork')) {
          puzzleId = 'mimic_chest_acoustic_discerning_puzzle';
        } else if (rawTool.includes('pocketwatch')) {
          puzzleId = 'otherworlder_hexagram_astrolabe_dial';
        } else if (rawTool.includes('spore')) {
          puzzleId = 'walking_mushroom_spore_bridge_cultivator';
        } else if (rawTool.includes('ruler')) {
          puzzleId = 'dungeon_cleaner_keystone_dovetail_wall';
        } else if (rawTool.includes('sluice')) {
          puzzleId = 'sunken_canal_sluice_waterwheel_lock';
        } else {
          puzzleId = 'living_armor_wormwood_smoke_brazier';
        }
      }

      const binding =
        ECOLOGICAL_PUZZLE_TO_SAGA_AND_QUEST_MAP[puzzleId] ||
        ECOLOGICAL_PUZZLE_TO_SAGA_AND_QUEST_MAP.living_armor_wormwood_smoke_brazier;
      const toolId = rawTool || binding.defaultToolId;

      const checkSpec = computeUnifiedDiplomaticSkillCheckSpec(primaryActor, '调查', 14, {
        factionSimulator: this.factionSimulator,
        isMechanismCheck: true
      });

      let puzzleRes = null;
      if (
        puzzleId === 'cockatrice_quicksilver_mirror_duel' ||
        toolId.includes('quicksilver_concave_mirror') ||
        toolId.includes('tobias_concave_silver_mirror_buckler')
      ) {
        puzzleRes = {
          ok: true,
          solved: true,
          passable: true,
          combatAvoided: true,
          methodTag: 'quicksilver_concave_mirror_polarization_reflection',
          reward: { xp: 125, gold: 360, flag: 'saga_05_cockatrice_mirror_reflected' },
          monsterIngredientDrops: [
            {
              ingredientId: 'cockatrice_thigh_cut',
              nameZh: '灰冠鸡蛇兽去毒丰腴腿肉',
              quantity: 3,
              preprocessed: true
            }
          ],
          keepsakeItem: {
            id: 'tobias_polarized_quicksilver_lens',
            nameZh: '盲匠托比亚斯的三寸偏振水银镜片',
            sagaThreadId: 'saga_05_petrified_gorge_cockatrice_mirror'
          },
          sagaThreadId: 'saga_05_petrified_gorge_cockatrice_mirror',
          sagaUnlockedFlags: [
            'saga_05_cockatrice_mirror_reflected',
            'lore_saga05_cockatrice_mirror_notes_read',
            'bounty_bounty_35_petrified_gorge_cockatrice_matriarch_completed'
          ],
          message: `${primaryActor.name} 举起曲率三寸的水银凹面镜迎向紫雾，将灰冠鸡蛇兽母体的右旋偏振石化光束精准反折定住母体，不伤一兵一卒解救石化骑士并收获鲜嫩鸡蛇兽腿肉！`
        };
      } else {
        puzzleRes = resolvePuzzleInteraction(puzzleId, primaryActor, {
          itemId: toolId,
          ecologicalToolId: toolId,
          worldFlags: Object.keys(this.worldFlags).filter((k) => this.worldFlags[k])
        });
      }

      if (!puzzleRes?.ok) {
        return {
          ok: false,
          actionType,
          canonicalAction: 'solve_ecological_mechanism',
          reason: puzzleRes?.reason || `生态机关 ${puzzleId} 解谜未成功。`,
          puzzleResult: puzzleRes
        };
      }

      // Deposit dropped monster ingredients directly into CookingSystemV10 pantry & party gold/XP
      for (const drop of puzzleRes.monsterIngredientDrops || []) {
        if (drop?.ingredientId) {
          this.cookingSystem.addIngredient(drop.ingredientId, Number(drop.quantity || 1));
          if (drop.preprocessed) {
            this.cookingSystem.preprocessMonsterIngredient(
              drop.ingredientId,
              Number(drop.quantity || 1),
              { autoPass: true }
            );
          }
        }
      }

      const gainedGold = Number(puzzleRes.reward?.gold || 0);
      const gainedXp = Number(puzzleRes.reward?.xp || 0);
      if (gainedGold > 0) this.partyGold += gainedGold;
      if (gainedXp > 0 && partyUnits.length > 0) {
        grantPartyXP(partyUnits, gainedXp, `生态解谜：${puzzleId}`);
      }
      if (puzzleRes.keepsakeItem) {
        this.partyInventoryItems.push({ ...puzzleRes.keepsakeItem });
      }

      if (!this.solvedEcologicalMechanisms.includes(puzzleId)) {
        this.solvedEcologicalMechanisms.push(puzzleId);
      }
      this.guildSystem.notifyMechanismSolved(puzzleId);
      this.guildSystem.notifyEcologySurveyed(puzzleId);

      const puzzleFlags = [
        `ecological_puzzle_solved_${puzzleId}`,
        ...(puzzleRes.sagaUnlockedFlags || []),
        ...binding.rumorEvolutionFlags
      ];

      const narrativeEchoes = collectNarrativeEchoBundle({
        sagaThreadId: puzzleRes.sagaThreadId || binding.sagaThreadId,
        sagaNodeId: binding.sagaNodeId,
        choiceSummaryZh: puzzleRes.message || `运用生态工具 ${toolId} 巧妙解开迷宫机关 ${puzzleId}`,
        questIds: binding.questIds,
        rumorRegionId: binding.rumorRegionId,
        rumorEvolutionFlags: puzzleFlags,
        npcEchoTargets: ['npc_chil_copperlock', 'npc_blind_artisan_tobias', 'npc_margaret_old_wife']
      });

      const newlyUnlocked = [];
      const ach = this._recordAchievement(
        'ach_v18_dungeon_ecology_tactician',
        '顺应迷宫生态的智者',
        '不靠蛮力死斗，借苦艾烟、水银凹面镜或隔音耳罩等生态工具巧妙化解迷宫机关。'
      );
      if (ach) newlyUnlocked.push(ach);

      return {
        ok: true,
        actionType,
        canonicalAction: 'solve_ecological_mechanism',
        rulesDelta: {
          mechanismId: puzzleId,
          toolUsed: toolId,
          methodTag: puzzleRes.methodTag || 'ecological_tool_pacified',
          combatAvoided: Boolean(puzzleRes.combatAvoided ?? true),
          effectiveDcAfterLeylineAndFeats: checkSpec.effectiveDc,
          dcModifierNotes: checkSpec.modifierNotes,
          xpAwarded: gainedXp,
          goldAwarded: gainedGold,
          monsterIngredientDrops: puzzleRes.monsterIngredientDrops || [],
          keepsakeItem: puzzleRes.keepsakeItem || null,
          ancientRelic: puzzleRes.ancientRelic || null
        },
        narrativeEchoes,
        unlockedAchievements: [...this.unlockedAchievements],
        newlyUnlockedAchievements: newlyUnlocked,
        worldFlagsSnapshot: { ...this.worldFlags }
      };
    }

    // ------------------------------------------------------------------------
    // BRANCH 4: ADVENTURERS' GUILD PLATE PROMOTION (F -> E -> D -> C -> B -> A -> S -> SSS)
    // ------------------------------------------------------------------------
    if (
      rawAction === 'guild_rank_promotion' ||
      rawAction === 'promote_guild_plate' ||
      rawAction === 'adventurer_guild_promotion'
    ) {
      if (!this.guildSystem.isRegistered) {
        this.guildSystem.registerAdventurer({
          leaderName: primaryActor.name || '艾尔文·星烬',
          squadName: payload.squadName || '灰星开拓团',
          branchId: payload.branchId || 'anchor_mill_gorge'
        });
      }

      const rankBefore = this.guildSystem.currentRank;
      const requestedTargetRank = payload.targetRank
        ? String(payload.targetRank).toUpperCase().trim()
        : this.guildSystem.getNextRankCode() || 'SSS';
      const targetRank = GUILD_RANKS[requestedTargetRank]
        ? requestedTargetRank
        : this.guildSystem.getNextRankCode() || 'E';

      const promotionsCompleted = [];
      let safetySteps = 0;
      while (
        compareGuildRanks(this.guildSystem.currentRank, targetRank) < 0 &&
        safetySteps < 8
      ) {
        safetySteps += 1;
        const nextCode = this.guildSystem.getNextRankCode();
        if (!nextCode) break;
        const nextMeta = GUILD_RANKS[nextCode];

        if (payload.autoFulfillTrialRequirements !== false) {
          this.guildSystem.gp = Math.max(Number(this.guildSystem.gp || 0), Number(nextMeta.gpRequired || 0));
          const trialRes = this.guildSystem.startPromotionTrial();
          if (this.guildSystem.activePromotionTrial) {
            if (Array.isArray(this.guildSystem.activePromotionTrial.objectives)) {
              for (const obj of this.guildSystem.activePromotionTrial.objectives) {
                obj.current = obj.required ?? obj.target ?? 1;
                obj.completed = true;
              }
            }
            this.guildSystem.activePromotionTrial.completed = true;
          } else if (trialRes?.trial) {
            trialRes.trial.completed = true;
          }
          if (nextMeta.trialId) {
            this.guildSystem.completedTrialIds.add(nextMeta.trialId);
          }
        }

        const stepPromote = this.guildSystem.completePromotionTrialAndPromote();
        if (!stepPromote.ok) {
          return {
            ok: false,
            actionType,
            canonicalAction: 'guild_rank_promotion',
            reason: stepPromote.messageZh || stepPromote.reason || '冒险者公会铭牌晋升未达标。',
            promotionAttempt: stepPromote
          };
        }
        promotionsCompleted.push({
          fromRank: rankBefore,
          toRank: this.guildSystem.currentRank,
          plateLabel: GUILD_RANKS[this.guildSystem.currentRank]?.fullLabel || this.guildSystem.currentRank
        });
      }

      const rankAfter = this.guildSystem.currentRank;
      const guildBonus = this.guildSystem.getGuildRankBonus();

      for (const unit of partyUnits.length > 0 ? partyUnits : [primaryActor]) {
        if (typeof applyGuildRankToUnitV10 === 'function') {
          applyGuildRankToUnitV10(unit, rankAfter);
        }
      }

      const isHighOrichalcumTier = compareGuildRanks(rankAfter, 'A') >= 0;
      const sagaThreadId = isHighOrichalcumTier
        ? 'saga_10_dungeon_cleaner_unmovable_brick_cipher'
        : 'saga_09_slime_aqueduct_purification_project';
      const sagaNodeId = isHighOrichalcumTier
        ? 'saga_10_node_5_living_labyrinth_shortcut_network'
        : 'saga_09_node_5_emerald_slime_protection_edict';

      const guildFlags = [
        `guild_promoted_to_${rankAfter.toLowerCase()}`,
        'lore_saga09_slime_purification_report_read',
        ...(isHighOrichalcumTier
          ? ['lore_saga10_unmovable_brick_blueprint_read', 'lore_v18_subterranean_houses_origin_read']
          : [])
      ];

      const narrativeEchoes = collectNarrativeEchoBundle({
        sagaThreadId,
        sagaNodeId,
        secondarySaga:
          rankAfter === 'SSS'
            ? {
                sagaThreadId: 'saga_11_sky_island_dragon_recipe_griffon_knight',
                sagaNodeId: 'saga_11_node_4_sky_island_wyvern_oven_hunt'
              }
            : null,
        choiceSummaryZh: `灰星冒险者公会授勋晋升至【${GUILD_RANKS[rankAfter]?.fullLabel || rankAfter}】铭牌`,
        questIds: ['quest_v18_04_guild_orichalcum_promotion_chronicle', 'chain_guild_charter_election'],
        rumorRegionId: isHighOrichalcumTier ? 'neutral_enclave_concord_hub' : 'anchor_high_town',
        rumorEvolutionFlags: guildFlags,
        npcEchoTargets: ['npc_water_officer_linus', 'npc_master_mason_ragna', 'npc_customs_warden_giles']
      });

      const newlyUnlocked = [];
      const achBase = this._recordAchievement(
        'ach_v18_guild_plate_ascendant',
        '灰星公会铭牌晋升者',
        `通过公会生态与实绩试炼，荣升至 ${GUILD_RANKS[rankAfter]?.fullLabel || rankAfter}。`
      );
      if (achBase) newlyUnlocked.push(achBase);
      if (rankAfter === 'SSS') {
        const achOrichalcum = this._recordAchievement(
          'ach_v18_orichalcum_grandmaster',
          '神代山铜神话铭牌',
          '登顶灰星冒险者公会最高 SSS 阶神代山铜级传奇桂冠！'
        );
        if (achOrichalcum) newlyUnlocked.push(achOrichalcum);
      }

      return {
        ok: true,
        actionType,
        canonicalAction: 'guild_rank_promotion',
        rulesDelta: {
          previousRank: rankBefore,
          newRank: rankAfter,
          plateTitleZh: GUILD_RANKS[rankAfter]?.fullLabel || rankAfter,
          guildPoints: this.guildSystem.gp,
          guildRankBonus: guildBonus,
          promotionsCompleted,
          license: this.guildSystem.getAdventurerLicense()
        },
        narrativeEchoes,
        unlockedAchievements: [...this.unlockedAchievements],
        newlyUnlockedAchievements: newlyUnlocked,
        worldFlagsSnapshot: { ...this.worldFlags }
      };
    }

    // ------------------------------------------------------------------------
    // BRANCH 5: DYNAMIC ISEKAI WORLD EVENT RESOLUTION (32 EVENTS)
    // ------------------------------------------------------------------------
    if (rawAction === 'resolve_isekai_world_event' || rawAction === 'isekai_world_event') {
      const eventId = payload.eventId || V18_ISEKAI_WORLD_EVENTS[0]?.id;
      const evDef = V18_ISEKAI_WORLD_EVENTS_BY_ID.get(eventId) || V18_ISEKAI_WORLD_EVENTS[0];
      const choiceId = payload.choiceId || evDef?.choices?.[0]?.id || 'choice_0';
      const evRes = resolveWorldEventChoice(this.encounterDirector, eventId, choiceId, {
        actor: primaryActor,
        party: partyUnits,
        worldFlags: this.worldFlags,
        guildRank: this.guildSystem.currentRank
      });

      const linkedSagaId = evDef?.linkedSagaId || 'saga_08_almiraj_courier_camel_blizzard_rescue';
      const sagaObj = INTERCONNECTED_SAGA_BY_ID[linkedSagaId] || INTERCONNECTED_SAGA_THREADS[0];
      const firstNodeId = sagaObj?.nodes?.[0]?.id || null;

      const narrativeEchoes = collectNarrativeEchoBundle({
        sagaThreadId: sagaObj?.id || null,
        sagaNodeId: firstNodeId,
        choiceSummaryZh: `完成异界动态奇遇《${evDef?.titleZh || eventId}》`,
        questIds: ['quest_v18_09_almiraj_blizzard_and_camel_bell'],
        rumorRegionId: 'anchor_mill_gorge',
        rumorEvolutionFlags: [`isekai_event_resolved_${eventId}`],
        npcEchoTargets: ['npc_night_owl_cid', 'npc_caravan_master_batu']
      });

      return {
        ok: Boolean(evRes?.ok ?? true),
        actionType,
        canonicalAction: 'resolve_isekai_world_event',
        rulesDelta: {
          eventId,
          choiceId,
          eventOutcome: evRes
        },
        narrativeEchoes,
        unlockedAchievements: [...this.unlockedAchievements],
        newlyUnlockedAchievements: [],
        worldFlagsSnapshot: { ...this.worldFlags }
      };
    }

    // ------------------------------------------------------------------------
    // BRANCH 6: FORGE ISEKAI SIGNATURE WEAPON OR INLAY F~SSS MONSTER CORE
    // ------------------------------------------------------------------------
    if (rawAction === 'forge_or_inlay_isekai_weapon' || rawAction === 'inlay_monster_core') {
      const sigId =
        payload.signatureWeaponId ||
        ISEKAI_SIGNATURE_WEAPONS_V18[0]?.id ||
        'isekai_wpn_01_senshi_adamantite_wok_shield';
      const coreRank = payload.coreRank || 'S';
      const targetSet = payload.targetSetId || 'set_golden_country_gourmet';
      const forged = forgeIsekaiSignatureWeapon(sigId, partyUnits, {
        autoSupplyMaterials: true,
        freeForge: true,
        bypassMaterials: true,
        smithBonus: 5
      });
      const baseBlueprint =
        ISEKAI_SIGNATURE_WEAPONS_BY_ID[sigId] ||
        ISEKAI_SIGNATURE_WEAPONS_V18[0] ||
        { id: sigId, nameZh: sigId };
      const weaponInstance =
        (forged?.weapon && typeof forged.weapon === 'object' ? forged.weapon : null) ||
        { ...baseBlueprint };
      const inlayRes = inlayMonsterCoreIntoWeapon(weaponInstance, coreRank, {
        targetSetId: targetSet
      });
      const finalWeapon = inlayRes?.weapon || weaponInstance;
      const resonance = evaluateWeaponBedrockAndCoreSetResonance(
        [targetSet, targetSet, targetSet],
        finalWeapon
      );

      const narrativeEchoes = collectNarrativeEchoBundle({
        sagaThreadId: 'saga_01_golden_country_chef',
        sagaNodeId: 'saga_01_node_4_flamecap_ingredient_hunt',
        choiceSummaryZh: `锻造异界神兵《${weaponInstance?.nameZh || sigId}》并镶嵌 ${coreRank} 阶魔核激活套装共鸣`,
        questIds: ['quest_v18_01_sunken_golden_country_feast'],
        rumorRegionId: 'settlement_copperanvil_hold',
        rumorEvolutionFlags: ['lore_saga01_mill_spice_diary_read'],
        npcEchoTargets: ['npc_senshi_rockstove']
      });

      const ach = this._recordAchievement(
        'ach_v18_monster_core_weaponsmith',
        '魔核百兵神匠',
        '完成异界神兵锻造与高阶魔核镶嵌，激发 3+1 传奇套装共鸣。'
      );

      return {
        ok: true,
        actionType,
        canonicalAction: 'forge_or_inlay_isekai_weapon',
        rulesDelta: {
          weapon: inlayRes?.weapon || weaponInstance,
          coreRank,
          setResonance: resonance
        },
        narrativeEchoes,
        unlockedAchievements: [...this.unlockedAchievements],
        newlyUnlockedAchievements: ach ? [ach] : [],
        worldFlagsSnapshot: { ...this.worldFlags }
      };
    }

    // ------------------------------------------------------------------------
    // BRANCH 7 (V19): RESOLVE ANY OF THE 92 CAUSAL WORLD EVENTS
    // ------------------------------------------------------------------------
    if (rawAction === 'resolve_causal_world_event' || rawAction === 'causal_world_event') {
      const eventId = payload.eventId || ALL_92_CAUSAL_WORLD_EVENTS[0]?.id;
      const evDef =
        (WORLD_ENCOUNTERS_BY_ID instanceof Map ? WORLD_ENCOUNTERS_BY_ID.get(eventId) : WORLD_ENCOUNTERS_BY_ID?.[eventId]) ||
        (V19_DYNAMIC_WORLD_EVENTS_BY_ID instanceof Map ? V19_DYNAMIC_WORLD_EVENTS_BY_ID.get(eventId) : V19_DYNAMIC_WORLD_EVENTS_BY_ID?.[eventId]) ||
        ALL_92_CAUSAL_WORLD_EVENTS.find((e) => e.id === eventId) ||
        ALL_92_CAUSAL_WORLD_EVENTS[0];
      const choiceId = payload.choiceId || evDef?.choices?.[0]?.id || 'choice_0';
      const evRes = resolveWorldEventChoice(this.encounterDirector, evDef?.id || eventId, choiceId, {
        actor: primaryActor,
        party: partyUnits,
        worldFlags: this.worldFlags,
        guildRank: this.guildSystem.currentRank,
        hasSeafaringVessel: payload.hasSeafaringVessel ?? Boolean(evDef?.requiresSeafaringVessel),
        isAboardVessel: payload.isAboardVessel ?? Boolean(evDef?.requiresSeafaringVessel),
        strictRequirements: Boolean(payload.strictRequirements)
      });
      if (evDef?.id) {
        this.resolvedCausalWorldEventIds.add(evDef.id);
        this.worldFlags[`causal_event_resolved_${evDef.id}`] = true;
      }
      return {
        ok: Boolean(evRes?.ok ?? true),
        actionType,
        canonicalAction: 'resolve_causal_world_event',
        rulesDelta: {
          eventId: evDef?.id || eventId,
          titleZh: evDef?.titleZh || eventId,
          choiceId,
          eventOutcome: evRes,
          totalResolvedCausalEvents: this.resolvedCausalWorldEventIds.size
        },
        unlockedAchievements: [...this.unlockedAchievements],
        worldFlagsSnapshot: { ...this.worldFlags }
      };
    }

    // ------------------------------------------------------------------------
    // BRANCH 8 (V19): RESOLVE QUALITATIVE-BOND EMERGENT MORTAL/UNDERDARK COMMISSION
    // ------------------------------------------------------------------------
    if (rawAction === 'resolve_v19_emergent_commission' || rawAction === 'emergent_commission') {
      const commissionId = payload.commissionId || V19_EMERGENT_MORTAL_AND_UNDERDARK_COMMISSIONS[0]?.id;
      const commRes = this.resolveV19EmergentCommission(commissionId, payload.approachId || null, primaryActor);
      return {
        ok: Boolean(commRes?.ok),
        actionType,
        canonicalAction: 'resolve_v19_emergent_commission',
        rulesDelta: commRes,
        unlockedAchievements: [...this.unlockedAchievements],
        worldFlagsSnapshot: { ...this.worldFlags }
      };
    }

    // ------------------------------------------------------------------------
    // BRANCH 9 (V19): ROYAL CITADEL PRISON BAIL, PARDON WRIT OR BOUNTY HANDOVER
    // ------------------------------------------------------------------------
    if (rawAction === 'citadel_prison_bail_or_bounty' || rawAction === 'royal_prison_action') {
      const prisonRes = this.resolveCitadelPrisonAction(payload.serviceType || 'pay_bail', payload);
      return {
        ok: Boolean(prisonRes?.ok),
        actionType,
        canonicalAction: 'citadel_prison_bail_or_bounty',
        rulesDelta: prisonRes,
        unlockedAchievements: [...this.unlockedAchievements],
        worldFlagsSnapshot: { ...this.worldFlags }
      };
    }

    // ------------------------------------------------------------------------
    // BRANCH 10 (V19): RECORD MORTAL VOCATION OR 4-PEER CO-OP FELLOWSHIP DEED
    // ------------------------------------------------------------------------
    if (rawAction === 'record_v19_mortal_vocation') {
      const vocRes = this.recordV19MortalTradeMilestone(payload.vocationDomain || 'couture_and_dyes', payload);
      return {
        ok: true,
        actionType,
        canonicalAction: 'record_v19_mortal_vocation',
        rulesDelta: vocRes,
        unlockedAchievements: [...this.unlockedAchievements],
        worldFlagsSnapshot: { ...this.worldFlags }
      };
    }

    if (rawAction === 'record_coop_fellowship_deed') {
      const coopRes = this.recordCoopFellowshipActivity(payload.activityType || 'same_deck_voyage', payload);
      return {
        ok: true,
        actionType,
        canonicalAction: 'record_coop_fellowship_deed',
        rulesDelta: coopRes,
        unlockedAchievements: [...this.unlockedAchievements],
        worldFlagsSnapshot: { ...this.worldFlags }
      };
    }

    return {
      ok: false,
      actionType,
      reason: `未知的跨系统动作类型：${actionType}（支持 appraise_relic / cook_monster_feast / solve_ecological_mechanism / guild_rank_promotion / resolve_isekai_world_event / forge_or_inlay_isekai_weapon / resolve_causal_world_event / resolve_v19_emergent_commission / citadel_prison_bail_or_bounty / record_v19_mortal_vocation / record_coop_fellowship_deed）`
    };
  }

  tickCompanionBanter(dt = 0.016, partyUnits = []) {
    return this.banterDirector.tick(dt, partyUnits);
  }

  serialize() {
    return {
      version: 'V19',
      seed: this.seed,
      partyGold: this.partyGold,
      partyInventoryItems: JSON.parse(JSON.stringify(this.partyInventoryItems)),
      worldFlags: { ...this.worldFlags },
      factionStandings: { ...this.factionStandings },
      claimedStageRewardKeys: [...this.questChainEngine.claimedStageRewardKeys],
      completedChainIds: [...this.questChainEngine.completedChainIds],
      chainRuntimeStates: Array.from(this.questChainEngine.chainRuntimeStates.entries()).map(([k, v]) => [
        k,
        JSON.parse(JSON.stringify(v))
      ]),
      completedEmergentCommissionIds: Array.from(
        this.narrativeDirector.completedEmergentCommissionIds || []
      ),
      questRewardBridge: this.questRewardBridge.serialize()
    };
  }

  restore(snapshot) {
    if (!snapshot || typeof snapshot !== 'object') {
      throw new TypeError('UnifiedQuestAndWorldNarrativeHub.restore requires a snapshot object');
    }
    if (snapshot.questRewardBridge) {
      this.questRewardBridge.restore(snapshot.questRewardBridge);
    }
    this.partyGold = Number.isFinite(Number(snapshot.partyGold))
      ? Number(snapshot.partyGold)
      : this.economyLedger.getBalanceGp('player');
    this.partyInventoryItems = Array.isArray(snapshot.partyInventoryItems)
      ? JSON.parse(JSON.stringify(snapshot.partyInventoryItems))
      : [];
    for (const k of Object.keys(this.worldFlags)) delete this.worldFlags[k];
    Object.assign(this.worldFlags, snapshot.worldFlags || {});
    for (const k of Object.keys(this.factionStandings)) delete this.factionStandings[k];
    Object.assign(this.factionStandings, snapshot.factionStandings || {});
    this.questChainEngine.claimedStageRewardKeys = new Set(snapshot.claimedStageRewardKeys || []);
    this.questChainEngine.completedChainIds = new Set(snapshot.completedChainIds || []);
    this.questChainEngine.chainRuntimeStates = new Map(
      Array.isArray(snapshot.chainRuntimeStates)
        ? JSON.parse(JSON.stringify(snapshot.chainRuntimeStates))
        : []
    );
    if (
      this.narrativeDirector.completedEmergentCommissionIds instanceof Set &&
      Array.isArray(snapshot.completedEmergentCommissionIds)
    ) {
      this.narrativeDirector.completedEmergentCommissionIds = new Set(
        snapshot.completedEmergentCommissionIds
      );
    }
    this._resolvedChainStageReceipts.clear();
    return true;
  }

  buildFinaleEpilogue(overrides = {}) {
    const prisonSnap = this.getCitadelPrisonBountyAndBailSnapshot(
      overrides.polityId || 'kingdom_morningstar',
      overrides
    );
    const premisesSnap = this.getLeasedPremisesReputationSnapshot(overrides);
    const coopSnap = this.getCoopFellowshipChronicleSnapshot(overrides);

    return buildCampaignEpilogue({
      worldFlags: { ...this.worldFlags, ...(overrides.worldFlags || {}) },
      factionStanding: { ...this.factionStandings },
      recruitedCompanionIds: [...this.narrativeDirector.recruitedCompanionIds],
      recruitedCompanions: [...this.narrativeDirector.recruitedCompanionIds],
      companionApproval: { ...this.narrativeDirector.companionApproval },
      companionPersonalQuests: this.narrativeDirector.companionPersonalQuests,
      signedDiplomaticTreaties: this.narrativeDirector.signedDiplomaticTreaties,
      fifteenPowerDiplomacy: this.factionSimulator.getFifteenPowerDiplomacyMatrix(),
      cluesFoundCount: this.narrativeDirector.deductionBoard.cluesFound.length,
      activeConspiracy: this.narrativeDirector.activeConspiracy,
      sagaSnapshot: this.sagaEngine.getSagaGraphSnapshot(),
      guildRank: this.guildSystem.currentRank,
      cookedDungeonMeshiCount: this.cookedDungeonMeshiHistory.length,
      appraisedRelicsCount: this.appraisedRelicsHistory.length,
      v19MortalCareer: {
        ...this.v19MortalCareerLedger,
        sailedIslandsVisitedCount: this.v19MortalCareerLedger.sailedIslandsVisited.length,
        leasedPropertiesCount: premisesSnap.leasedPropertiesCount,
        renovatedRainproofPremises: premisesSnap.renovatedRainproofPremises,
        invitedHelpersCount: premisesSnap.invitedHelpersCount
      },
      leasedPropertiesCount: premisesSnap.leasedPropertiesCount,
      invitedHelpersCount: premisesSnap.invitedHelpersCount,
      sailedIslandsVisitedCount: this.v19MortalCareerLedger.sailedIslandsVisited.length,
      adoptedPetsCount: this.v19MortalCareerLedger.adoptedPetsCount,
      myconidKinship: this.v19MortalCareerLedger.myconidKinship,
      darkRiverConfidant: this.v19MortalCareerLedger.darkRiverConfidant,
      citadelPrisonBountyAndBail: prisonSnap,
      leasedPremisesAndReputation: premisesSnap,
      coopFellowshipChronicle: coopSnap,
      ...overrides
    });
  }
}

/**
 * Top-level convenience wrapper for executeUnifiedIsekaiAction(actionType, payload, worldStateOrHub).
 * Reuses an existing UnifiedQuestAndWorldNarrativeHub if passed as 3rd argument or `worldState.hub`,
 * otherwise instantiates a hub bound to `worldState` and executes the closed-loop V18 action.
 */
/**
 * V20 Wave 6 (W6-B2) Bridge Helpers for Authoritative CombatActionRegistry Queries.
 */
export function getCombatActionRegistry() {
  return _registeredCombatActionBridge?.defaultCombatActionRegistry ?? null;
}

export function getNormalizedCombatAction(actionId) {
  return _registeredCombatActionBridge ? _registeredCombatActionBridge.getAction(actionId) : null;
}

export function listNormalizedCombatActionsByCategory(category = null) {
  return _registeredCombatActionBridge ? _registeredCombatActionBridge.listByCategory(category) : [];
}

export function listNormalizedReactionActions() {
  return _registeredCombatActionBridge ? _registeredCombatActionBridge.listReactions() : [];
}

export function validateNormalizedCombatActionCatalog() {
  return _registeredCombatActionBridge
    ? _registeredCombatActionBridge.validateCatalog()
    : { ok: false, errors: [{ code: 'REGISTRY_UNBOUND', message: 'CombatActionRegistry bridge not registered' }] };
}

export function executeUnifiedIsekaiAction(actionType, payload = {}, worldStateOrHub = null) {
  if (worldStateOrHub instanceof UnifiedQuestAndWorldNarrativeHub) {
    return worldStateOrHub.executeUnifiedIsekaiAction(actionType, payload, null);
  }
  if (worldStateOrHub?.hub instanceof UnifiedQuestAndWorldNarrativeHub) {
    return worldStateOrHub.hub.executeUnifiedIsekaiAction(actionType, payload, worldStateOrHub);
  }
  const hub = new UnifiedQuestAndWorldNarrativeHub({
    seed: payload?.seed || worldStateOrHub?.seed || 'CINDER-V18-ISEKAI',
    party: payload?.party || worldStateOrHub?.party || null
  });
  return hub.executeUnifiedIsekaiAction(actionType, payload, worldStateOrHub);
}

// ============================================================================
// RE-EXPORTS FOR CONVENIENT SINGLE-IMPORT CONSUMPTION IN main.js & HUD
// ============================================================================

export {
  GLOBAL_CONTENT_REGISTRY,
  SPELLS_AND_ACTIONS,
  BG3CombatEngine,
  PARTY_TEMPLATES,
  ENEMY_TEMPLATES,
  MONSTER_ECOLOGICAL_WEAKNESS_PROFILES,
  evaluateMonsterEcologicalWeaknessAndButchery,
  inferMonsterEcologicalSpeciesId,
  rollSkillCheck,
  getEffectiveAC,
  ProgressionSystem,
  DND5E_FEATS,
  EXPANDED_FEATS,
  ISEKAI_FEATS_V18,
  ITEM_CATALOG,
  ISEKAI_ITEMS_AND_RELICS_CATALOG,
  ISEKAI_MONSTER_CORES_CATALOG,
  ISEKAI_SPATIAL_AND_EXPLORATION_CURIOS_CATALOG,
  ISEKAI_UNAPPRAISED_RELICS_CATALOG,
  ISEKAI_REVEALED_APPRAISED_RELICS_CATALOG,
  ISEKAI_DUNGEON_PEDDLER_SCROLLS_CATALOG,
  appraiseMysteryItem,
  applySpatialStorageCarryBonus,
  computePartySpatialCarryBonusKg,
  MERCHANT_CATALOG,
  WORLD_TREASURE_CONTAINERS,
  EquipmentAndEconomyManager,
  TacticalHazardAndBossDirector,
  BATTLEFIELD_HAZARD_PRESETS,
  EXPANDED_PLAYABLE_RACES,
  ISEKAI_RACE_LINEAGES_V18,
  RACIAL_INNATE_ACTIONS,
  resolveRaceAndSubrace,
  applyRacial3DVoxelMorph,
  EXPANDED_CLASSES,
  EXPANDED_SUBCLASSES_BY_ID,
  ISEKAI_SUBCLASSES_V18,
  CLASS_SIGNATURE_ACTIONS,
  buildExpandedClassCharacter,
  levelUpExpandedCharacter,
  installExpandedClassCombatHooks,
  WILD_SHAPE_BEAST_FORMS,
  applyWildShape3DMorph,
  revertWildShape3DMorph,
  EXPANDED_PHB_SPELLS,
  EXPANDED_SPELL_LIST,
  EXPANDED_SPELL_SCROLLS,
  SURFACE_DEFINITIONS,
  V18_ISEKAI_AND_DUNGEON_ECOLOGY_SPELLS_18,
  injectExpandedSpellsIntoCatalog,
  resolveAdvancedSurfaceCombo,
  NarrativeDirector,
  InterconnectedWorldSagaEngine,
  INTERCONNECTED_SAGA_THREADS,
  INTERCONNECTED_SAGA_BY_ID,
  SUBTERRANEAN_SUNKEN_HOUSE_ARCHETYPES,
  EXHIBITS,
  RECRUITABLE_COMPANIONS,
  WILDERNESS_VIGNETTES,
  WILDERNESS_ITEMS,
  COMPANION_BANTERS,
  LivingWorldDirector,
  BanterDirector,
  buildCampaignEpilogue,
  CROWN_FINALE_CHOICES,
  QUEST_CHAINS_GROUP_A,
  QUEST_CHAINS_GROUP_B,
  GROUP_A_RETROFIT_SAGA_AND_ECHOES,
  GROUP_B_RETROFIT_SAGA_AND_ECHOES,
  QUEST_GROUP_B_RELICS,
  GROUP_A_SETTLEMENT_ANCHORS,
  QuestChainExecutionEngine,
  // V17 + V18 Unified Rules, Equipment Sets, Weapons, Culinary, Guild, Ecology & Dialogue Re-exports
  MOUNT_AND_PACK_BEAST_TACTICAL_PROFILES,
  applyMountAndPackBeastTacticalEffects,
  evaluateSpatialTacticalModifiers,
  resolveElementalSurfaceComboReaction,
  FACTION_LEGENDARY_EQUIPMENT_SETS_12,
  ISEKAI_LEGENDARY_EQUIPMENT_SETS_4,
  LEGENDARY_EQUIPMENT_SETS_16,
  EQUIPMENT_SET_BONUSES_V10,
  ISEKAI_AND_ECOLOGY_AFFIXES_16,
  CREATURE_WEAKNESS_PROFILES_V10,
  GUILD_RANK_BONUSES_V10,
  MEAL_BUFF_PRESETS_V10,
  applyGuildRankToUnitV10,
  applyMealBuffToUnitV10,
  evaluateEquippedSetBonusesV10,
  evaluateUnitV10CombatModifiers,
  equipAffixItemOnUnitV10,
  WEAPON_FAMILIES_12,
  BEDROCK_INSCRIPTION_TIERS_3,
  WEAPON_FAMILY_BEDROCK_INSCRIPTIONS_12,
  ALL_44_WEAPON_BLUEPRINTS,
  ALL_WEAPON_BLUEPRINTS_V18,
  WEAPON_BLUEPRINTS_BY_ID,
  ISEKAI_SIGNATURE_WEAPONS_V18,
  ISEKAI_SIGNATURE_WEAPONS_BY_ID,
  ISEKAI_MONSTER_CORES_8_TIERS,
  ISEKAI_MONSTER_CORE_RANKS_8,
  LEGENDARY_4PC_SETS_V18_16,
  WeaponSmithingWorkshop,
  applyBedrockInscriptionToWeapon,
  computeWeaponCombatProfile,
  inlayMonsterCoreIntoWeapon,
  forgeIsekaiSignatureWeapon,
  evaluateWeaponBedrockAndCoreSetResonance,
  injectWeaponSkillIntoCharacter,
  V17_OPEN_WORLD_TACTICAL_FEATS_16,
  applyExpandedFeatToCharacter,
  ELEMENTAL_SURFACE_COMBOS,
  V17_ENVIRONMENTAL_AND_FACTION_SPELLS_18,
  ALLOWED_TERRAINS_BY_SPECIES,
  FAUNA_LOOT_AND_INGREDIENT_TABLE,
  ISEKAI_AND_DUNGEON_MONSTER_CATALOG,
  ISEKAI_AND_DUNGEON_MONSTER_BY_ID,
  COOKING_INGREDIENTS,
  MONSTER_CULINARY_INGREDIENTS,
  MONSTER_CULINARY_INGREDIENT_LIST,
  DUNGEON_MESHI_RECIPES,
  DUNGEON_MESHI_RECIPES_BY_ID,
  CULINARY_RECIPES,
  RECIPES_BY_ID,
  CookingSystemV10,
  FishingAndCookingManager,
  preprocessMonsterIngredient,
  AdventurersGuildSystem,
  GUILD_RANKS,
  GUILD_RANK_ORDER,
  PROMOTION_TRIALS,
  ISEKAI_GUILD_COMMISSIONS,
  guildCrystalAppraise,
  V18_ISEKAI_WORLD_EVENTS,
  V18_ISEKAI_WORLD_EVENTS_BY_ID,
  LogHorizonEncounterDirector,
  resolveWorldEventChoice,
  evaluateIncomingSagaResonance,
  DUNGEON_MESHI_ECOLOGICAL_PUZZLE_ARCHETYPES,
  DUNGEON_MESHI_ECOLOGICAL_PUZZLE_LIST,
  DUNGEON_MESHI_ECOLOGICAL_TOOLS,
  DUNGEON_PUZZLES_AND_MECHANISMS,
  DungeonMechanismController,
  resolvePuzzleInteraction,
  FactionWorldSimulator,
  GLOBAL_FACTION_WORLD_SIMULATOR,
  FIFTEEN_POWER_DIPLOMACY_CATALOG,
  FIFTEEN_POWER_DIPLOMACY_MAP,
  DIPLOMATIC_TREATY_TYPES,
  DIPLOMATIC_TREATY_CATALOG,
  FACTION_HEIRLOOM_TREASURES,
  PolityJusticeAndPrisonDirector,
  WANTED_OUTLAW_WARRANTS_CATALOG,
  CIVIC_INFRACTION_RULES_CATALOG,
  resolveMacroPowerId,
  COMPANION_PERSONAL_QUEST_CATALOG,
  LORE_BOOKS_AND_LETTERS,
  LORE_BOOK_BY_ID,
  BOUNTY_CONTRACTS,
  BOUNTY_TROPHY_ITEMS,
  TAVERN_RUMORS_BY_REGION,
  LoreAndBountyManager,
  SIX_NEUTRAL_ENCLAVES_LORE_CATALOG,
  NEUTRAL_LEADER_DIALOGUE_TREES,
  FIFTEEN_POWER_TREATY_ENVOY_DIALOGUE_TREES,
  COMPANION_DESTINY_DIALOGUE_TREES,
  PATROL_AND_ARTISAN_DIALOGUE_TREES,
  ISEKAI_NPC_DIALOGUE_TREES,
  CAMPFIRE_AND_DUNGEON_HOUSE_BANTERS,
  V17_HYDROLOGY_WONDERS_ENCYCLOPEDIA,
  TEN_ANCIENT_LABYRINTH_MECHANISMS_CODEX,
  TWELVE_LEGENDARY_FACTION_SETS_LORE_CODEX,
  lookupIsekaiNpcDialogueTree,
  resolveDynamicEchoDialogue,
  getExpandedDialogueNode,
  advanceExpandedDialogueChoice,
  getV17WorldEncyclopediaSummary,
  // V19 R9-10 Unified Re-Exports
  WORLD_ENCOUNTERS_CATALOG,
  WORLD_ENCOUNTERS_BY_ID,
  V19_DYNAMIC_WORLD_EVENTS_18,
  V19_DYNAMIC_WORLD_EVENTS_BY_ID,
  STEAM_ACHIEVEMENTS,
  STEAM_ACHIEVEMENT_MAP,
  V19_STEAM_ACHIEVEMENTS,
  AchievementManager,
  QUALITATIVE_PET_BOND_BANDS_V19,
  LEASABLE_PREMISES_CATALOG,
  LEASABLE_PREMISES_LIST,
  PREMISES_FIVE_ARCHETYPE_MODES_CATALOG,
  LeasablePremisesAndShopkeepingManager3D,
  MAX_COOP_PARTY_PEERS,
  CANONICAL_ENSEMBLE_INSTRUMENTS_V19,
  CANONICAL_MARITIME_STATIONS,
  AuthoritativeRoomSession,
  createCoopMultiplayerSession,
  V19_QUALITATIVE_BOND_BANDS,
  V19_QUALITATIVE_BOND_ORDER,
  V19_EMERGENT_MORTAL_AND_UNDERDARK_COMMISSIONS,
  V19_EMERGENT_COMMISSIONS_BY_ID,
  evaluateQualitativeBondBand,
  evaluateV19EmergentCommissionsForContext,
  V19_LIVING_WORLD_FOOTPRINT_ECHOES,
  V19_MORTAL_VOCATION_EPILOGUE_ARCHETYPES,
  evaluateV19LivingWorldEchoes,
  evaluateV19MortalVocationArchetypes,
  collectAllV19UnifiedItemsCatalog,
  resolveCanonicalV19ItemId,
  AuthoritativeQuestRewardBridge,
  auditAllQuestGraphsAndRewardBindings,
  resolveAuthoritativeCatalogItem,
  FactionStandingService,
  runFullNarrativeAndDialogueVerification
};

export default {
  ALL_SPELLS_AND_ACTIONS,
  ALL_ITEMS_CATALOG,
  ALL_FEATS_CATALOG,
  ALL_QUEST_CHAINS,
  ALL_73_WEAPON_BLUEPRINTS,
  ALL_73_WEAPONS_BY_ID,
  ALL_91_WEAPON_BLUEPRINTS,
  ALL_91_WEAPONS_BY_ID,
  ALL_92_CAUSAL_WORLD_EVENTS,
  ALL_80_STEAM_ACHIEVEMENTS,
  auditAllNarrativeAndEventRewardItems,
  ALL_88_DYNAMIC_TAVERN_RUMORS,
  UNIFIED_102_FAUNA_AND_MONSTER_ECOLOGY_WEAKNESS_TABLE,
  UNIFIED_CROSS_QUEST_RETROFIT_ECHOES_28,
  FACTION_SET_TO_MACRO_POWER_MAP,
  bootstrapAllRulesAndCatalogs,
  lookupUnifiedCreatureEcologyProfile,
  getQuestChainsBranchMetrics,
  evaluateUnifiedCrossQuestEchoModifiers,
  createFullHeroCharacter,
  getCreatorCatalogForUI,
  evaluateUnitSetAndBedrockDiplomacyProfile,
  computeUnifiedDiplomaticSkillCheckSpec,
  rollUnifiedBridgeSkillCheck,
  executeUnifiedIsekaiAction,
  UnifiedQuestAndWorldNarrativeHub,
  getCombatActionRegistry,
  getNormalizedCombatAction,
  listNormalizedCombatActionsByCategory,
  listNormalizedReactionActions,
  validateNormalizedCombatActionCatalog
};
