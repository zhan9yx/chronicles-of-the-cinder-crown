/**
 * @file src/contracts/Passport.d.ts
 * Permanent decoupled identity hierarchy, multi-character PlayerProfileManifest,
 * and portable CharacterPassport contracts (Wave 8 A-P01 / A-P02, contractVersion = 1).
 *
 * Identity & ownership invariants:
 * - Every identity domain (Profile, Passport, World, Campaign, Room, Peer, Actor,
 *   ItemInstance, Encounter, Plot, Blueprint) uses its own distinct prefixed namespace.
 *   No two domains may derive ownership or equality by substring matching.
 * - CharacterPassport owns permanent personal progression, unique inventory instances,
 *   equipped instance references, skills, crystals, titles, recipes, pets/mounts,
 *   packed blueprints, and persistent claimBox entries.
 * - World-scoped state (land deeds, buildings on ground, crops, livestock, shops,
 *   local reputation, main story war progress, world-unique claim locks) belongs
 *   exclusively to WorldInstance, never CharacterPassport.
 * - HiddenFortuneVector is strictly @internal; raw numeric values MUST NEVER be
 *   rendered in player-facing UI, tooltips, HUDs, or logs.
 */

import type { AppearanceMorph, BodyProfile, EquippedSlots } from './Character.js';
import type { PortableBlueprint } from './Plot.js';
import type {
  ClaimBoxEntry,
  FortuneOmenBand,
  HiddenFortuneVector,
  ProvenanceStamp,
  RewardBindingPolicy,
} from './Rewards.js';

export type { FortuneOmenBand, HiddenFortuneVector } from './Rewards.js';

/**
 * Decoupled permanent and session-scoped identity aliases.
 * Canonical prefix rules (enforced by validateIdentityId):
 * - ProfileId:      prof_<id>
 * - PassportId:     pass_<id>
 * - WorldId:        world_<id>
 * - CampaignId:     camp_<id>
 * - RoomId:         room_<id>
 * - PeerId:         peer_<id>
 * - ActorId:        actor_<id>
 * - ItemInstanceId: inst_<id>
 * - EncounterId:    enc_<id>
 * - PlotId:         plot_<id>
 * - BlueprintId:    bp_<id>
 */
export type ProfileId = `prof_${string}`;
export type PassportId = `pass_${string}`;
export type WorldId = `world_${string}`;
export type CampaignId = `camp_${string}`;
export type RoomId = `room_${string}`;
export type PeerId = `peer_${string}`;
export type ActorId = `actor_${string}`;
export type ItemInstanceId = `inst_${string}`;
export type EncounterId = `enc_${string}`;
export type PlotId = `plot_${string}`;
export type BlueprintId = `bp_${string}`;

export type IdentityKind =
  | 'profile'
  | 'passport'
  | 'world'
  | 'campaign'
  | 'room'
  | 'peer'
  | 'actor'
  | 'itemInstance'
  | 'encounter'
  | 'plot'
  | 'blueprint';

export type PassportTrustDomain = 'personal' | 'season';

export type PassportTravelState = 'at_home' | 'traveling' | 'recovery_pending';

export type ItemInstanceLifecycleState =
  | 'OWNED'
  | 'TRADE_LOCKED'
  | 'ESCROWED'
  | 'TRANSFERRED'
  | 'CONSUMED'
  | 'BOUND';

/**
 * Unique portable item instance carried in CharacterPassport inventory,
 * heirloom stash, or travel loadout. Always retains instanceId across worlds.
 */
export interface PortableItem {
  instanceId: ItemInstanceId;
  definitionId: string;
  quantity: number;
  durability?: number;
  maxDurability?: number;
  dyeChannels?: {
    primary?: string;
    secondary?: string;
  };
  affixIds?: string[];
  mechanicAffixIds?: string[];
  provenance?: ProvenanceStamp;
  binding: RewardBindingPolicy;
  lifecycleState: ItemInstanceLifecycleState;
  originTrustDomain: 'personal' | 'friends' | 'verified';
  metadata?: Record<string, unknown>;
}

export interface ProfessionProgress {
  professionId: string;
  rank: number;
  experience: number;
  masteryFlags?: string[];
}

export interface CrystalSkillSlot {
  slotId: string;
  crystalId: string;
  attunedSkillId: string;
  tier: number;
  charge?: number;
}

export interface PersonalWardrobeSlice {
  unlockedGarmentIds: string[];
  unlockedDyeIds: string[];
  unlockedAppearanceIds: string[];
  activePresetId?: string | null;
  presets?: Record<string, Record<string, string | null>>;
  dyeChannelsBySlot?: Record<string, { primary?: string; secondary?: string }>;
}

