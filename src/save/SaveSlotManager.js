/**
 * @file src/save/SaveSlotManager.js
 * WP-02-05 Multi-Campaign Atomic SaveSlotManager (Canonical V20, Contract Version 1).
 *
 * Implements SaveSlotManagerContract (src/contracts/Save.d.ts):
 * - Multi-campaign isolated slot architecture (`campaignId` namespacing) so starting
 *   Campaign B NEVER overwrites Campaign A's initial, manual, autosave, or quicksave slots.
 * - Supports `initial`, manual (`slot_1..3` + custom), 3 rotating autosaves
 *   (`autosave_1..3`), and 2 rotating quicksaves (`quicksave_1..2`) per campaign.
 * - Serializes concurrent writes to the same slot, enforces monotonic `revision`
 *   numbers (rejecting stale overwrites with `REVISION_CONFLICT`), and supports
 *   idempotent retries via `transactionId`.
 * - Integrates V1 -> V19 -> V20 step-by-step migration (`SaveMigrationRegistry`)
 *   with strict read-only protection for unsupported/future (>20) schema versions.
 * - Routes durable writes across Tauri native atomic disk IPC -> browser transactional
 *   IndexedDB (`IndexedDbSaveStore`) -> durable `localStorage` with `.bak` backup
 *   rotation, readback verification, and automatic `.bak` recovery on corrupted primary.
 * - NEVER reports false `ok: true` on storage, quota, serialization, or readback failures.
 */

import {
  CANONICAL_SAVE_SCHEMA_VERSION,
  validateSaveEnvelope,
} from '../contracts/validators.js';
import {
  classifyStorageError,
  signSavePayload,
  validateSavePayloadSerializability,
  validateSaveSchemaVersion,
  verifySavePayloadIntegrity,
} from './LegacySaveAdapter.js';
import {
  defaultSaveMigrationRegistry,
  inspectSaveVersion,
  SaveMigrationRegistry,
} from './SaveMigrationRegistry.js';
import { IndexedDbSaveStore } from './IndexedDbSaveStore.js';

export const INITIAL_SLOT_ID = 'initial';
export const MANUAL_SLOT_IDS = Object.freeze(['slot_1', 'slot_2', 'slot_3']);
export const AUTOSAVE_SLOT_IDS = Object.freeze(['autosave_1', 'autosave_2', 'autosave_3']);
export const QUICKSAVE_SLOT_IDS = Object.freeze(['quicksave_1', 'quicksave_2']);
export const CANONICAL_CAMPAIGN_SLOT_IDS = Object.freeze([
  INITIAL_SLOT_ID,
  ...MANUAL_SLOT_IDS,
  ...AUTOSAVE_SLOT_IDS,
  ...QUICKSAVE_SLOT_IDS,
]);
export const LEGACY_FLAT_SLOT_IDS = Object.freeze([
  'slot_1',
  'slot_2',
  'slot_3',
  'autosave',
  'quicksave',
]);

const DEFAULT_LOCAL_PREFIX = 'cinder_crown_v20_';
const LEGACY_V7_SLOT1_KEY = 'cinder_crown_v7_save_slot_1';
const LEGACY_V19_PREFIX = 'cinder_crown_v7_slot_';

const SLOT_LABELS_ZH = Object.freeze({
  initial: '开局初始卷宗',
  slot_1: '手动卷宗壹',
  slot_2: '手动卷宗贰',
  slot_3: '手动卷宗叁',
  autosave: '自动纪事卷宗',
  autosave_1: '自动纪事卷宗壹',
  autosave_2: '自动纪事卷宗贰',
  autosave_3: '自动纪事卷宗叁',
  quicksave: '速存纪事卷宗',
  quicksave_1: '速存纪事卷宗壹',
  quicksave_2: '速存纪事卷宗贰',
});

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isValidJsonObjectString(raw) {
  if (typeof raw !== 'string' || raw.trim().length === 0) return false;
  try {
    const parsed = JSON.parse(raw);
    return isPlainObject(parsed);
  } catch (_err) {
    return false;
  }
}

export function sanitizeCampaignId(campaignId) {
  const raw = String(campaignId ?? '').trim().toLowerCase();
  const cleaned = raw.replace(/[^a-z0-9_-]/g, '_').replace(/^[_-]+|[_-]+$/g, '').slice(0, 64);
  return cleaned || 'default_campaign';
}

export function sanitizeSaveSlotId(slotId) {
  const raw = String(slotId ?? 'slot_1').trim().toLowerCase();
  const cleaned = raw.replace(/[^a-z0-9_-]/g, '_').replace(/^[_-]+|[_-]+$/g, '').slice(0, 64);
  return cleaned || 'slot_1';
}

export function classifySlotKind(slotId) {
  const safe = sanitizeSaveSlotId(slotId);
  if (safe === INITIAL_SLOT_ID) return 'initial';
  if (safe === 'autosave' || safe.startsWith('autosave_')) return 'auto';
  if (safe === 'quicksave' || safe.startsWith('quicksave_')) return 'quick';
  return 'manual';
}

export function getCanonicalSlotLabel(slotId) {
  const safe = sanitizeSaveSlotId(slotId);
  return SLOT_LABELS_ZH[safe] || `卷宗 (${safe})`;
}

export function buildCampaignStorageKey(campaignId, slotId) {
  if (!campaignId) {
    return `legacy::${sanitizeSaveSlotId(slotId)}`;
  }
  return `campaign::${sanitizeCampaignId(campaignId)}::${sanitizeSaveSlotId(slotId)}`;
}

function parseCampaignStorageKey(storageKey) {
  if (typeof storageKey !== 'string') return null;
  if (storageKey.startsWith('campaign::')) {
    const parts = storageKey.split('::');
    if (parts.length === 3 && parts[1] && parts[2]) {
      return { campaignId: parts[1], slotId: parts[2], isLegacyFlat: false };
    }
  }
  if (storageKey.startsWith('legacy::')) {
    const parts = storageKey.split('::');
    if (parts.length === 2 && parts[1]) {
      return { campaignId: null, slotId: parts[1], isLegacyFlat: true };
    }
  }
  return null;
}

export function signSaveEnvelope(envelope) {
  return signSavePayload(envelope);
}

export function verifySaveEnvelopeIntegrity(envelopeOrJson) {
  return verifySavePayloadIntegrity(envelopeOrJson);
}

function makeFailure(code, message, extra = {}) {
  return {
    ok: false,
    code,
    errorCode: code,
    message,
    errorMessage: message,
    error: message,
    recoverable: Boolean(extra.recoverable),
    storageBackend: 'none',
    ...extra,
  };
}

let campaignUidCounter = 0;
function generateUniqueCampaignId(seed = '') {
  campaignUidCounter += 1;
  const seedSlug = String(seed || 'cinder')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .slice(0, 12) || 'cinder';
  return `camp_${seedSlug}_${Date.now().toString(36)}_${campaignUidCounter}`;
}

/* ============================================================================
 * CANONICAL MULTI-CAMPAIGN ATOMIC SAVE SLOT MANAGER
 * ========================================================================== */

