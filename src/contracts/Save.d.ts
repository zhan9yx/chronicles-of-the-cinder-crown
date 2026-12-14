/**
 * @file src/contracts/Save.d.ts
 * Canonical save envelope, atomic save result, slot summary, and V19 fidelity
 * preservation contracts.
 *
 * Persistence invariants:
 * - SaveSlotManager is the SOLE writer of persisted save slots.
 * - SaveEnvelope is strictly serializable JSON data; Three.js Object3D/Mesh,
 *   materials, textures, DOM nodes, Workers, and closures are FORBIDDEN.
 * - V1-V19 legacy saves migrate through pure step-by-step migrators while
 *   recording V19FidelityMarkers and preserving unknown fields in extensions.
 * - Future unrecognized schema versions MUST be rejected read-only and NEVER
 *   downgrade-overwritten.
 * - Save tasks use an independent transaction lifecycle and are never aborted
 *   mid-write by scene teardown.
 */

import type { CharacterRecord } from './Character.js';
import type { PassportId, ProfileId, WorldId } from './Passport.js';
import type { WorldClockState } from './Time.js';

export type SaveSlotKind = 'initial' | 'manual' | 'auto' | 'quick';

export type SaveStorageBackend =
  | 'tauri_steam_cloud'
  | 'indexeddb'
  | 'localStorage'
  | 'memory'
  | 'none';

export type SaveErrorCode =
  | 'VALIDATION_FAILED'
  | 'CHECKSUM_MISMATCH'
  | 'UNSUPPORTED_SAVE_VERSION'
  | 'FUTURE_SCHEMA_VERSION'
  | 'REVISION_CONFLICT'
  | 'STORAGE_QUOTA_EXCEEDED'
  | 'STORAGE_UNAVAILABLE'
  | 'ATOMIC_WRITE_FAILED'
  | 'READBACK_VERIFICATION_FAILED'
  | 'SLOT_NOT_FOUND'
  | 'CORRUPTED_JSON';

export interface SaveUnitMetadata {
  length: 'meter';
  time: 'second';
  angle: 'radian';
  currency: 'gp';
  currencyMinorUnit?: 'cp';
  currencyMinorPerMajor?: 100;
}

export interface SaveWorldSnapshot {
  seed: string;
  generatorVersion: number;
  regionId: string;
  regionName?: string;
  difficultyId?: string;
  worldDeltas: Record<string, unknown>;
}

export interface SaveSystemsSnapshot {
  combat: Record<string, unknown> | null;
  quests: Record<string, unknown> | null;
  inventory: Record<string, unknown> | null;
  wardrobe: Record<string, unknown> | null;
  maritime: Record<string, unknown> | null;
  leasedPremises: Record<string, unknown> | null;
  economy: Record<string, unknown> | null;
  companions: Record<string, unknown> | null;
}

/**
 * Explicit fidelity markers proving lossless preservation of V19's eight
 * persisted subsystems and anti-tamper/obfuscation invariants across migrations.
 */
export interface V19FidelityMarkers {
  legacySourceVersion: number;
  migratedFromLegacy: boolean;
  v19DomainsPreserved: {
    characterFaceMorphAndOrigin: boolean;
    wardrobeFashionAndDyes: boolean;
    leasedPremisesAndStaff: boolean;
    companionPetsState: boolean;
    maritimeSeafaringState: boolean;
    hiddenNpcAffinityCipherBlob: boolean;
    productionAndEcologyState: boolean;
    multiplayerSessionPrefs: boolean;
  };
  forbiddenAffinityNumbersScrubbed: boolean;
  canonicalCounts?: {
    vesselClasses?: number;
    offshoreIslands?: number;
    oreVeinTypes?: number;
    homesteadCrops?: number;
    bardicScores?: number;
    musicalInstruments?: number;
  };
  migrationConflicts: string[];
}

/**
 * Pointer to a committed CharacterPassport or WorldInstance storage slice
 * used by dual-slice atomic saves (Wave 8 A-P02, contractVersion = 1).
 */
export interface SaveSliceRef {
  id: PassportId | WorldId | string;
  revision: number;
  checksum: string;
  storageFormatVersion: 1;
}

/**
 * Optional extensions.portabilityV1 metadata embedded in V20 compatibility
 * envelopes during Wave 8 dual-slice transition.
 */
export interface SavePortabilityV1Extension {
  passportId: PassportId;
  passportRevision: number;
  worldId: WorldId;
  worldRevision: number;
  membershipId?: string;
  commitId: string;
  storageFormatVersion: 1;
}

/**
 * Canonical versioned campaign save envelope (schemaVersion 19/20, contractVersion 1).
 */
export interface SaveEnvelope {
  contractVersion: 1;
  schemaVersion: number;
  gameVersion: string;
  campaignId: string;
  slotId: string;
  revision: number;
  savedAtUtc: string;
  units: SaveUnitMetadata;
  world: SaveWorldSnapshot;
  character: CharacterRecord;
  party: CharacterRecord[];
  clock: WorldClockState;
  systems: SaveSystemsSnapshot;
  rngState: Record<string, unknown> | null;
  v19Fidelity: V19FidelityMarkers;
  extensions: Record<string, unknown>;
  checksum: string;
  crc32Signature?: string;
  profileId?: ProfileId;
  passportRef?: SaveSliceRef;
  worldInstanceRef?: SaveSliceRef;
  dualSliceVersion?: 1;
}

export interface SaveResultSuccess {
  readonly ok: true;
  readonly slotId: string;
  readonly campaignId?: string;
  readonly revision: number;
  readonly checksum: string;
  readonly storageBackend?: SaveStorageBackend;
  readonly nativePath?: string | null;
}

export interface SaveResultFailure {
  readonly ok: false;
  readonly code: SaveErrorCode | string;
  readonly recoverable: boolean;
  readonly message: string;
  readonly slotId?: string;
}

/**
 * Outcome of an atomic save or load transaction.
 */
export type SaveResult = SaveResultSuccess | SaveResultFailure;

/**
 * Lightweight slot summary presented on the Title Screen and Save Browser without
 * hydrating the full world snapshot.
 */
export interface SaveSlotSummary {
  slotId: string;
  slotLabel: string;
  slotKind: SaveSlotKind;
  exists: boolean;
  corrupted: boolean;
  campaignId: string | null;
  schemaVersion: number;
  revision: number;
  savedAtUtc: string | null;
  heroName: string | null;
  heroRaceId: string | null;
  heroClassId: string | null;
  originId: string | null;
  level: number;
  difficultyId: string;
  regionId: string;
  regionName: string;
  dayCount: number;
  playTimeSeconds: number;
  goldGp: number;
  worldSeed: string;
  partySize: number;
  storageBackend: SaveStorageBackend;
  checksumVerified: boolean;
  backupAvailable?: boolean;
}

export interface SaveIntegrityReport {
  validJson: boolean;
  hasChecksum: boolean;
  checksumVerified: boolean;
  crc32Verified: boolean;
  tamperDetected: boolean;
  expectedChecksum: string | null;
  providedChecksum: string | null;
}

export interface SaveSlotManagerContract {
  save(envelope: SaveEnvelope, transactionId?: string): Promise<SaveResult>;
  load(slotId: string, campaignId?: string): Promise<{ ok: true; envelope: SaveEnvelope } | SaveResultFailure>;
  listSummaries(campaignId?: string): Promise<SaveSlotSummary[]>;
  getMostRecentValidSummary(): Promise<SaveSlotSummary | null>;
  verifyIntegrity(envelopeOrJson: SaveEnvelope | string): SaveIntegrityReport;
}