export interface RegisteredCompanionRef {
  companionInstanceId: ItemInstanceId;
  speciesId: string;
  displayName: string;
  kind: 'pet' | 'mount' | 'companion';
  variantId?: string;
  provenance?: ProvenanceStamp;
  lineageParentIds?: ItemInstanceId[];
}

/**
 * Pointer from CharacterPassport to a permanent territory plot owned in a
 * specific home WorldInstance. Real land, structures, crops, and staff remain
 * in that WorldInstance.
 */
export interface PlotRef {
  plotId: PlotId;
  worldId: WorldId;
  worldName: string;
  regionId: string;
  estateName: string;
  tier: number;
}

export interface PassportProgressionDelta {
  experienceDelta: number;
  levelDelta?: number;
  newClassLevels?: Record<string, number>;
  learnedSkillIds?: string[];
  learnedRecipeIds?: string[];
  unlockedTitleIds?: string[];
  unlockedAppearanceIds?: string[];
}

/**
 * Profile-wide codex summary shared across all characters in a PlayerProfileManifest.
 * Used for cross-world display and free-random seed novelty recommendations;
 * NEVER grants duplicate world-unique rewards or alters deterministic host maps.
 */
export interface DiscoveryCodexSummary {
  schemaVersion: 1;
  discoveredEncounterFamilyIds: string[];
  discoveredRewardDefinitionIds: string[];
  discoveredBiomeIds: string[];
  discoveredRecipeIds: string[];
  discoveredCreatureFamilyIds: string[];
  visitedWorldSeedDigests: string[];
  totalDiscoveries: number;
  updatedAtUtc: string;
}

/**
 * Optional shared heirloom vault accessible across characters belonging to the
 * same PlayerProfileManifest. Every stored item maintains a single valid owner.
 */
export interface HeirloomStashSlice {
  stashId: string;
  capacity: number;
  items: PortableItem[];
  revision: number;
}

/**
 * Multi-character player profile manifest binding one ProfileId to multiple
 * CharacterPassports, a WorldInstance library, a shared DiscoveryCodexSummary,
 * and an optional shared heirloomStash.
 */
export interface PlayerProfileManifest {
  version: 1;
  profileId: ProfileId;
  displayName: string;
  createdAtUtc: string;
  updatedAtUtc: string;
  activePassportId: PassportId | null;
  passportIds: PassportId[];
  worldIds: WorldId[];
  discoveryCodex: DiscoveryCodexSummary;
  heirloomStash?: HeirloomStashSlice;
  schemaRevision: number;
}

export interface CharacterPassportIdentity {
  name: string;
  raceId: string;
  subraceId?: string | null;
  cultureId: string;
  originId: string;
  bodyProfile: BodyProfile;
  appearance: AppearanceMorph;
}

export interface CharacterPassportProgression {
  level: number;
  experience: number;
  classLevels: Record<string, number>;
  learnedSkillIds: string[];
  crystalSlots: CrystalSkillSlot[];
  professionProgress: ProfessionProgress[];
  recipeIds: string[];
  blueprintIds: BlueprintId[];
}

export interface CharacterPassportPossessions {
  inventory: PortableItem[];
  /**
   * Maps equipment or fashion slot id to the equipped ItemInstanceId (never a
   * bare base item id) so dyes, durability, affixes, and provenance stay intact.
   */
  equippedBySlot: Record<string, ItemInstanceId | null>;
  equippedSnapshot?: EquippedSlots;
  wardrobe: PersonalWardrobeSlice;
  companions: RegisteredCompanionRef[];
  mounts: RegisteredCompanionRef[];
  titleIds: string[];
  activeTitleId: string | null;
  packedBlueprints: PortableBlueprint[];
}

/**
 * Permanent portable character state decoupled from any single WorldInstance.
 */
export interface CharacterPassport {
  version: 1;
  passportId: PassportId;
  profileId: ProfileId;
  revision: number;
  createdAtUtc: string;
  updatedAtUtc: string;
  identity: CharacterPassportIdentity;
  progression: CharacterPassportProgression;
  possessions: CharacterPassportPossessions;
  claimBox: ClaimBoxEntry[];
  ownedPlotRefs: PlotRef[];
  provenanceRefs: string[];
  /**
   * @internal Never render numeric values in player UI.
   * Only qualitative FortuneOmenBand hints may be surfaced through narrative omens.
   */
  hiddenFortune: HiddenFortuneVector;
  trustDomain: PassportTrustDomain;
  travelState: PassportTravelState;
  activeTravelId?: string | null;
  homeWorldId?: WorldId | null;
  lastCommittedReceiptSeq: number;
}

export type CharacterPassportV1 = CharacterPassport;
