/**
 * @file src/contracts/Rewards.d.ts
 * Three-axis RewardClassification, data-driven tunable RarityTuningProfile,
 * strictly internal HiddenFortuneVector, seven-category reward definitions,
 * ProvenanceStamp, ClaimBoxEntry, and RewardGrantReceipt contracts
 * (Wave 8 A-P06, contractVersion = 1).
 *
 * Design invariants:
 * - Encounter rarity (0..4), item quality, and provenance class are strictly
 *   separated so life-craft relics and story curios need not inflate combat math.
 * - RarityTuningProfile is data-driven and supports controlled tuning overrides
 *   while upholding T3/T4 no-timer-refresh and no-duplicate-family world rules.
 * - HiddenFortuneVector numeric fields are strictly @internal and MUST NEVER be
 *   rendered to player UI; only qualitative FortuneOmenBand hints may appear.
 * - World-unique rewards use world-scoped claim keys so party members re-entering
 *   or swapping passports cannot duplicate unique drops.
 */

import type {
  EncounterId,
  ItemInstanceId,
  PassportId,
  PortableItem,
  WorldId,
} from './Passport.js';

export type EncounterRarityTier = 0 | 1 | 2 | 3 | 4;

export type ItemQuality =
  | 'worn'
  | 'common'
  | 'fine'
  | 'superior'
  | 'masterwork'
  | 'heirloom';

export type ProvenanceClass =
  | 'mundane'
  | 'crafted_signed'
  | 'regional_notable'
  | 'world_unique'
  | 'lineage_descendant'
  | 'season_verified';

/**
 * Three orthogonal axes classifying every rare encounter outcome and item.
 */
export interface RewardClassification {
  encounterTier: EncounterRarityTier;
  itemQuality: ItemQuality;
  provenanceClass: ProvenanceClass;
}

export type RewardCategory =
  | 'weapon'
  | 'armor_relic'
  | 'skill_art'
  | 'rare_affix'
  | 'title'
  | 'signature_appearance'
  | 'life_masterwork';

export type RewardGrantScope =
  | 'per_player'
  | 'world_unique'
  | 'shared_witness';

export type RewardBindingPolicy =
  | 'tradable'
  | 'bind_on_equip'
  | 'bind_on_learn'
  | 'bind_on_acquire'
  | 'world_bound';

/**
 * Per-tier data-driven budget specification for world rare opportunity generation.
 */
export interface RarityTierBudgetSpec {
  tier: EncounterRarityTier;
  minPerWorld: number;
  maxPerWorld: number;
  selectionWeight: number;
  luckSensitivity: number;
  /**
   * Days before seasonal/ecological replenishment may open a new slot.
   * MUST be null for T3 and T4 opportunities (no passive timer refresh).
   */
  replenishCooldownDays: number | null;
  perPolityMinimum?: number;
  requireLifeBranchMinimum?: number;
  requireAdventureBranchMinimum?: number;
  allowDuplicateFamilyInWorld: boolean;
}

/**
 * Controlled live or preset tuning override layer applied atop a base profile.
 */
export interface RarityTuningOverride {
  overrideId: string;
  reason: string;
  tierOverrides?: Partial<Record<EncounterRarityTier, Partial<RarityTierBudgetSpec>>>;
  globalLuckMultiplier?: number;
  disabledFamilyIds?: string[];
  forcedFamilyIds?: string[];
}

/**
 * Data-driven tunable rarity budget profile consumed by world generation and
 * encounter directors without hardcoding tier probabilities in code.
 */
export interface RarityTuningProfile {
  profileId: string;
  version: number;
  schemaVersion: 1;
  label: string;
  tiers: Record<EncounterRarityTier, RarityTierBudgetSpec>;
  maxRepeatFamilyRateAcrossConsecutiveWorlds?: number;
  override?: RarityTuningOverride | null;
  antiInflationCapsRef?: string;
}

/**
 * Qualitative narrative band derived from HiddenFortuneVector for atmospheric
 * omens and NPC commentary. Never exposes underlying numeric values.
 */
export type FortuneOmenBand =
  | 'obscured'
  | 'still_waters'
  | 'faint_glimmer'
  | 'gathering_tide'
  | 'rare_alignment';

/**
 * @internal Never render numeric values in player UI.
 * Internal serendipity vector persisted on CharacterPassport to subtly weight
 * non-deterministic clue discovery and omen bands without exposing numbers.
 */
export interface HiddenFortuneVector {
  /** @internal */
  readonly neverDisplayNumericValues: true;
  /** @internal */
  explorationAttunement: number;
  /** @internal */
  craftSerendipity: number;
  /** @internal */
  ecologicalHarmony: number;
  /** @internal */
  socialResonance: number;
  omenBand: FortuneOmenBand;
  lastEvaluatedDay: number;
}

