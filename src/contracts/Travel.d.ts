/**
 * @file src/contracts/Travel.d.ts
 * Cross-world travel, friend-room join handshake, passport admission policy,
 * incremental asset receipts, and economy trust circle contracts
 * (Wave 8 A-P05, contractVersion = 1).
 *
 * Economic & portability invariants:
 * - single_or_friends and verified_season economy trust circles are strictly
 *   isolated; unverified offline items MUST NEVER enter verified_season markets.
 * - Level synchronization creates temporary derived combat stats on join and
 *   MUST NEVER overwrite CharacterPassport original level or progression.
 * - Every permanent asset gain or consumption during multiplayer travel is
 *   committed via idempotent sequenced receipts (never deferred solely to logout).
 */

import type {
  ItemInstanceId,
  PassportId,
  PassportProgressionDelta,
  PassportTrustDomain,
  PeerId,
  PortableItem,
  ProfileId,
  RoomId,
  WorldId,
} from './Passport.js';
import type { RewardGrantReceipt } from './Rewards.js';
import type { WorldDescriptor } from './WorldInstance.js';

export type EconomyTrustCircle = 'single_or_friends' | 'verified_season';

export type PassportCarryMode = 'free_carry' | 'level_sync' | 'fresh_companion';

export interface PassportAdmissionPolicy {
  carryMode: PassportCarryMode;
  economyTrustCircle: EconomyTrustCircle;
  allowForeignEquipment: boolean;
  /**
   * Optional temporary derived level ceiling when carryMode === 'level_sync'.
   * Original passport level remains untouched.
   */
  levelSyncCap?: number | null;
  allowTravelWalletTransfer: boolean;
  maxTravelWalletCp?: number;
  allowRegisteredCompanions: boolean;
  allowPortableBlueprints: boolean;
  requireGameplayManifestMatch: true;
  allowVisualFallbackOnMissingCosmetic: boolean;
}

export interface AppearanceDescriptor {
  raceId: string;
  subraceId?: string | null;
  appearanceHash: string;
  equippedVisualIds: Record<string, string | null>;
  dyeChannelsBySlot?: Record<string, { primary?: string; secondary?: string }>;
}

/**
 * Minimal trip manifest submitted by a joining player. Excludes private stashes,
 * other-world plot states, and undisclosed codex entries.
 */
export interface PassportJoinManifest {
  passportId: PassportId;
  profileId: ProfileId;
  passportRevision: number;
  progressionDigest: string;
  trustDomain: PassportTrustDomain;
  loadout: PortableItem[];
  learnedSkillIds: string[];
  appearanceDescriptor: AppearanceDescriptor;
  requestedCompanionIds: ItemInstanceId[];
  requestedTravelFundsCp?: number;
  lastReceiptSeq: number;
}

export interface WorldJoinHandshake {
  protocolVersion: 1;
  handshakeId: string;
  roomId: RoomId;
  peerId: PeerId;
  worldDescriptor: WorldDescriptor;
  worldRevision: number;
  admissionPolicy: PassportAdmissionPolicy;
  passportManifest: PassportJoinManifest;
  clientCapabilities: string[];
  hostCapabilities?: string[];
  visualManifestHash?: string;
}

export type WorldJoinDecisionCode =
  | 'ACCEPTED'
  | 'GAMEPLAY_MANIFEST_MISMATCH'
  | 'RULESET_MISMATCH'
  | 'GENERATOR_VERSION_UNSUPPORTED'
  | 'TRUST_CIRCLE_REJECTED'
  | 'PASSPORT_IN_USE'
  | 'ROOM_FULL'
  | 'POLICY_VIOLATION';

export interface WorldJoinDecision {
  accepted: boolean;
  handshakeId: string;
  code: WorldJoinDecisionCode;
  message?: string;
  travelId?: string;
  assignedArrivalSocketId?: string;
  derivedLevelSyncCap?: number | null;
  visualFallbackAssetIds?: string[];
}

/**
 * Durable receipt written immediately before a character enters another world
 * or friend room so home state can always be reconciled safely.
 */
export interface TravelDepartureReceipt {
  version: 1;
  travelId: string;
  receiptId: string;
  passportId: PassportId;
  profileId: ProfileId;
  originWorldId: WorldId | null;
  targetWorldId: WorldId;
  roomId: RoomId;
  departurePassportRevision: number;
  preDepartureSnapshotChecksum: string;
  carriedInstanceIds: ItemInstanceId[];
  carriedCompanionIds: ItemInstanceId[];
  transferredFundsCp: number;
  admissionPolicy: PassportAdmissionPolicy;
  departedAtUtc: string;
}

/**
 * Idempotent mid-session receipt committing any permanent possession, skill, or
 * progression change while visiting a host world.
 */
export interface TravelReceipt {
  version: 1;
  travelId: string;
  receiptId: string;
  sequence: number;
  passportId: PassportId;
  worldId: WorldId;
  transactionId: string;
  grantedItems: PortableItem[];
  consumedInstanceIds: ItemInstanceId[];
  learnedSkillIds: string[];
  progressionDelta: PassportProgressionDelta;
  rewardReceipts?: RewardGrantReceipt[];
  worldRevision: number;
  committedAtUtc: string;
}

export type TravelReturnStatus =
  | 'clean_return'
  | 'disconnected_lease_held'
  | 'host_crash_recovered'
  | 'unverified_branch_recovery';

/**
 * Final reconciliation receipt issued when returning from a visited world and
 * releasing the passport travel lock.
 */
export interface TravelReturnReceipt {
  version: 1;
  travelId: string;
  receiptId: string;
  passportId: PassportId;
  profileId: ProfileId;
  visitedWorldId: WorldId;
  homeWorldId: WorldId | null;
  status: TravelReturnStatus;
  lastAckedReceiptSeq: number;
  finalPassportRevision: number;
  returnedInstanceIds: ItemInstanceId[];
  netGrantedItems: PortableItem[];
  netConsumedInstanceIds: ItemInstanceId[];
  progressionDelta: PassportProgressionDelta;
  returnedFundsCp: number;
  restoredHomePosition: boolean;
  returnedAtUtc: string;
  unverifiedBranchFlag?: boolean;
}