export class SaveSlotManager {
  constructor(options = {}) {
    this.storagePrefix = options.storagePrefix || DEFAULT_LOCAL_PREFIX;
    this.legacyStoragePrefix = options.legacyStoragePrefix || LEGACY_V19_PREFIX;
    this.legacySlot1Key = options.legacySlot1Key || LEGACY_V7_SLOT1_KEY;
    this.allowMemoryFallback = options.allowMemoryFallback === true;
    this.useIndexedDb = options.useIndexedDb !== false;
    this.migrationRegistry =
      options.migrationRegistry instanceof SaveMigrationRegistry
        ? options.migrationRegistry
        : defaultSaveMigrationRegistry;

    // Optional injectable backends for Node / browser / Tauri environments
    this._injectedTauriInvoke =
      typeof options.tauriInvoke === 'function' ? options.tauriInvoke : null;
    this._injectedLocalStorage =
      options.localStorage !== undefined ? options.localStorage : undefined;

    if (options.indexedDbStore instanceof IndexedDbSaveStore) {
      this._idbStore = options.indexedDbStore;
    } else if (options.idbFactory !== undefined) {
      this._idbStore = new IndexedDbSaveStore({
        dbName: options.idbName,
        backupRingSize: options.backupRingSize ?? 2,
        idbFactory: options.idbFactory,
      });
    } else if (this.useIndexedDb) {
      this._idbStore = new IndexedDbSaveStore({
        dbName: options.idbName,
        backupRingSize: options.backupRingSize ?? 2,
      });
    } else {
      this._idbStore = null;
    }

    this._slotQueues = new Map(); // storageKey -> Promise tail (per-slot serialization)
    this._revisionTracker = new Map(); // storageKey -> highest committed revision
    this._transactionCache = new Map(); // `${storageKey}::${txId}` -> SaveResultSuccess
    this._autoSaveCursorByCampaign = new Map(); // campaignId -> next index in [0..2]
    this._quickSaveCursorByCampaign = new Map(); // campaignId -> next index in [0..1]
    this._memoryStore = new Map(); // only used if allowMemoryFallback === true
    this._memoryBackups = new Map();
    this.lastLoadError = null;
  }

  /* ------------------------------------------------------------------------
   * INTERNAL BACKEND RESOLUTION & SERIALIZATION QUEUE
   * ---------------------------------------------------------------------- */

  _enqueueSlotOp(storageKey, taskFn) {
    const prev = this._slotQueues.get(storageKey) || Promise.resolve();
    const run = prev.catch(() => {}).then(taskFn);
    const cleanup = run.finally(() => {
      if (this._slotQueues.get(storageKey) === cleanup) {
        this._slotQueues.delete(storageKey);
      }
    });
    this._slotQueues.set(storageKey, cleanup);
    return run;
  }

  _getTauriInvoke() {
    if (this._injectedTauriInvoke) return this._injectedTauriInvoke;
    if (typeof window === 'undefined') return null;
    const fn = window.__TAURI__?.core?.invoke || window.__TAURI_INTERNALS__?.invoke;
    return typeof fn === 'function' ? fn : null;
  }

  _getLocalStorageHandle() {
    if (this._injectedLocalStorage !== undefined) {
      return this._injectedLocalStorage;
    }
    try {
      if (
        typeof localStorage !== 'undefined' &&
        localStorage !== null &&
        typeof localStorage.getItem === 'function' &&
        typeof localStorage.setItem === 'function'
      ) {
        return localStorage;
      }
    } catch (err) {
      return { _accessError: err };
    }
    return null;
  }

  _isIndexedDbActive() {
    return Boolean(this._idbStore && this._idbStore.isAvailable());
  }

  _localStorageKey(storageKey) {
    return `${this.storagePrefix}${storageKey}`;
  }

  _localStorageBackupKey(storageKey) {
    return `${this.storagePrefix}${storageKey}.bak`;
  }

  /* ------------------------------------------------------------------------
   * RAW STORAGE READ / WRITE / BACKUP / LIST PRIMITIVES
   * ---------------------------------------------------------------------- */

  async _readRawPrimary(storageKey, campaignId, slotId) {
    const tauriInvoke = this._getTauriInvoke();
    if (tauriInvoke) {
      try {
        if (campaignId) {
          const res = await tauriInvoke('load_campaign_scoped_slot', {
            campaignId: sanitizeCampaignId(campaignId),
            slotName: sanitizeSaveSlotId(slotId),
          });
          if (res && typeof res === 'object' && typeof res.payloadJson === 'string') {
            return {
              ok: true,
              value: res.payloadJson,
              recoveredFromNativeBackup: Boolean(res.recoveredFromBackup),
              hasBackup: true,
              storageBackend: 'tauri_steam_cloud',
            };
          }
          if (res === null || res === undefined) {
            return { ok: true, value: null, hasBackup: false, storageBackend: 'tauri_steam_cloud' };
          }
        } else {
          const raw = await tauriInvoke('load_campaign_slot', {
            slotName: sanitizeSaveSlotId(slotId),
          });
          if (typeof raw === 'string') {
            return { ok: true, value: raw, hasBackup: false, storageBackend: 'tauri_steam_cloud' };
          }
          return { ok: true, value: null, hasBackup: false, storageBackend: 'tauri_steam_cloud' };
        }
      } catch (err) {
        return makeFailure(
          'ATOMIC_WRITE_FAILED',
          `Tauri native read failed: ${err?.message || String(err)}`,
          { recoverable: true, value: null, hasBackup: false }
        );
      }
    }

    if (this._isIndexedDbActive()) {
      return this._idbStore.readRecord(storageKey);
    }

    const ls = this._getLocalStorageHandle();
    if (ls && !ls._accessError) {
      try {
        let value = ls.getItem(this._localStorageKey(storageKey));
        const bak = ls.getItem(this._localStorageBackupKey(storageKey));
        // Read-only legacy V19/V7 fallback when campaignId is omitted and V20 key is absent
        if (value === null && !campaignId) {
          const safeSlot = sanitizeSaveSlotId(slotId);
          const v19Val = ls.getItem(`${this.legacyStoragePrefix}${safeSlot}`);
          if (v19Val !== null) {
            value = v19Val;
          } else if (safeSlot === 'slot_1') {
            const v7Val = ls.getItem(this.legacySlot1Key);
            if (v7Val !== null) value = v7Val;
          }
        }
        return {
          ok: true,
          value,
          hasBackup: typeof bak === 'string' && bak.length > 0,
          storageBackend: 'localStorage',
        };
      } catch (err) {
        return {
          ...classifyStorageError(err, 'STORAGE_UNAVAILABLE'),
          storageBackend: 'none',
          value: null,
          hasBackup: false,
        };
      }
    }

    if (ls && ls._accessError) {
      return {
        ...classifyStorageError(ls._accessError, 'STORAGE_UNAVAILABLE'),
        storageBackend: 'none',
        value: null,
        hasBackup: false,
      };
    }

    if (this.allowMemoryFallback) {
      const value = this._memoryStore.has(storageKey) ? this._memoryStore.get(storageKey) : null;
      return {
        ok: true,
        value,
        hasBackup: this._memoryBackups.has(storageKey),
        storageBackend: 'memory',
      };
    }

    return makeFailure(
      'STORAGE_UNAVAILABLE',
      'No durable save storage backend (Tauri, IndexedDB, or localStorage) is available',
      { recoverable: false, value: null, hasBackup: false }
    );
  }

