/**
 * @file src/domain/hunting/index.js
 * Public barrel export for the W8-B7-06 Apex Monster Ecology, Part-Break Carving,
 * and Anti-Inflation Monster-Part Forging domain slice.
 */

export {
  ACTIVE_PATROL_CYCLE,
  ApexMonsterEcologyService,
  BIOME_CLUE_ASSET_MAP,
  BIOME_DEFAULT_CARVED_PART_ID,
  C8_RARE_PART_CATALOG,
  C8_SUBSPECIES_BEAST_CATALOG,
  C8_SUBSPECIES_PACK_ID,
  C11_ARSENAL_PACK_ID,
  C11_BEAST_PACK_ID,
  C11_CARVED_PART_CATALOG,
  C11_FIELD_TRACK_CATALOG,
  C11_MID_TIER_BEAST_CATALOG,
  C11_MONSTER_SLUG_TO_BEAST_ID,
  CANONICAL_BREAKABLE_PART_SLOTS,
  CANONICAL_HUNTING_BIOMES,
  CANONICAL_MIGRATION_STAGES,
  CANONICAL_TRACKING_CLUE_KINDS,
  ECOLOGY_REGION_OP_KINDS,
  LIMPING_RETREAT_HP_RATIO_THRESHOLD,
  MIGRATION_STAGE_LABELS_ZH,
  PART_SLOT_LABELS_ZH,
  TRACKING_CLUE_LABELS_ZH,
  buildSubspeciesWorldAvailabilityCatalog,
  computeWorldSubspeciesAvailability,
  createApexMonsterEcologyService,
} from './ApexMonsterEcologyService.js';

export {
  ALL_FORGED_GEAR_REWARD_DEFINITIONS,
  ALL_MONSTER_FORGING_RECIPES,
  BIOME_TO_ECOLOGICAL_SET_ID,
  C8_ENDGAME_FORGING_RECIPES,
  C11_FORGING_RECIPES,
  ECOLOGICAL_HUNTING_SETS,
  MonsterPartForgingService,
  buildForgedGearRewardDefinition,
  clampHuntingStatsToAntiInflationCaps,
  createMonsterPartForgingService,
  evaluateEquippedHuntingLoadout,
} from './MonsterPartForgingService.js';
