/**
 * @file src/rules/expansions/index.js
 * Public barrel for playable races/morphs, classes/subclasses/feats, expanded grimoire spells,
 * and the authoritative ExpansionItemGateRegistry.
 */

export * from './ExpansionItemGateRegistry.js';
export {
  EXPANDED_PLAYABLE_RACES,
  ISEKAI_RACE_LINEAGES_V18,
  PlayableRaceDefinition,
  RACIAL_INNATE_ACTIONS,
  RACIAL_VOXEL_SIZE,
  applyRacial3DVoxelMorph,
  registerAllRaces,
  resolveRaceAndSubrace,
} from './PlayableRacesAndMorphs.js';
export {
  CLASS_SIGNATURE_ACTIONS,
  EXPANDED_CLASSES,
  EXPANDED_CLASS_LIST,
  EXPANDED_FEATS,
  EXPANDED_LEVEL_5_UNLOCKS,
  EXPANDED_SUBCLASSES_BY_ID,
  ISEKAI_FEATS_V18,
  ISEKAI_SUBCLASSES_V18,
  MERGED_SPELLS_AND_ACTIONS,
  THIRD_CASTER_SLOTS,
  V17_OPEN_WORLD_TACTICAL_FEATS_16,
  WILD_SHAPE_BEAST_FORMS,
  applyExpandedFeatToCharacter,
  applyWildShape3DMorph,
  buildExpandedClassCharacter,
  buildExpandedClassResources,
  buildExpandedSpellSlots,
  executeExpandedClassAction,
  installExpandedClassCombatHooks,
  levelUpExpandedCharacter,
  revertWildShape3DMorph,
} from './ClassesSubclassesAndFeats.js';
export {
  ALL_EXPANDED_GRIMOIRE_SPELLS,
  ALL_EXPANDED_SPELL_LIST,
  ELEMENTAL_SURFACE_COMBOS,
  EXPANDED_PHB_SPELLS,
  EXPANDED_SPELL_LIST,
  EXPANDED_SPELL_SCROLLS,
  FRIENDLY_PROTECTED_CRITTER_IDS_10,
  GRIMOIRE_ICON_KEYS,
  SURFACE_DEFINITIONS,
  V17_ENVIRONMENTAL_AND_FACTION_SPELLS_18,
  V18_ISEKAI_AND_DUNGEON_ECOLOGY_SPELLS_18,
  V19_EIGHT_VFX_POINT_LIGHT_PROFILES,
  V19_EIGHT_VOXEL_VFX_SCHOOL_IDS,
  V19_HIGH_CIRCLE_APEX_SPELLS_7_TO_9,
  applyAdvancedSurfaceReactionAtPoint,
  classifySpellOrActionV19VfxSchool,
  getExpandedSpellsForClass,
  injectExpandedSpellsIntoCatalog,
  resolveAdvancedSurfaceCombo,
  resolveSpellV19VoxelVfxAndCameraProfile,
  shouldProtectFriendlyEntityFromHarm,
} from './ExpandedGrimoireSpells.js';
