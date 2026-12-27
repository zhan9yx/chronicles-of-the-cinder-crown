/**
 * @file src/dev/showcase/Turn24ShowcaseExtensions.js
 * Thin barrel facade re-exporting 100% of the modularized Turn-24 showcase API
 * from ./turn24/*.js with zero runtime overhead and full backwards compatibility.
 */

export {
  CANONICAL_ATTACK_STYLES,
  CUE_SPEC_REGISTRY,
  EXTENDED_EMERGENT_ACTIONS,
  EYE_LOD_SWITCH_DISTANCE_M,
  EYE_SCHEMES,
  INTELLIGENCE_TIERS,
  PUPIL_SHAPES,
} from './turn24/turn24CueSpecs.js';

export {
  ACTION_GROUP_LABELS_ZH,
  ACTION_GROUP_ORDER,
  SEMANTIC_SLOT_MAP,
  checkMotionLibraryRomViolations,
  clampMotionLibraryJointDeg,
  classifyActionGroup,
  clearMotionLibraryData,
  evaluateMotionLibraryTemplate,
  getMotionLibraryState,
  getMotionLibraryTemplate,
  getMotionLibraryTemplates,
  inferSubjectAnatomicalTraits,
  isMotionLibraryActionAllowed,
  loadMotionLibraryRules,
  onMotionLibraryRulesLoaded,
  registerMotionLibraryData,
  resolveCanonicalTemplateId,
  resolveMotionLibraryClade,
  resolveSemanticSlot,
} from './turn24/turn24MotionLibraryRules.js';

export {
  CLADE_ACTION_CATALOG,
  CREATURE_CLADES,
  SPECIES_ACTION_CLIP_LABELS_ZH,
  deduplicateCanonicalActions,
  getCladeShowcaseActions,
  getCueTiming,
  getEligibleExtendedActions,
  getSpeciesActionClipsForSubject,
  isExtendedEmergentKey,
  resolveCreatureClade,
  resolveCreatureDignity,
  resolveFamilyIntelligenceTier,
} from './turn24/turn24CladeCatalog.js';

export {
  CreaturePoseCrossfader,
  ExtendedCreatureCueDriver,
} from './turn24/turn24CueDriver.js';

export {
  LivingEyeController,
  ShowcaseAnatomicalStabilizer,
  attachLivingEyeController,
  computeBoundedPupilMicro,
  extractBakedCorneaClusters,
  isNocturnalCreature,
  readOptionBEyeSockets,
  reconcileEyeSocketsWithBakedCornea,
  resolveCreaturePupilShape,
  sampleCreatureEyeState,
} from './turn24/turn24StabilizerAndEyes.js';