  async _readRawBackup(storageKey, ringIndex = 0) {
    if (this._isIndexedDbActive()) {
      return this._idbStore.readBackupRecord(storageKey, ringIndex);
    }
    const ls = this._getLocalStorageHandle();
    if (ls && !ls._accessError) {
      try {
        const bakKey =
          ringIndex === 0
            ? this._localStorageBackupKey(storageKey)
            : `${this._localStorageBackupKey(storageKey)}.${ringIndex}`;
        const value = ls.getItem(bakKey);
        return { ok: true, value, storageBackend: 'localStorage' };
      } catch (err) {
        return { ...classifyStorageError(err, 'STORAGE_UNAVAILABLE'), value: null };
      }
    }
    if (this.allowMemoryFallback && ringIndex === 0) {
      return {
        ok: true,
        value: this._memoryBackups.has(storageKey) ? this._memoryBackups.get(storageKey) : null,
        storageBackend: 'memory',
      };
    }
    return { ok: true, value: null, storageBackend: 'none' };
  }

  async _writeRawAtomic(storageKey, campaignId, slotId, jsonStr, summary) {
    const tauriInvoke = this._getTauriInvoke();
    if (tauriInvoke) {
      try {
        const cmd = campaignId ? 'save_campaign_scoped_slot' : 'save_campaign_slot';
        const args = campaignId
          ? {
              campaignId: sanitizeCampaignId(campaignId),
              slotName: sanitizeSaveSlotId(slotId),
              payloadJson: jsonStr,
            }
          : {
              slotName: sanitizeSaveSlotId(slotId),
              payloadJson: jsonStr,
            };
        const nativeRes = await tauriInvoke(cmd, args);
        const isOk =
          (nativeRes &&
            typeof nativeRes === 'object' &&
            nativeRes.ok !== false &&
            (nativeRes.path || nativeRes.saved || nativeRes.ok === true)) ||
          (typeof nativeRes === 'string' && nativeRes.trim().length > 0);
        if (isOk) {
          return {
            ok: true,
            storageBackend: 'tauri_steam_cloud',
            nativePath: typeof nativeRes === 'string' ? nativeRes : nativeRes.path || null,
            backupRotated: Boolean(nativeRes && typeof nativeRes === 'object' && nativeRes.backupRotated),
          };
        }
        return makeFailure(
          'ATOMIC_WRITE_FAILED',
          (nativeRes && typeof nativeRes === 'object' && (nativeRes.error || nativeRes.message)) ||
            `Tauri command "${cmd}" returned empty/failed response`,
          { recoverable: true }
        );
      } catch (err) {
        return makeFailure(
          'ATOMIC_WRITE_FAILED',
          `Tauri atomic disk save failed: ${err?.message || String(err)}`,
          { recoverable: true }
        );
      }
    }

    if (this._isIndexedDbActive()) {
      return this._idbStore.writeRecord(storageKey, jsonStr, {
        campaignId,
        slotId,
        summary,
      });
    }

    const ls = this._getLocalStorageHandle();
    if (ls && !ls._accessError) {
      const primaryKey = this._localStorageKey(storageKey);
      const bakKey = this._localStorageBackupKey(storageKey);
      let previousValid = null;
      let backupRotated = false;
      try {
        const existing = ls.getItem(primaryKey);
        if (isValidJsonObjectString(existing)) {
          previousValid = existing;
        }
      } catch (_err) {
        // Best-effort pre-read
      }

      // Write primary first with rollback on readback failure
      try {
        ls.setItem(primaryKey, jsonStr);
      } catch (err) {
        return { ...classifyStorageError(err, 'ATOMIC_WRITE_FAILED'), storageBackend: 'none' };
      }

      // Mandatory readback verification
      try {
        const readback = ls.getItem(primaryKey);
        if (readback !== jsonStr) {
          try {
            if (previousValid !== null) {
              ls.setItem(primaryKey, previousValid);
            } else if (typeof ls.removeItem === 'function') {
              ls.removeItem(primaryKey);
            }
          } catch (_rbErr) {
            // Best-effort rollback
          }
          return makeFailure(
            'READBACK_VERIFICATION_FAILED',
            `localStorage readback verification failed for "${storageKey}"`,
            { recoverable: true }
          );
        }
      } catch (err) {
        return {
          ...classifyStorageError(err, 'READBACK_VERIFICATION_FAILED'),
          storageBackend: 'none',
        };
      }

      // Rotate previous valid save into `.bak` after primary verification
      if (previousValid !== null) {
        try {
          ls.setItem(bakKey, previousValid);
          backupRotated = true;
        } catch (_bakErr) {
          // Primary save is already verified; backup rotation failure shouldn't invalidate primary
        }
      }

      return {
        ok: true,
        storageBackend: 'localStorage',
        nativePath: null,
        backupRotated,
      };
    }

    if (ls && ls._accessError) {
      return { ...classifyStorageError(ls._accessError, 'STORAGE_UNAVAILABLE'), storageBackend: 'none' };
    }

    if (this.allowMemoryFallback) {
      const prev = this._memoryStore.get(storageKey);
      let backupRotated = false;
      if (isValidJsonObjectString(prev)) {
        this._memoryBackups.set(storageKey, prev);
        backupRotated = true;
      }
      this._memoryStore.set(storageKey, jsonStr);
      return {
        ok: true,
        storageBackend: 'memory',
        ephemeralMemoryOnly: true,
        storageWarning: 'Persisted to ephemeral in-memory fallback (allowMemoryFallback=true)',
        nativePath: null,
        backupRotated,
      };
    }

    return makeFailure(
      'STORAGE_UNAVAILABLE',
      'No durable save storage backend (Tauri, IndexedDB, or localStorage) is available',
      { recoverable: false }
    );
  }

  /* ------------------------------------------------------------------------
   * SUMMARY EXTRACTION & INTEGRITY VERIFICATION
   * ---------------------------------------------------------------------- */

  verifyIntegrity(envelopeOrJson) {
    return verifySavePayloadIntegrity(envelopeOrJson);
  }

