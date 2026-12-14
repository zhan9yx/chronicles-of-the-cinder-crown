/**
 * @file src/contracts/WorldInstance.d.ts
 * Canonical WorldMode, WorldDescriptor, WorldMembership, and persisted
 * WorldInstance contracts (Wave 8 A-P02 / A-P03 / A-P05, contractVersion = 1).
 *
 * Separation invariants:
 * - Same worldSeed + generatorVersion + hubTopologyVersion + gameplayManifestHash
 *   + rulesetHash produces identical base logical world geography.
 * - Same worldId represents shared mutable history, politics, plots, deepwell
 *   progress, economy, and claimed world-unique opportunities.
 * - Legacy worlds retain their original generatorVersion and are never silently
 *   regenerated across engine upgrades.
 */

import type { PassportId, ProfileId, WorldId } from './Passport.js';
import type { PlotInstance } from './Plot.js';
import type { RegionDeltaPatch, RegionRevisionIndex } from './RegionDelta.js';
import type { RarityTuningProfile, WorldRarityState } from './Rewards.js';
import type { WorldClockState } from './Time.js';

export type WorldMode = 'free_random' | 'official_standard';

/**
 * Deterministic world identity and generation compatibility descriptor.
 * Official standard continents MUST lock presetId, worldSeed, generatorVersion,
 * hubTopologyVersion, gameplayManifestHash, rulesetHash, and rarityPlanVersion.
 */
export interface WorldDescriptor {
  worldId: WorldId;
  worldName?: string;
  worldSeed: string;
  worldMode: WorldMode;
  presetId?: string;
  generatorVersion: number;
  hubTopologyVersion: number;
  gameplayManifestHash: string;
  visualManifestHash?: string;
  rulesetHash: string;
  rarityPlanVersion: number;
  rarityTuningProfileId?: string;
}

export interface WorldAnchorPose {
  x: number;
  y: number;
  z: number;
  floorId: number;
  domainId: number;
  yawRad?: number;
}

/**
 * Per-character activity slice stored inside a specific WorldInstance.
 * Isolates world-scoped wallet, location, fog-of-war, and local faction standing
 * from CharacterPassport personal progression.
 */
export interface WorldMembership {
  membershipId: string;
  worldId: WorldId;
  passportId: PassportId;
  profileId: ProfileId;
  role: 'owner' | 'guest' | 'co_builder';
  lastRegionId: string;
  lastAnchorPosition: WorldAnchorPose;
  factionReputations: Record<string, number>;
  discoveredLocationIds: string[];
  /**
   * World-scoped wallet balance in integer minor units (cp, where 1 gp = 100 cp).
   */
  worldWalletCp: number;
  joinedAtUtc: string;
  lastSeenAtUtc: string;
}

export interface SettlementDelta {
  settlementId: string;
  regionId: string;
  prosperityState: 'ruined' | 'weathered' | 'flourishing' | 'prosperous';
  populationCount: number;
  crisisFlags: string[];
  revision: number;
  changes: Record<string, unknown>;
}

export interface PoliticsAndWarState {
  activeCrisisIds: string[];
  polityControlByRegion: Record<string, string>;
  warFrontStates: Record<string, 'peace' | 'skirmish' | 'siege' | 'aftermath' | 'rebuilding'>;
  treatyFlags: Record<string, boolean>;
  revision: number;
}

/**
 * Unified 100-floor Deepwell progress shared across the Freeport main gate and
 * all wilderness side-shaft entrances inside the same WorldInstance.
 */
export interface DeepwellProgress {
  deepwellId: string;
  deepestReachedFloor: number;
  unlockedShortcutFloors: number[];
  defeatedBossIds: string[];
  claimedFloorRewardKeys: string[];
  discoveredSideShaftIds: string[];
  revision: number;
}

export interface WorldEconomySnapshot {
  ledgerRevision: number;
  regionalPriceMultipliers: Record<string, number>;
  activeCaravanRoutes: string[];
  merchantStockRevisions: Record<string, number>;
  roomAuctionLotIds?: string[];
  economyTrustCircle: 'single_or_friends' | 'verified_season';
}

export interface WorldEcologySnapshot {
  seasonId: string;
  apexCreatureStates: Record<string, 'dormant' | 'roaming' | 'migrating' | 'sanctuary' | 'slain'>;
  protectedReserveRegionIds: string[];
  revision: number;
}

export interface JournalRef {
  journalId: string;
  lastSequence: number;
  lastCommitId: string;
  digest: string;
}

/**
 * Canonical persistent world state owned by a WorldInstance.
 */
export interface WorldInstance {
  version: 1;
  worldId: WorldId;
  worldName: string;
  ownerProfileId: ProfileId;
  revision: number;
  createdAtUtc: string;
  updatedAtUtc: string;
  worldDescriptor: WorldDescriptor;
  clock: WorldClockState;
  regionIndex: RegionRevisionIndex;
  regionDeltas: Record<string, RegionDeltaPatch[]>;
  worldFlags: Record<string, boolean>;
  settlements: SettlementDelta[];
  territoryPlots: PlotInstance[];
  memberships: WorldMembership[];
  worldRarityState: WorldRarityState;
  rarityTuningOverride?: RarityTuningProfile | null;
  politicsAndWarState: PoliticsAndWarState;
  deepwellProgress: DeepwellProgress;
  economySnapshot: WorldEconomySnapshot;
  ecologySnapshot?: WorldEcologySnapshot;
  questState?: Record<string, unknown>;
  transactionJournal: JournalRef;
}

export type WorldInstanceV1 = WorldInstance;
