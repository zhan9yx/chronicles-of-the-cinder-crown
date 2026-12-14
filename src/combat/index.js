/**
 * @file src/combat/index.js
 * Unified V20 Wave 6 Tactical Combat Barrel Exports (W6-B1 through W6-B5).
 *
 * Consolidates all 7 authoritative combat submodules for one-stop downstream consumption:
 *   1. TurnProgressionCoordinator (W6-B1 / P0-1 single-writer turn epoch & AI commit guard)
 *   2. CombatActionRegistry       (W6-B2 / P0-2 normalized 218+ action & spell definitions)
 *   3. CombatTargetResolver       (W6-B2 / P0-2 structured ground/ally/enemy/AoE target solver)
 *   4. ReactionResolver           (W6-B3 / P0-3 unified reaction rule & window resolver)
 *   5. EncounterCoordinator       (W6-B4 / P0-4 inspect-by-default & 7-step opening pipeline)
 *   6. TacticalPathPreview        (W6-B5 / P0-5 unified move preview, elevation & cover math)
 *   7. CombatPresentationDirector (W6-B5 / P0-6 event-driven Combat Juice & local hitstop)
 */

export {
  TURN_PROGRESSION_SCHEMA_VERSION,
  TURN_PHASES,
  TURN_ADVANCE_CODES,
  formatCanonicalTurnId,
  TurnProgressionCoordinator,
  createTurnProgressionCoordinator,
} from './TurnProgressionCoordinator.js';

export {
  ACTION_CATEGORIES,
  ACTION_COSTS,
  TARGETING_KINDS,
  TARGETING_SHAPES,
  EXTENDED_CANONICAL_ACTIONS,
  normalizeActionCost,
  normalizeActionCategory,
  normalizeTargetingShapeAndDimensions,
  normalizeActionTargeting,
  buildNormalizedActionEffects,
  normalizeCombatActionDefinition,
  validateActionDefinition,
  CombatActionRegistry,
  defaultCombatActionRegistry,
  createCombatActionRegistry,
  getAction,
  hasAction,
  listAllActions,
  listByCategory,
  listReactions,
  listConcentrationActions,
  validateCatalog,
} from './CombatActionRegistry.js';

export {
  TARGET_RESOLUTION_CODES,
  areCombatantsAllied,
  areCombatantsHostile,
  classifyCombatantVitalState,
  enumerateAreaAffectedCombatants,
  resolveTargetSelection,
  validateTarget,
  CombatTargetResolver,
  createCombatTargetResolver,
} from './CombatTargetResolver.js';

export {
  REACTION_TRIGGER_TYPES,
  VALID_TRIGGER_TYPE_SET,
  REACTION_POLICIES,
  VALID_REACTION_POLICY_SET,
  ELEMENTAL_ABSORB_DAMAGE_TYPES,
  REACTION_BLOCKING_CONDITIONS,
  isReactionDefinition,
  inferReactionKindAndTriggers,
  normalizeReactionEntry,
  BUILTIN_REACTION_CATALOG,
  normalizeReactionCatalog,
  getActorKnownReactions,
  isValidReactionWindow,
  inspectAvailableSpellSlot,
  ReactionResolver,
  createReactionResolver,
} from './ReactionResolver.js';

export {
  ENCOUNTER_DECLARATION_STATUSES,
  ENCOUNTER_REASON_CODES,
  ENCOUNTER_OPENING_STEPS_7,
  DEFAULT_PARTICIPANT_GATHER_RADIUS_M,
  DEFAULT_PARTICIPANT_MAX_ELEVATION_DELTA_M,
  DEFAULT_MELEE_REACH_M,
  DEFAULT_RANGED_NORMAL_M,
  NON_HOSTILE_INTERACTION_IDS,
  computeNetCombatDistance,
  checkSegmentLineOfSight,
  evaluateSurpriseForParticipants,
  EncounterCoordinator,
  createEncounterCoordinator,
} from './EncounterCoordinator.js';

export {
  DEFAULT_TACTICAL_PATH_MAX_NODES,
  MAX_WALKABLE_STEP_HEIGHT_M,
  DIFFICULT_TERRAIN_COST_MULTIPLIER,
  DEFAULT_MELEE_THREAT_REACH_M,
  HIGH_GROUND_THRESHOLD_M,
  HIGH_GROUND_HIT_BONUS,
  HIGH_GROUND_CRIT_BONUS_PCT,
  LOW_GROUND_HIT_PENALTY,
  HALF_COVER_AC_BONUS,
  THREE_QUARTERS_COVER_AC_BONUS,
  distance2D,
  evaluateSegmentMovementCost,
  previewMove,
  truncatePathToResolvedPosition,
  commitPreviewedMove,
  evaluateElevationAdvantage,
  evaluateCoverModifier,
  evaluateTacticalAttackPreview,
  TacticalPathPreview,
  createTacticalPathPreview,
} from './TacticalPathPreview.js';

export {
  COMBAT_EVENT_TYPES,
  VALID_COMBAT_EVENT_TYPE_SET,
  MAX_ELEMENTAL_CHAIN_DEPTH,
  PRESENTATION_SPEED_MODES,
  STRIKE_TIMELINE_PROFILES,
  MISS_REASON_PROFILES,
  CAMERA_LEVELS,
  resolveActionPresentationSignature,
  resolveMissPresentation,
  isPointInSafeViewportZone,
  LocalHitstopTimeline,
  coalesceDamagePopups,
  CombatPresentationDirector,
  createCombatPresentationDirector,
} from './CombatPresentationDirector.js';