  _buildSummaryFromEnvelope(envelope, slotId, campaignId, storageBackend, extra = {}) {
    const safeSlot = sanitizeSaveSlotId(slotId);
    const safeCampaign = campaignId ? sanitizeCampaignId(campaignId) : envelope?.campaignId || null;
    if (!envelope || typeof envelope !== 'object') {
      return {
        slotId: safeSlot,
        slotLabel: getCanonicalSlotLabel(safeSlot),
        slotKind: classifySlotKind(safeSlot),
        exists: Boolean(extra.exists),
        corrupted: Boolean(extra.corrupted),
        campaignId: safeCampaign,
        schemaVersion: extra.schemaVersion ?? 0,
        revision: 0,
        savedAtUtc: null,
        heroName: null,
        heroRaceId: null,
        heroClassId: null,
        originId: null,
        level: 0,
        difficultyId: 'balanced',
        regionId: '',
        regionName: '',
        dayCount: 0,
        playTimeSeconds: 0,
        goldGp: 0,
        worldSeed: '',
        partySize: 0,
        storageBackend: extra.exists ? storageBackend : 'none',
        checksumVerified: false,
        backupAvailable: Boolean(extra.backupAvailable),
        ...(extra.errorCode ? { errorCode: extra.errorCode } : {}),
        ...(extra.errorMessage ? { errorMessage: extra.errorMessage } : {}),
      };
    }

    const metaDay = envelope.extensions?._v19Meta?.dayCount;
    const dayCount =
      metaDay !== undefined && Number.isFinite(Number(metaDay))
        ? Math.max(0, Math.floor(Number(metaDay)))
        : Math.max(0, Math.floor(Number(envelope.clock?.epochDay ?? 0)) + 1);

    return {
      slotId: safeSlot,
      slotLabel: getCanonicalSlotLabel(safeSlot),
      slotKind: classifySlotKind(safeSlot),
      exists: true,
      corrupted: Boolean(extra.corrupted),
      campaignId: safeCampaign || envelope.campaignId || null,
      schemaVersion: Number(envelope.schemaVersion ?? CANONICAL_SAVE_SCHEMA_VERSION),
      revision: Number(envelope.revision ?? 0),
      savedAtUtc: envelope.savedAtUtc || null,
      heroName: envelope.character?.name ?? null,
      heroRaceId: envelope.character?.raceId ?? null,
      heroClassId: envelope.character?.classId ?? null,
      originId: envelope.character?.originId ?? null,
      level: Number(envelope.character?.level ?? 1),
      difficultyId: String(envelope.world?.difficultyId || 'balanced'),
      regionId: String(envelope.world?.regionId || 'anchor_mill_gorge'),
      regionName: String(envelope.world?.regionName || '碎石水车峡谷驿'),
      dayCount,
      playTimeSeconds: Math.max(0, Number(envelope.clock?.totalGameSeconds ?? 0)),
      goldGp: Math.max(0, Number(envelope.character?.goldGp ?? 0)),
      worldSeed: String(envelope.world?.seed || ''),
      partySize: 1 + (Array.isArray(envelope.party) ? envelope.party.length : 0),
      storageBackend,
      checksumVerified: extra.checksumVerified !== false,
      backupAvailable: Boolean(extra.backupAvailable),
    };
  }

  _parseAndValidateRawJson(rawJson, expectedSlotId, expectedCampaignId, options = {}) {
    if (typeof rawJson !== 'string' || rawJson.trim().length === 0) {
      return makeFailure('CORRUPTED_JSON', 'Stored save payload is empty', { recoverable: false });
    }

    let parsed;
    try {
      parsed = JSON.parse(rawJson);
    } catch (err) {
      return makeFailure(
        'CORRUPTED_JSON',
        `Save JSON syntax parse failed: ${err?.message || String(err)}`,
        { recoverable: false }
      );
    }

    if (!isPlainObject(parsed)) {
      return makeFailure('CORRUPTED_JSON', 'Save JSON root must be a plain object', {
        recoverable: false,
      });
    }

    // 1. Check schema version FIRST so future/unknown versions are NEVER downgraded or treated as mere corruption
    const verCheck = inspectSaveVersion(parsed, {
      maxVersion: CANONICAL_SAVE_SCHEMA_VERSION,
    });
    if (!verCheck.ok) {
      return makeFailure(verCheck.code, verCheck.message, {
        recoverable: false,
        readOnlyProtected: true,
        detectedVersion: verCheck.detectedVersion,
      });
    }

    // 2. Verify FNV-1a + CRC32 checksum integrity BEFORE migration
    const integrity = this.verifyIntegrity(parsed);
    if (integrity.tamperDetected && options.allowTampered !== true) {
      return makeFailure(
        'CHECKSUM_MISMATCH',
        'Save checksum/CRC32 integrity verification failed (data corrupted or tampered)',
        {
          recoverable: false,
          tamperDetected: true,
          checksumVerified: false,
          expectedChecksum: integrity.expectedChecksum,
          providedChecksum: integrity.providedChecksum,
        }
      );
    }

    // 3. Migrate V1..V19 -> V20 via deterministic SaveMigrationRegistry (read-only on original)
    const migRes = this.migrationRegistry.migrateSaveEnvelope(parsed, {
      campaignId: expectedCampaignId || parsed.campaignId,
      slotId: expectedSlotId || parsed.slotId,
    });
    if (!migRes.ok) {
      return makeFailure(migRes.code, migRes.message, {
        recoverable: false,
        readOnlyProtected: true,
        failedAtVersion: migRes.failedAtVersion,
        errors: migRes.errors,
      });
    }

    return {
      ok: true,
      envelope: migRes.envelope,
      checksumVerified: integrity.checksumVerified,
      migratedFromVersion: migRes.sourceVersion,
      migratedFromLegacy: migRes.migratedFromLegacy,
      appliedMigrationSteps: migRes.appliedSteps,
      conflicts: migRes.conflicts,
    };
  }

  /* ------------------------------------------------------------------------
   * PUBLIC CONTRACT API (SaveSlotManagerContract)
   * ---------------------------------------------------------------------- */

