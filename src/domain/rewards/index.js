/**
 * @file src/domain/rewards/index.js
 * Public barrel export for the W8-B6-09 unified rare reward settlement domain.
 */

export {
  V19_ANTI_INFLATION_CAPS,
  MECHANIC_AFFIX_LIMITS,
  APPROVED_MECHANIC_EFFECT_IDS,
  BUILTIN_MECHANIC_AFFIXES,
  validateMechanicAffixSpec,
  inferAffixRole,
  computeBoundedAffixStatBudget,
  MechanicAffixRegistry,
  MechanicAffixTriggerGuard,
} from './MechanicAffixRegistry.js';

export {
  CLAIM_BOX_REASONS,
  CLAIM_BOX_STATUSES,
  portableItemToInventoryEntrySpec,
  ClaimBoxService,
} from './ClaimBoxService.js';

export {
  normalizeContractProvenanceStamp,
  ensureCanonicalEncounterId,
  buildRewardClassification,
  resolveGrantAndClaimKeyScope,
  ensurePassportRewardSlices,
  RewardGrantService,
  createRewardGrantService,
} from './RewardGrantService.js';