export interface MechanicAffix {
  affixId: string;
  triggerEvent: string;
  conditionId: string;
  effectId: string;
  oncePerTurn: boolean;
  internalCooldown: number;
  exclusiveGroup: string;
  budgetCost: number;
  maxTriggerDepth: number;
}

export interface RareSkillDefinition {
  skillId: string;
  professionId?: string;
  prerequisites: string[];
  actionCost: 'action' | 'bonus_action' | 'reaction' | 'ritual' | 'profession';
  resourceCost?: {
    resourceId: string;
    amount: number;
  };
  rechargeRule?: string;
  exclusiveGroup?: string;
  effectId: string;
}

/**
 * Immutable catalog definition registered in RewardCatalog.
 */
export interface RewardDefinition {
  rewardId: string;
  definitionVersion: number;
  category: RewardCategory;
  subtype: string;
  classification: RewardClassification;
  familyId: string;
  grantScope: RewardGrantScope;
  binding: RewardBindingPolicy;
  gameplayEffectId?: string;
  provenanceEligible: boolean;
  assetRefs: string[];
  balanceProfileId: string;
  nameKey: string;
  descriptionKey: string;
}

/**
 * Permanent origin inscription attached to unique equipment, relics, crafts,
 * and first-generation bred or tamed companions. Stores a short seed digest
 * only and never discloses full worldSeed or platform credentials.
 */
export interface ProvenanceStamp {
  version: 1;
  instanceId: ItemInstanceId;
  definitionId: string;
  originWorldId: WorldId;
  originWorldName: string;
  originSeedDigest: string;
  generatorVersion: number;
  sourceEncounterId: EncounterId;
  sourceQuestNameKey: string;
  sourceLocationKey: string;
  firstOwnerPassportId: PassportId;
  firstOwnerDisplayName: string;
  acquiredGameDay: number;
  acquiredWorldTime: number;
  creatorPassportId?: PassportId;
  parentInstanceIds?: ItemInstanceId[];
  trustDomain: 'personal' | 'friends' | 'verified';
  receiptId: string;
  issuerId?: string;
  signature?: string;
}

export type ClaimBoxDeliveryReason =
  | 'inventory_full'
  | 'offline_grant'
  | 'cross_world_settlement'
  | 'witness_commemorative';

/**
 * Durable overflow and cross-world delivery slot persisted on CharacterPassport
 * so full inventories or disconnects never drop a committed reward.
 */
export interface ClaimBoxEntry {
  claimEntryId: string;
  claimKey: string;
  recipientPassportId: PassportId;
  originWorldId: WorldId;
  rewardDefinitionId: string;
  category: RewardCategory;
  itemInstance?: PortableItem;
  unlockId?: string;
  provenance?: ProvenanceStamp;
  reason: ClaimBoxDeliveryReason;
  status: 'pending' | 'claimed' | 'expired';
  createdAtUtc: string;
  claimedAtUtc?: string | null;
}

export type RewardDeliveryTarget =
  | 'inventory'
  | 'claim_box'
  | 'skill_unlock'
  | 'title_unlock'
  | 'appearance_unlock'
  | 'life_knowledge_unlock';

/**
 * Authoritative idempotent receipt proving a reward grant transaction succeeded.
 */
export interface RewardGrantReceipt {
  version: 1;
  receiptId: string;
  claimKey: string;
  transactionId: string;
  worldId: WorldId;
  opportunityId: EncounterId;
  recipientPassportId: PassportId;
  rewardDefinitionId: string;
  category: RewardCategory;
  grantScope: RewardGrantScope;
  classification: RewardClassification;
  deliveryTarget: RewardDeliveryTarget;
  grantedInstanceId?: ItemInstanceId;
  provenance?: ProvenanceStamp;
  worldRevision: number;
  idempotentReplay?: boolean;
  grantedAtUtc: string;
}

export type OpportunityLifecycleState =
  | 'reserved'
  | 'available'
  | 'discovered'
  | 'active'
  | 'resolved'
  | 'claimed'
  | 'retired';

export interface WorldRarityOpportunity {
  opportunityId: EncounterId;
  templateId: string;
  tier: EncounterRarityTier;
  regionId: string;
  familyId: string;
  branchAxis: 'life' | 'adventure' | 'hybrid';
  state: OpportunityLifecycleState;
  rewardReservationId?: string;
  fallbackBindingId?: string;
}

/**
 * Single-writer world rarity ledger persisted inside WorldInstance.
 */
export interface WorldRarityState {
  planVersion: number;
  tuningProfileId: string;
  worldId: WorldId;
  candidateCatalogHash: string;
  opportunities: WorldRarityOpportunity[];
  claimedWorldUniques: string[];
}