  /**
   * Atomically validates, signs, and persists a canonical SaveEnvelope (or legacy V1-V19
   * payload migrated cleanly to V20) with per-slot serialization, monotonic revision
   * enforcement, `.bak` backup rotation, and readback verification.
   */
  async save(envelopeInput, transactionId = undefined, options = {}) {
    if (!isPlainObject(envelopeInput)) {
      return makeFailure('VALIDATION_FAILED', 'Save input must be a plain object');
    }

    // Pre-validate serializability before enqueueing or touching storage
    const serialCheck = validateSavePayloadSerializability(envelopeInput);
    if (!serialCheck.ok) {
      return makeFailure(serialCheck.code || 'VALIDATION_FAILED', serialCheck.message, {
        reason: serialCheck.reason,
        path: serialCheck.path,
      });
    }

    // Reject future (> 20) or invalid versions loudly before touching storage
    const verCheck = validateSaveSchemaVersion(envelopeInput, {
      minVersion: 1,
      maxVersion: CANONICAL_SAVE_SCHEMA_VERSION,
    });
    if (!verCheck.ok) {
      return makeFailure(verCheck.code, verCheck.message, {
        readOnlyProtected: true,
        detectedVersion: verCheck.detectedVersion,
      });
    }

    const campaignId = sanitizeCampaignId(options.campaignId ?? envelopeInput.campaignId ?? 'default_campaign');
    const slotId = sanitizeSaveSlotId(options.slotId ?? envelopeInput.slotId ?? 'slot_1');
    const storageKey = buildCampaignStorageKey(campaignId, slotId);

    return this._enqueueSlotOp(storageKey, async () => {
      // 1. Idempotent transactionId check (prevents duplicate writes on explicit retry)
      if (typeof transactionId === 'string' && transactionId.trim().length > 0) {
        const txKey = `${storageKey}::${transactionId.trim()}`;
        if (this._transactionCache.has(txKey)) {
          return {
            ...this._transactionCache.get(txKey),
            idempotentReplay: true,
          };
        }
      }

      // 2. Inspect existing slot for future-schema protection and monotonic revision check
      let existingRevision = this._revisionTracker.has(storageKey)
        ? this._revisionTracker.get(storageKey)
        : null;

      const existingRead = await this._readRawPrimary(storageKey, campaignId, slotId);
      if (existingRead.ok && typeof existingRead.value === 'string' && existingRead.value.trim().length > 0) {
        try {
          const existingParsed = JSON.parse(existingRead.value);
          if (isPlainObject(existingParsed)) {
            const existingVer = validateSaveSchemaVersion(existingParsed, {
              minVersion: 1,
              maxVersion: CANONICAL_SAVE_SCHEMA_VERSION,
            });
            if (!existingVer.ok && existingVer.code === 'FUTURE_SCHEMA_VERSION') {
              return makeFailure(
                'FUTURE_SCHEMA_VERSION',
                `Slot "${campaignId}/${slotId}" holds newer schemaVersion (${existingVer.detectedVersion}); refusing downgrade-overwrite`,
                {
                  slotId,
                  campaignId,
                  readOnlyProtected: true,
                  detectedVersion: existingVer.detectedVersion,
                }
              );
            }
            if (Number.isInteger(existingParsed.revision) && existingParsed.revision >= 0) {
              existingRevision =
                existingRevision === null
                  ? existingParsed.revision
                  : Math.max(existingRevision, existingParsed.revision);
            }
          }
        } catch (_err) {
          // Existing primary is corrupted JSON; safe to replace (`.bak` is preserved untouched)
        }
      }

      // 3. Migrate/normalize payload into canonical V20 SaveEnvelope
      const autoIncrement = options.autoIncrementRevision === true;
      const requestedRevision = Number.isInteger(envelopeInput.revision)
        ? envelopeInput.revision
        : null;

      let resolvedRevision;
      if (existingRevision !== null) {
        if (autoIncrement) {
          resolvedRevision = Math.max(existingRevision + 1, requestedRevision ?? 1);
        } else {
          const attemptRev = requestedRevision ?? 0;
          if (attemptRev <= existingRevision) {
            return makeFailure(
              'REVISION_CONFLICT',
              `Refusing stale revision ${attemptRev} for "${campaignId}/${slotId}" (current committed revision is ${existingRevision})`,
              {
                recoverable: true,
                slotId,
                campaignId,
                currentRevision: existingRevision,
                attemptedRevision: attemptRev,
              }
            );
          }
          resolvedRevision = attemptRev;
        }
      } else {
        resolvedRevision = requestedRevision !== null ? Math.max(0, requestedRevision) : 1;
      }

      const migrationRes = this.migrationRegistry.migrateSaveEnvelope(envelopeInput, {
        campaignId,
        slotId,
        revision: resolvedRevision,
        gameVersion: options.gameVersion,
      });
      if (!migrationRes.ok) {
        return makeFailure(migrationRes.code, migrationRes.message, {
          slotId,
          campaignId,
          readOnlyProtected: true,
          errors: migrationRes.errors,
        });
      }

      const candidateEnvelope = {
        ...migrationRes.envelope,
        campaignId,
        slotId,
        revision: resolvedRevision,
        savedAtUtc:
          options.savedAtUtc ||
          migrationRes.envelope.savedAtUtc ||
          new Date().toISOString(),
      };

      const signedEnvelope = signSavePayload(candidateEnvelope);

      // 4. Final canonical contract validation BEFORE writing to durable storage
      const contractValidation = validateSaveEnvelope(signedEnvelope);
      if (!contractValidation.ok) {
        return makeFailure(
          'VALIDATION_FAILED',
          `SaveEnvelope failed contract validation: ${contractValidation.errors.map((e) => `${e.path}: ${e.code}`).join('; ')}`,
          {
            slotId,
            campaignId,
            errors: contractValidation.errors,
          }
        );
      }

      let jsonStr;
      try {
        jsonStr = JSON.stringify(signedEnvelope);
      } catch (err) {
        return makeFailure(
          'VALIDATION_FAILED',
          `Failed to serialize canonical SaveEnvelope: ${err?.message || String(err)}`,
          { slotId, campaignId }
        );
      }

      const summary = this._buildSummaryFromEnvelope(
        signedEnvelope,
        slotId,
        campaignId,
        this._getTauriInvoke()
          ? 'tauri_steam_cloud'
          : this._isIndexedDbActive()
            ? 'indexeddb'
            : 'localStorage',
        { checksumVerified: true, backupAvailable: existingRevision !== null }
      );

      // 5. Atomic durable write + backup rotation + readback verification
      const writeRes = await this._writeRawAtomic(
        storageKey,
        campaignId,
        slotId,
        jsonStr,
        summary
      );
      if (!writeRes.ok) {
        return {
          ...writeRes,
          slotId,
          campaignId,
        };
      }

      this._revisionTracker.set(storageKey, resolvedRevision);
      summary.storageBackend = writeRes.storageBackend;
      summary.backupAvailable = Boolean(writeRes.backupRotated || existingRevision !== null);

      const successResult = {
        ok: true,
        slotId,
        campaignId,
        revision: resolvedRevision,
        checksum: signedEnvelope.checksum,
        crc32Signature: signedEnvelope.crc32Signature,
        storageBackend: writeRes.storageBackend,
        nativePath: writeRes.nativePath ?? null,
        backupRotated: Boolean(writeRes.backupRotated),
        ...(writeRes.ephemeralMemoryOnly ? { ephemeralMemoryOnly: true } : {}),
        ...(writeRes.storageWarning ? { storageWarning: writeRes.storageWarning } : {}),
        summary,
        envelope: signedEnvelope,
      };

      if (typeof transactionId === 'string' && transactionId.trim().length > 0) {
        this._transactionCache.set(`${storageKey}::${transactionId.trim()}`, successResult);
      }

      return successResult;
    });
  }

  /**
   * Loads and validates a save slot (campaign-scoped or legacy flat).
   * Automatically recovers from `.bak` backup if primary is corrupted JSON or fails
   * checksum verification, while strictly protecting future (>20) and unsupported
   * schema versions read-only without downgrade.
   */
  async load(slotId, campaignId = undefined, options = {}) {
    const safeSlot = sanitizeSaveSlotId(slotId);
    const safeCampaign = campaignId ? sanitizeCampaignId(campaignId) : null;
    const storageKey = buildCampaignStorageKey(safeCampaign, safeSlot);

    const primaryRead = await this._readRawPrimary(storageKey, safeCampaign, safeSlot);
    if (!primaryRead.ok) {
      const fail = {
        ...primaryRead,
        slotId: safeSlot,
        campaignId: safeCampaign,
      };
      this.lastLoadError = fail;
      return fail;
    }

    const tryBackupRecovery = async (primaryError) => {
      if (options.disableBackupRecovery === true) {
        return null;
      }
      const maxRingDepth = this._idbStore?.backupRingSize ?? 1;
      for (let ringIdx = 0; ringIdx < maxRingDepth; ringIdx += 1) {
        const bakRead = await this._readRawBackup(storageKey, ringIdx);
        if (!bakRead.ok || typeof bakRead.value !== 'string' || bakRead.value.trim().length === 0) {
          continue;
        }
        const parsedBak = this._parseAndValidateRawJson(
          bakRead.value,
          safeSlot,
          safeCampaign,
          options
        );
        if (parsedBak.ok) {
          this.lastLoadError = null;
          if (Number.isInteger(parsedBak.envelope.revision)) {
            this._revisionTracker.set(storageKey, parsedBak.envelope.revision);
          }
          return {
            ok: true,
            slotId: safeSlot,
            campaignId: parsedBak.envelope.campaignId,
            storageBackend: bakRead.storageBackend || primaryRead.storageBackend,
            checksumVerified: parsedBak.checksumVerified,
            recoveredFromBackup: true,
            backupRingIndex: ringIdx,
            primaryErrorCode: primaryError?.code || 'PRIMARY_MISSING',
            migratedFromVersion: parsedBak.migratedFromVersion,
            migratedFromLegacy: parsedBak.migratedFromLegacy,
            appliedMigrationSteps: parsedBak.appliedMigrationSteps,
            conflicts: parsedBak.conflicts,
            envelope: parsedBak.envelope,
          };
        }
      }
      return null;
    };

    if (primaryRead.value === null || primaryRead.value === undefined) {
      // If primary slot vanished but a valid .bak exists, recover gracefully
      const recovered = await tryBackupRecovery({ code: 'SLOT_NOT_FOUND' });
      if (recovered) return recovered;

      const fail = makeFailure(
        'SLOT_NOT_FOUND',
        `Save slot "${safeCampaign ? `${safeCampaign}/` : ''}${safeSlot}" does not exist`,
        {
          recoverable: true,
          slotId: safeSlot,
          campaignId: safeCampaign,
          storageBackend: primaryRead.storageBackend,
        }
      );
      this.lastLoadError = fail;
      return fail;
    }

    const primaryParsed = this._parseAndValidateRawJson(
      primaryRead.value,
      safeSlot,
      safeCampaign,
      options
    );

    if (primaryParsed.ok) {
      this.lastLoadError = null;
      if (Number.isInteger(primaryParsed.envelope.revision)) {
        this._revisionTracker.set(storageKey, primaryParsed.envelope.revision);
      }
      return {
        ok: true,
        slotId: safeSlot,
        campaignId: primaryParsed.envelope.campaignId,
        storageBackend: primaryRead.storageBackend,
        checksumVerified: primaryParsed.checksumVerified,
        recoveredFromBackup: Boolean(primaryRead.recoveredFromNativeBackup),
        migratedFromVersion: primaryParsed.migratedFromVersion,
        migratedFromLegacy: primaryParsed.migratedFromLegacy,
        appliedMigrationSteps: primaryParsed.appliedMigrationSteps,
        conflicts: primaryParsed.conflicts,
        envelope: primaryParsed.envelope,
      };
    }

    // NEVER silently downgrade future or unsupported schema versions by falling back to older .bak!
    if (
      primaryParsed.code === 'FUTURE_SCHEMA_VERSION' ||
      primaryParsed.code === 'UNSUPPORTED_SAVE_VERSION'
    ) {
      const fail = {
        ...primaryParsed,
        slotId: safeSlot,
        campaignId: safeCampaign,
        storageBackend: primaryRead.storageBackend,
        readOnlyProtected: true,
      };
      this.lastLoadError = fail;
      return fail;
    }

    // Corrupted JSON or tampered/corrupted checksum -> attempt automatic recovery from .bak!
    if (
      primaryParsed.code === 'CORRUPTED_JSON' ||
      primaryParsed.code === 'CHECKSUM_MISMATCH'
    ) {
      const recovered = await tryBackupRecovery(primaryParsed);
      if (recovered) {
        return recovered;
      }
    }

    const fail = {
      ...primaryParsed,
      slotId: safeSlot,
      campaignId: safeCampaign,
      storageBackend: primaryRead.storageBackend,
      backupAttempted: true,
    };
    this.lastLoadError = fail;
    return fail;
  }

  /**
   * Lists lightweight SaveSlotSummary records for a specific campaign (or across
   * all stored campaigns when `campaignId` is omitted).
   */
  async listSummaries(campaignId = undefined) {
    const targetCampaign = campaignId ? sanitizeCampaignId(campaignId) : null;
    const tauriInvoke = this._getTauriInvoke();
    const summaries = [];

    if (tauriInvoke) {
      try {
        const nativeList = await tauriInvoke('list_campaign_scoped_slots', {
          campaignId: targetCampaign,
        });
        if (Array.isArray(nativeList)) {
          for (const item of nativeList) {
            if (!item || !item.slotName) continue;
            const slotId = sanitizeSaveSlotId(item.slotName);
            summaries.push({
              slotId,
              slotLabel: getCanonicalSlotLabel(slotId),
              slotKind: classifySlotKind(slotId),
              exists: Boolean(item.exists),
              corrupted: Boolean(item.corrupted),
              campaignId: item.campaignId || targetCampaign || null,
              schemaVersion: Number(item.schemaVersion || 0),
              revision: Number(item.revision || 0),
              savedAtUtc: item.savedAtUtc || (item.savedAt ? new Date(Number(item.savedAt)).toISOString() : null),
              heroName: item.heroName || null,
              heroRaceId: item.heroRaceId || null,
              heroClassId: item.heroClass || null,
              originId: item.originId || null,
              level: Number(item.level || 0),
              difficultyId: item.difficultyId || 'balanced',
              regionId: item.regionId || '',
              regionName: item.regionName || '',
              dayCount: Number(item.dayCount || 0),
              playTimeSeconds: Number(item.playTimeSeconds || 0),
              goldGp: Number(item.gold ?? 0),
              worldSeed: String(item.worldSeed || ''),
              partySize: Number(item.partySize || (item.exists ? 1 : 0)),
              storageBackend: item.exists ? 'tauri_steam_cloud' : 'none',
              checksumVerified: !item.corrupted,
              backupAvailable: Boolean(item.backupAvailable),
            });
          }
          return summaries;
        }
      } catch (_err) {
        // Fall through to empty list on native error
      }
      return summaries;
    }

    const rawEntries = new Map(); // storageKey -> { value, hasBackup, backend }
    let activeBackend = 'none';

    if (this._isIndexedDbActive()) {
      activeBackend = 'indexeddb';
      const prefix = targetCampaign ? `campaign::${targetCampaign}::` : '';
      const listed = await this._idbStore.listRecords(prefix);
      if (listed.ok) {
        for (const rec of listed.records) {
          rawEntries.set(rec.key, {
            value: rec.value,
            hasBackup: rec.hasBackup,
            backend: 'indexeddb',
          });
        }
      }
    } else {
      const ls = this._getLocalStorageHandle();
      if (ls && !ls._accessError && typeof ls.length === 'number' && typeof ls.key === 'function') {
        activeBackend = 'localStorage';
        const fullPrefix = targetCampaign
          ? `${this.storagePrefix}campaign::${targetCampaign}::`
          : this.storagePrefix;
        for (let i = 0; i < ls.length; i += 1) {
          const fullKey = ls.key(i);
          if (!fullKey || !fullKey.startsWith(fullPrefix) || fullKey.endsWith('.bak') || /\.bak\.\d+$/.test(fullKey)) {
            continue;
          }
          const storageKey = fullKey.slice(this.storagePrefix.length);
          const value = ls.getItem(fullKey);
          const bak = ls.getItem(`${fullKey}.bak`);
          rawEntries.set(storageKey, {
            value,
            hasBackup: typeof bak === 'string' && bak.length > 0,
            backend: 'localStorage',
          });
        }
      } else if (this.allowMemoryFallback) {
        activeBackend = 'memory';
        const prefix = targetCampaign ? `campaign::${targetCampaign}::` : '';
        for (const [k, v] of this._memoryStore.entries()) {
          if (!k.startsWith(prefix)) continue;
          rawEntries.set(k, {
            value: v,
            hasBackup: this._memoryBackups.has(k),
            backend: 'memory',
          });
        }
      }
    }

    // If a specific campaignId was requested, always include canonical slots in deterministic order
    if (targetCampaign) {
      const slotSet = new Set(CANONICAL_CAMPAIGN_SLOT_IDS);
      for (const key of rawEntries.keys()) {
        const parsedKey = parseCampaignStorageKey(key);
        if (parsedKey && parsedKey.campaignId === targetCampaign) {
          slotSet.add(parsedKey.slotId);
        }
      }
      for (const slotId of slotSet) {
        const storageKey = buildCampaignStorageKey(targetCampaign, slotId);
        const entry = rawEntries.get(storageKey);
        if (!entry || entry.value === null || entry.value === undefined) {
          summaries.push(
            this._buildSummaryFromEnvelope(null, slotId, targetCampaign, activeBackend, {
              exists: false,
              corrupted: false,
              backupAvailable: Boolean(entry?.hasBackup),
            })
          );
          continue;
        }
        const probed = this._parseAndValidateRawJson(entry.value, slotId, targetCampaign);
        if (probed.ok) {
          summaries.push(
            this._buildSummaryFromEnvelope(probed.envelope, slotId, targetCampaign, entry.backend, {
              corrupted: false,
              checksumVerified: probed.checksumVerified,
              backupAvailable: entry.hasBackup,
            })
          );
        } else {
          summaries.push(
            this._buildSummaryFromEnvelope(null, slotId, targetCampaign, entry.backend, {
              exists: true,
              corrupted: true,
              backupAvailable: entry.hasBackup,
              errorCode: probed.code,
              errorMessage: probed.message,
            })
          );
        }
      }
      return summaries;
    }

    // All campaigns mode: iterate every persisted storage entry
    for (const [storageKey, entry] of rawEntries.entries()) {
      const parsedKey = parseCampaignStorageKey(storageKey);
      if (!parsedKey) continue;
      const probed = this._parseAndValidateRawJson(
        entry.value,
        parsedKey.slotId,
        parsedKey.campaignId
      );
      if (probed.ok) {
        summaries.push(
          this._buildSummaryFromEnvelope(
            probed.envelope,
            parsedKey.slotId,
            parsedKey.campaignId,
            entry.backend,
            {
              corrupted: false,
              checksumVerified: probed.checksumVerified,
              backupAvailable: entry.hasBackup,
            }
          )
        );
      } else {
        summaries.push(
          this._buildSummaryFromEnvelope(
            null,
            parsedKey.slotId,
            parsedKey.campaignId,
            entry.backend,
            {
              exists: true,
              corrupted: true,
              backupAvailable: entry.hasBackup,
              errorCode: probed.code,
              errorMessage: probed.message,
            }
          )
        );
      }
    }

    return summaries;
  }

  /**
   * Returns the most recent valid, readable save summary across all slots
   * (or within a specific campaign if `campaignId` is provided).
   * Never hardcodes lookup to a single `autosave` slot.
   */
  async getMostRecentValidSummary(campaignId = undefined) {
    const all = await this.listSummaries(campaignId);
    const valid = all.filter(
      (s) => s.exists && !s.corrupted && s.checksumVerified && s.savedAtUtc
    );
    if (valid.length === 0) return null;

    valid.sort((a, b) => {
      const ta = Date.parse(a.savedAtUtc) || 0;
      const tb = Date.parse(b.savedAtUtc) || 0;
      if (tb !== ta) return tb - ta;
      if (b.revision !== a.revision) return b.revision - a.revision;
      return a.slotId.localeCompare(b.slotId);
    });
    return valid[0];
  }

  /* ------------------------------------------------------------------------
   * MULTI-CAMPAIGN LIFECYCLE, ROTATING AUTOSAVE (3) & QUICKSAVE (2) HELPERS
   * ---------------------------------------------------------------------- */

  /**
   * Atomic new-campaign creation: allocates a unique isolated `campaignId` (unless
   * provided), saves the `initial` slot atomically without touching any other
   * campaign, and supports safe retry with the same `transactionId`.
   */
  async createCampaignInitialSave(initialStateOrEnvelope, options = {}) {
    if (!isPlainObject(initialStateOrEnvelope)) {
      return makeFailure('VALIDATION_FAILED', 'Initial campaign state must be a plain object');
    }
    const seed =
      initialStateOrEnvelope.world?.seed ||
      initialStateOrEnvelope.worldSeed ||
      initialStateOrEnvelope.seed ||
      'CINDER-7042-GORGE';
    const campaignId = sanitizeCampaignId(
      options.campaignId || initialStateOrEnvelope.campaignId || generateUniqueCampaignId(seed)
    );
    const txId = options.transactionId || `init_${campaignId}`;
    return this.save(
      {
        ...initialStateOrEnvelope,
        campaignId,
        slotId: INITIAL_SLOT_ID,
        revision: initialStateOrEnvelope.revision ?? 1,
      },
      txId,
      {
        ...options,
        campaignId,
        slotId: INITIAL_SLOT_ID,
        savedAtUtc: options.savedAtUtc || new Date().toISOString(),
      }
    );
  }

  async saveCampaignState(campaignId, slotId, stateOrEnvelope, options = {}) {
    const safeCampaign = sanitizeCampaignId(campaignId);
    const safeSlot = sanitizeSaveSlotId(slotId);
    return this.save(
      {
        ...stateOrEnvelope,
        campaignId: safeCampaign,
        slotId: safeSlot,
      },
      options.transactionId,
      {
        ...options,
        campaignId: safeCampaign,
        slotId: safeSlot,
        autoIncrementRevision: options.autoIncrementRevision !== false,
        savedAtUtc: options.savedAtUtc || new Date().toISOString(),
      }
    );
  }

  async _resolveNextRotatingSlot(campaignId, ringSlots, cursorMap) {
    const safeCampaign = sanitizeCampaignId(campaignId);
    if (cursorMap.has(safeCampaign)) {
      const idx = cursorMap.get(safeCampaign) % ringSlots.length;
      cursorMap.set(safeCampaign, (idx + 1) % ringSlots.length);
      return ringSlots[idx];
    }

    // Derive initial cursor deterministically from existing slots in storage
    const summaries = await this.listSummaries(safeCampaign);
    const bySlot = new Map(summaries.map((s) => [s.slotId, s]));
    for (let i = 0; i < ringSlots.length; i += 1) {
      const s = bySlot.get(ringSlots[i]);
      if (!s || !s.exists) {
        cursorMap.set(safeCampaign, (i + 1) % ringSlots.length);
        return ringSlots[i];
      }
    }

    // All slots populated -> pick oldest slot (earliest savedAtUtc / lowest revision)
    let oldestIdx = 0;
    let oldestTime = Infinity;
    for (let i = 0; i < ringSlots.length; i += 1) {
      const s = bySlot.get(ringSlots[i]);
      const ts = s?.savedAtUtc ? Date.parse(s.savedAtUtc) : 0;
      if (ts < oldestTime) {
        oldestTime = ts;
        oldestIdx = i;
      }
    }
    cursorMap.set(safeCampaign, (oldestIdx + 1) % ringSlots.length);
    return ringSlots[oldestIdx];
  }

  /**
   * Saves to the next rotating autosave slot (`autosave_1` -> `autosave_2` -> `autosave_3` -> `autosave_1`)
   * strictly isolated under `campaignId`.
   */
  async autoSave(campaignId, stateOrEnvelope, options = {}) {
    const safeCampaign = sanitizeCampaignId(campaignId);
    const nextSlotId = await this._resolveNextRotatingSlot(
      safeCampaign,
      AUTOSAVE_SLOT_IDS,
      this._autoSaveCursorByCampaign
    );
    return this.saveCampaignState(safeCampaign, nextSlotId, stateOrEnvelope, options);
  }

  /**
   * Saves to the next rotating quicksave slot (`quicksave_1` -> `quicksave_2` -> `quicksave_1`)
   * strictly isolated under `campaignId`.
   */
  async quickSave(campaignId, stateOrEnvelope, options = {}) {
    const safeCampaign = sanitizeCampaignId(campaignId);
    const nextSlotId = await this._resolveNextRotatingSlot(
      safeCampaign,
      QUICKSAVE_SLOT_IDS,
      this._quickSaveCursorByCampaign
    );
    return this.saveCampaignState(safeCampaign, nextSlotId, stateOrEnvelope, options);
  }

  /**
   * Loads the most recent valid quicksave (`quicksave_1..2`) for `campaignId`,
   * falling back to the most recent valid autosave (`autosave_1..3`) for that campaign.
   */
  async quickLoad(campaignId) {
    const safeCampaign = sanitizeCampaignId(campaignId);
    const summaries = await this.listSummaries(safeCampaign);

    const pickLatest = (slotIds) => {
      const candidates = summaries
        .filter((s) => slotIds.includes(s.slotId) && s.exists && !s.corrupted && s.checksumVerified)
        .sort((a, b) => {
          const ta = Date.parse(a.savedAtUtc || '') || 0;
          const tb = Date.parse(b.savedAtUtc || '') || 0;
          if (tb !== ta) return tb - ta;
          return b.revision - a.revision;
        });
      return candidates[0] || null;
    };

    const latestQuick = pickLatest(QUICKSAVE_SLOT_IDS);
    if (latestQuick) {
      return this.load(latestQuick.slotId, safeCampaign);
    }
    const latestAuto = pickLatest(AUTOSAVE_SLOT_IDS);
    if (latestAuto) {
      return this.load(latestAuto.slotId, safeCampaign);
    }
    return makeFailure(
      'SLOT_NOT_FOUND',
      `No valid quicksave or autosave found for campaign "${safeCampaign}"`,
      { recoverable: true, campaignId: safeCampaign }
    );
  }

  async deleteSlot(slotId, campaignId = undefined, options = {}) {
    const safeSlot = sanitizeSaveSlotId(slotId);
    const safeCampaign = campaignId ? sanitizeCampaignId(campaignId) : null;
    const storageKey = buildCampaignStorageKey(safeCampaign, safeSlot);

    return this._enqueueSlotOp(storageKey, async () => {
      const deleteBackup = options.deleteBackup === true;
      const tauriInvoke = this._getTauriInvoke();
      if (tauriInvoke) {
        try {
          if (safeCampaign) {
            await tauriInvoke('delete_campaign_scoped_slot', {
              campaignId: safeCampaign,
              slotName: safeSlot,
              deleteBackup,
            });
          } else {
            await tauriInvoke('delete_campaign_slot', { slotName: safeSlot });
          }
          this._revisionTracker.delete(storageKey);
          return { ok: true, slotId: safeSlot, campaignId: safeCampaign };
        } catch (err) {
          return makeFailure(
            'ATOMIC_WRITE_FAILED',
            `Tauri delete failed: ${err?.message || String(err)}`,
            { recoverable: true, slotId: safeSlot, campaignId: safeCampaign }
          );
        }
      }

      if (this._isIndexedDbActive()) {
        const res = await this._idbStore.deleteRecord(storageKey, { deleteBackup });
        if (res.ok) this._revisionTracker.delete(storageKey);
        return { ...res, slotId: safeSlot, campaignId: safeCampaign };
      }

      const ls = this._getLocalStorageHandle();
      if (ls && !ls._accessError) {
        try {
          ls.removeItem?.(this._localStorageKey(storageKey));
          if (deleteBackup) {
            ls.removeItem?.(this._localStorageBackupKey(storageKey));
          }
          this._revisionTracker.delete(storageKey);
          return { ok: true, slotId: safeSlot, campaignId: safeCampaign };
        } catch (err) {
          return { ...classifyStorageError(err, 'ATOMIC_WRITE_FAILED'), slotId: safeSlot };
        }
      }

      if (this.allowMemoryFallback) {
        this._memoryStore.delete(storageKey);
        if (deleteBackup) this._memoryBackups.delete(storageKey);
        this._revisionTracker.delete(storageKey);
        return { ok: true, slotId: safeSlot, campaignId: safeCampaign };
      }

      return makeFailure('STORAGE_UNAVAILABLE', 'No durable storage backend available for delete', {
        slotId: safeSlot,
        campaignId: safeCampaign,
      });
    });
  }

  async listCampaignIds() {
    const all = await this.listSummaries();
    const ids = new Set();
    for (const s of all) {
      if (s.exists && s.campaignId) ids.add(s.campaignId);
    }
    return Array.from(ids).sort();
  }

  close() {
    if (this._idbStore) {
      this._idbStore.close();
    }
  }
}

export function createSaveSlotManager(options = {}) {
  return new SaveSlotManager(options);
}
