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
  computeFnv1aChecksum,
  scrubForbiddenAffinityKeysDeep,
  signSavePayload,
  validateSavePayloadSerializability,
  validateSaveSchemaVersion,
  verifySavePayloadIntegrity,
} from './LegacySaveAdapter.js';
import {
  computeDeterministicPortableHash,
  preserveHiddenFortune,
  sanitizePortableIdentifier,
} from './PortableSaveMigration.js';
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

/* --------------------------------------------------------------------------
 * A8-02 / A8-03 UNIFIED PORTABLE STORAGE KEY BUILDERS
 * (Strict `portable::` namespace is ignored by legacy `parseCampaignStorageKey`)
 * ------------------------------------------------------------------------ */

export const PORTABLE_KEY_PREFIX = 'portable::';
const TAURI_PORTABLE_CAMPAIGN_ID = 'portable_records';

export function buildPortableProfileKey(profileId) {
  return `${PORTABLE_KEY_PREFIX}profile::${sanitizePortableIdentifier(profileId, 'prof_default')}`;
}

export function buildPortablePassportKey(passportId) {
  return `${PORTABLE_KEY_PREFIX}passport::${sanitizePortableIdentifier(passportId, 'pass_default')}`;
}

export function buildPortableWorldKey(worldId) {
  return `${PORTABLE_KEY_PREFIX}world::${sanitizePortableIdentifier(worldId, 'world_default')}`;
}

export function buildDualSliceManifestKey(slotKey) {
  return `${PORTABLE_KEY_PREFIX}dual_manifest::${sanitizePortableIdentifier(slotKey, 'dual_default')}`;
}

export function buildDualSlicePairBackupKey(slotKey) {
  return `${PORTABLE_KEY_PREFIX}dual_backup::${sanitizePortableIdentifier(slotKey, 'dual_default')}`;
}

export function buildTravelReceiptKey(receiptId) {
  return `${PORTABLE_KEY_PREFIX}travel_receipt::${sanitizePortableIdentifier(receiptId, 'trv_default')}`;
}

export function buildTravelPreBackupKey(receiptId) {
  return `${PORTABLE_KEY_PREFIX}travel_prebackup::${sanitizePortableIdentifier(receiptId, 'trv_default')}`;
}

function toTauriPortableSlotName(storageKey) {
  const shortHash = computeFnv1aChecksum(String(storageKey));
  const slug = String(storageKey)
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 48);
  return `pt_${slug}_${shortHash}`.slice(0, 64);
}

function clonePortableDeep(value) {
  if (value === undefined || value === null) return value;
  if (typeof structuredClone === 'function') return structuredClone(value);
  return JSON.parse(JSON.stringify(value));
}

function mergeUniqueStrings(baseArr, additions) {
  const out = Array.isArray(baseArr) ? [...baseArr] : [];
  const seen = new Set(out);
  if (Array.isArray(additions)) {
    for (const val of additions) {
      if (typeof val === 'string' && val.trim().length > 0 && !seen.has(val.trim())) {
        seen.add(val.trim());
        out.push(val.trim());
      }
    }
  }
  return out;
}

function normalizeEarnedGrantsInput(earnedGrants) {
  const normalized = {
    goldGp: 0,
    xp: 0,
    items: [],
    skills: [],
    recipes: [],
    blueprints: [],
    titles: [],
    pets: [],
    companionIds: [],
    mountIds: [],
    provenanceRefs: [],
  };
  if (!earnedGrants) return normalized;

  if (Array.isArray(earnedGrants)) {
    for (const grant of earnedGrants) {
      if (!isPlainObject(grant)) continue;
      const kind = String(grant.type || grant.kind || '').toLowerCase();
      if (kind === 'gold' || kind === 'currency') {
        const amt = Number(grant.goldGp ?? grant.amount ?? 0);
        if (Number.isFinite(amt) && amt > 0) normalized.goldGp += amt;
      } else if (kind === 'xp' || kind === 'experience') {
        const amt = Number(grant.xp ?? grant.experience ?? grant.amount ?? 0);
        if (Number.isFinite(amt) && amt > 0) normalized.xp += amt;
      } else if (kind === 'item' || kind === 'relic' || kind === 'equipment') {
        const item = isPlainObject(grant.item) ? grant.item : grant;
        if (item.id || item.itemId || item.definitionId) {
          normalized.items.push(item);
        }
      } else if (kind === 'skill') {
        const sid = grant.skillId || grant.id;
        if (typeof sid === 'string' && sid.trim()) normalized.skills.push(sid.trim());
      } else if (kind === 'recipe') {
        const rid = grant.recipeId || grant.id;
        if (typeof rid === 'string' && rid.trim()) normalized.recipes.push(rid.trim());
      } else if (kind === 'blueprint') {
        const bid = grant.blueprintId || grant.id;
        if (typeof bid === 'string' && bid.trim()) normalized.blueprints.push(bid.trim());
      } else if (kind === 'title') {
        const tid = grant.titleId || grant.id;
        if (typeof tid === 'string' && tid.trim()) normalized.titles.push(tid.trim());
      } else if (kind === 'pet' || kind === 'companion') {
        normalized.pets.push(isPlainObject(grant.pet) ? grant.pet : grant);
      } else if (kind === 'mount') {
        const mid = grant.mountId || grant.id;
        if (typeof mid === 'string' && mid.trim()) normalized.mountIds.push(mid.trim());
      }
    }
    return normalized;
  }

  if (isPlainObject(earnedGrants)) {
    const rawGold = Number(earnedGrants.goldGp ?? earnedGrants.travelGoldGp ?? 0);
    if (Number.isFinite(rawGold) && rawGold > 0) normalized.goldGp = rawGold;
    const rawXp = Number(earnedGrants.xp ?? earnedGrants.experience ?? 0);
    if (Number.isFinite(rawXp) && rawXp > 0) normalized.xp = rawXp;

    const itemList = earnedGrants.items ?? earnedGrants.grantedItems;
    if (Array.isArray(itemList)) normalized.items.push(...itemList);

    const skillList = earnedGrants.skills ?? earnedGrants.learnedSkillIds;
    if (Array.isArray(skillList)) normalized.skills.push(...skillList);

    const recipeList = earnedGrants.recipes ?? earnedGrants.recipeIds;
    if (Array.isArray(recipeList)) normalized.recipes.push(...recipeList);

    const blueprintList = earnedGrants.blueprints ?? earnedGrants.blueprintIds;
    if (Array.isArray(blueprintList)) normalized.blueprints.push(...blueprintList);

    const titleList = earnedGrants.titles ?? earnedGrants.titleIds;
    if (Array.isArray(titleList)) normalized.titles.push(...titleList);

    if (Array.isArray(earnedGrants.pets)) normalized.pets.push(...earnedGrants.pets);
    if (Array.isArray(earnedGrants.companionIds)) {
      normalized.companionIds.push(...earnedGrants.companionIds);
    }
    if (Array.isArray(earnedGrants.mountIds)) {
      normalized.mountIds.push(...earnedGrants.mountIds);
    }
    if (Array.isArray(earnedGrants.provenanceRefs)) {
      normalized.provenanceRefs.push(...earnedGrants.provenanceRefs);
    }
  }

  return normalized;
}

let travelReceiptSeqCounter = 0;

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

  /* ------------------------------------------------------------------------
   * A8-02 / A8-03 PORTABLE NAMESPACE PRIMITIVES (SHARED WITH ProfileRosterStore)
   * ---------------------------------------------------------------------- */

  async readPortableRecord(storageKey) {
    const tauriInvoke = this._getTauriInvoke();
    if (tauriInvoke) {
      try {
        const res = await tauriInvoke('load_campaign_scoped_slot', {
          campaignId: TAURI_PORTABLE_CAMPAIGN_ID,
          slotName: toTauriPortableSlotName(storageKey),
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
        return { ok: true, value: null, hasBackup: false, storageBackend: 'tauri_steam_cloud' };
      } catch (err) {
        return makeFailure(
          'ATOMIC_WRITE_FAILED',
          `Tauri portable read failed: ${err?.message || String(err)}`,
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
        const value = ls.getItem(this._localStorageKey(storageKey));
        const bak = ls.getItem(this._localStorageBackupKey(storageKey));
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
      return {
        ok: true,
        value: this._memoryStore.has(storageKey) ? this._memoryStore.get(storageKey) : null,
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

  async readPortableBackup(storageKey, ringIndex = 0) {
    return this._readRawBackup(storageKey, ringIndex);
  }

  async writePortableRecord(storageKey, jsonStr, meta = {}) {
    const tauriInvoke = this._getTauriInvoke();
    if (tauriInvoke) {
      return this._writeRawAtomic(
        storageKey,
        TAURI_PORTABLE_CAMPAIGN_ID,
        toTauriPortableSlotName(storageKey),
        jsonStr,
        meta.summary
      );
    }
    return this._writeRawAtomic(storageKey, null, null, jsonStr, meta.summary);
  }

  async deletePortableRecord(storageKey, options = {}) {
    const deleteBackup = options.deleteBackup === true;
    const tauriInvoke = this._getTauriInvoke();
    if (tauriInvoke) {
      try {
        await tauriInvoke('delete_campaign_scoped_slot', {
          campaignId: TAURI_PORTABLE_CAMPAIGN_ID,
          slotName: toTauriPortableSlotName(storageKey),
          deleteBackup,
        });
        return { ok: true, key: storageKey, storageBackend: 'tauri_steam_cloud' };
      } catch (err) {
        return makeFailure(
          'ATOMIC_WRITE_FAILED',
          `Tauri portable delete failed: ${err?.message || String(err)}`,
          { recoverable: true, key: storageKey }
        );
      }
    }

    if (this._isIndexedDbActive()) {
      return this._idbStore.deleteRecord(storageKey, { deleteBackup });
    }

    const ls = this._getLocalStorageHandle();
    if (ls && !ls._accessError) {
      try {
        ls.removeItem?.(this._localStorageKey(storageKey));
        if (deleteBackup) {
          ls.removeItem?.(this._localStorageBackupKey(storageKey));
        }
        return { ok: true, key: storageKey, storageBackend: 'localStorage' };
      } catch (err) {
        return { ...classifyStorageError(err, 'ATOMIC_WRITE_FAILED'), key: storageKey };
      }
    }

    if (this.allowMemoryFallback) {
      this._memoryStore.delete(storageKey);
      if (deleteBackup) this._memoryBackups.delete(storageKey);
      return { ok: true, key: storageKey, storageBackend: 'memory' };
    }

    return makeFailure(
      'STORAGE_UNAVAILABLE',
      'No durable save storage backend available for portable record delete',
      { key: storageKey }
    );
  }

  async listPortableRecords(prefix = PORTABLE_KEY_PREFIX) {
    if (this._isIndexedDbActive()) {
      const res = await this._idbStore.listRecords(prefix);
      return res;
    }

    const ls = this._getLocalStorageHandle();
    if (ls && !ls._accessError && typeof ls.length === 'number' && typeof ls.key === 'function') {
      const records = [];
      const fullPrefix = `${this.storagePrefix}${prefix}`;
      for (let i = 0; i < ls.length; i += 1) {
        const fullKey = ls.key(i);
        if (
          !fullKey ||
          !fullKey.startsWith(fullPrefix) ||
          fullKey.endsWith('.bak') ||
          /\.bak\.\d+$/.test(fullKey)
        ) {
          continue;
        }
        const key = fullKey.slice(this.storagePrefix.length);
        const value = ls.getItem(fullKey);
        const bak = ls.getItem(`${fullKey}.bak`);
        records.push({
          key,
          value,
          hasBackup: typeof bak === 'string' && bak.length > 0,
        });
      }
      return { ok: true, records, storageBackend: 'localStorage' };
    }

    if (this.allowMemoryFallback) {
      const records = [];
      for (const [key, value] of this._memoryStore.entries()) {
        if (!key.startsWith(prefix)) continue;
        records.push({
          key,
          value,
          hasBackup: this._memoryBackups.has(key),
        });
      }
      return { ok: true, records, storageBackend: 'memory' };
    }

    return makeFailure(
      'STORAGE_UNAVAILABLE',
      'No durable save storage backend available for portable listing',
      { records: [] }
    );
  }

  async _restorePortableRaw(storageKey, previousRawJson) {
    if (typeof previousRawJson === 'string' && previousRawJson.length > 0) {
      const res = await this.writePortableRecord(storageKey, previousRawJson);
      return Boolean(res.ok);
    }
    const del = await this.deletePortableRecord(storageKey, { deleteBackup: false });
    return Boolean(del.ok);
  }

  /* ------------------------------------------------------------------------
   * A8-02 ATOMIC DUAL-SLICE TRANSACTIONS (Passport + WorldInstance)
   * ---------------------------------------------------------------------- */

  /**
   * Writes `passport` and `worldInstance` atomically as a consistent pair with:
   * - Pre-write `.bak` pair snapshot capture (when `backup !== false`)
   * - Mandatory post-write readback & FNV-1a/CRC32 integrity verification per slice
   * - Automatic rollback of BOTH slices and manifest to the last consistent pair if
   *   either slice or manifest fails mid-commit (zero partial corruption!).
   */
  async saveDualSliceTransaction(params = {}) {
    if (!isPlainObject(params)) {
      return makeFailure('VALIDATION_FAILED', 'saveDualSliceTransaction requires an options object');
    }

    const {
      profileId,
      passport,
      worldInstance,
      slotKey,
      backup = true,
      transactionId,
      expectedPassportRevision,
      expectedWorldRevision,
      autoIncrementRevision = true,
      strictRevision = false,
      savedAtUtc,
      beforeSliceWrite,
      failOnSlice,
    } = params;

    if (!isPlainObject(passport) || typeof passport.passportId !== 'string' || !passport.passportId.trim()) {
      return makeFailure(
        'VALIDATION_FAILED',
        'saveDualSliceTransaction requires a valid passport with non-empty passportId'
      );
    }
    if (
      !isPlainObject(worldInstance) ||
      typeof worldInstance.worldId !== 'string' ||
      !worldInstance.worldId.trim()
    ) {
      return makeFailure(
        'VALIDATION_FAILED',
        'saveDualSliceTransaction requires a valid worldInstance with non-empty worldId'
      );
    }

    // Pre-validate serializability of both slices before acquiring locks or touching storage
    const passSerial = validateSavePayloadSerializability(passport);
    if (!passSerial.ok) {
      return makeFailure(passSerial.code || 'VALIDATION_FAILED', `Passport not serializable: ${passSerial.message}`, {
        failedSlice: 'passport',
        path: passSerial.path,
      });
    }
    const worldSerial = validateSavePayloadSerializability(worldInstance);
    if (!worldSerial.ok) {
      return makeFailure(worldSerial.code || 'VALIDATION_FAILED', `WorldInstance not serializable: ${worldSerial.message}`, {
        failedSlice: 'worldInstance',
        path: worldSerial.path,
      });
    }

    const safePassportId = sanitizePortableIdentifier(passport.passportId, 'pass_default');
    const safeWorldId = sanitizePortableIdentifier(worldInstance.worldId, 'world_default');
    const safeProfileId = sanitizePortableIdentifier(
      profileId ?? passport.profileId ?? worldInstance.ownerProfileId,
      'prof_default'
    );
    const safeSlotKey = sanitizePortableIdentifier(
      slotKey || `${safePassportId}__${safeWorldId}`,
      `${safePassportId}__${safeWorldId}`,
      96
    );

    const passportKey = buildPortablePassportKey(safePassportId);
    const worldKey = buildPortableWorldKey(safeWorldId);
    const manifestKey = buildDualSliceManifestKey(safeSlotKey);
    const pairBackupKey = buildDualSlicePairBackupKey(safeSlotKey);
    const lockKey = `dual_tx_lock::${safeSlotKey}`;

    return this._enqueueSlotOp(lockKey, async () => {
      // 1. Idempotent transactionId replay check
      if (typeof transactionId === 'string' && transactionId.trim().length > 0) {
        const txCacheKey = `${manifestKey}::${transactionId.trim()}`;
        if (this._transactionCache.has(txCacheKey)) {
          return {
            ...this._transactionCache.get(txCacheKey),
            idempotentReplay: true,
          };
        }
      }

      // 2. Read current committed state for pre-write snapshot, revision checks, and rollback baseline
      const [priorPassRead, priorWorldRead, priorManifestRead] = await Promise.all([
        this.readPortableRecord(passportKey),
        this.readPortableRecord(worldKey),
        this.readPortableRecord(manifestKey),
      ]);

      for (const readRes of [priorPassRead, priorWorldRead, priorManifestRead]) {
        if (!readRes.ok) {
          return {
            ...readRes,
            slotKey: safeSlotKey,
            passportId: safePassportId,
            worldId: safeWorldId,
            rolledBack: false,
          };
        }
      }

      const priorPassportRaw =
        typeof priorPassRead.value === 'string' && isValidJsonObjectString(priorPassRead.value)
          ? priorPassRead.value
          : null;
      const priorWorldRaw =
        typeof priorWorldRead.value === 'string' && isValidJsonObjectString(priorWorldRead.value)
          ? priorWorldRead.value
          : null;
      const priorManifestRaw =
        typeof priorManifestRead.value === 'string' && isValidJsonObjectString(priorManifestRead.value)
          ? priorManifestRead.value
          : null;

      const priorPassportObj = priorPassportRaw ? JSON.parse(priorPassportRaw) : null;
      const priorWorldObj = priorWorldRaw ? JSON.parse(priorWorldRaw) : null;
      const priorManifestObj = priorManifestRaw ? JSON.parse(priorManifestRaw) : null;

      const existingPassRev = Number.isInteger(priorPassportObj?.revision)
        ? priorPassportObj.revision
        : null;
      const existingWorldRev = Number.isInteger(priorWorldObj?.revision)
        ? priorWorldObj.revision
        : null;

      // Enforce expected revisions (optimistic concurrency control)
      if (
        expectedPassportRevision !== undefined &&
        existingPassRev !== null &&
        existingPassRev !== expectedPassportRevision
      ) {
        return makeFailure(
          'REVISION_CONFLICT',
          `Passport "${safePassportId}" revision mismatch: expected ${expectedPassportRevision}, stored ${existingPassRev}`,
          {
            recoverable: true,
            failedSlice: 'passport',
            slotKey: safeSlotKey,
            passportId: safePassportId,
            currentRevision: existingPassRev,
            expectedRevision: expectedPassportRevision,
          }
        );
      }
      if (
        expectedWorldRevision !== undefined &&
        existingWorldRev !== null &&
        existingWorldRev !== expectedWorldRevision
      ) {
        return makeFailure(
          'REVISION_CONFLICT',
          `WorldInstance "${safeWorldId}" revision mismatch: expected ${expectedWorldRevision}, stored ${existingWorldRev}`,
          {
            recoverable: true,
            failedSlice: 'worldInstance',
            slotKey: safeSlotKey,
            worldId: safeWorldId,
            currentRevision: existingWorldRev,
            expectedRevision: expectedWorldRevision,
          }
        );
      }

      const incomingPassRev = Number.isInteger(passport.revision) ? passport.revision : null;
      const incomingWorldRev = Number.isInteger(worldInstance.revision) ? worldInstance.revision : null;

      if (existingPassRev !== null && incomingPassRev !== null) {
        if (incomingPassRev < existingPassRev || (strictRevision && incomingPassRev === existingPassRev)) {
          return makeFailure(
            'REVISION_CONFLICT',
            `Refusing stale passport revision ${incomingPassRev} for "${safePassportId}" (current is ${existingPassRev})`,
            { recoverable: true, failedSlice: 'passport', currentRevision: existingPassRev }
          );
        }
      }
      if (existingWorldRev !== null && incomingWorldRev !== null) {
        if (incomingWorldRev < existingWorldRev || (strictRevision && incomingWorldRev === existingWorldRev)) {
          return makeFailure(
            'REVISION_CONFLICT',
            `Refusing stale world revision ${incomingWorldRev} for "${safeWorldId}" (current is ${existingWorldRev})`,
            { recoverable: true, failedSlice: 'worldInstance', currentRevision: existingWorldRev }
          );
        }
      }

      const nextPassportRev =
        existingPassRev !== null
          ? autoIncrementRevision
            ? Math.max(existingPassRev + 1, incomingPassRev ?? 1)
            : Math.max(existingPassRev + 1, incomingPassRev ?? existingPassRev + 1)
          : Math.max(1, incomingPassRev ?? 1);

      const nextWorldRev =
        existingWorldRev !== null
          ? autoIncrementRevision
            ? Math.max(existingWorldRev + 1, incomingWorldRev ?? 1)
            : Math.max(existingWorldRev + 1, incomingWorldRev ?? existingWorldRev + 1)
          : Math.max(1, incomingWorldRev ?? 1);

      const nowUtc = savedAtUtc || new Date().toISOString();
      const nextCommitSeq = Number.isInteger(priorManifestObj?.commitSeq)
        ? priorManifestObj.commitSeq + 1
        : 1;
      const commitId = `commit_${safeSlotKey}_${nextCommitSeq}_${computeDeterministicPortableHash(
        { safePassportId, nextPassportRev, safeWorldId, nextWorldRev, nextCommitSeq },
        'dual_commit_v1'
      ).slice(0, 8)}`;

      // Prepare signed slices (never discard or flatten private hiddenFortune!)
      const cleanPassport = scrubForbiddenAffinityKeysDeep(clonePortableDeep(passport));
      const cleanWorld = scrubForbiddenAffinityKeysDeep(clonePortableDeep(worldInstance));

      const preservedFortune = preserveHiddenFortune(
        cleanPassport.hiddenFortune ?? priorPassportObj?.hiddenFortune,
        `${safeProfileId}:${safePassportId}`
      );

      const signedPassport = signSavePayload({
        ...cleanPassport,
        version: cleanPassport.version ?? 1,
        passportId: safePassportId,
        profileId: safeProfileId,
        revision: nextPassportRev,
        updatedAtUtc: nowUtc,
        hiddenFortune: preservedFortune,
      });

      const signedWorld = signSavePayload({
        ...cleanWorld,
        version: cleanWorld.version ?? 1,
        worldId: safeWorldId,
        ownerProfileId: safeProfileId,
        revision: nextWorldRev,
        updatedAtUtc: nowUtc,
        transactionJournal: {
          ...(isPlainObject(cleanWorld.transactionJournal) ? cleanWorld.transactionJournal : {}),
          lastCommitId: commitId,
          lastTransactionId: transactionId || commitId,
          commitSeq: nextCommitSeq,
        },
      });

      const passportJson = JSON.stringify(signedPassport);
      const worldJson = JSON.stringify(signedWorld);

      // 3. Persist pre-write `.bak` pair snapshot BEFORE mutating either primary slice
      let backupWritten = false;
      if (backup !== false && priorPassportRaw && priorWorldRaw) {
        const pairBackupPayload = JSON.stringify(
          signSavePayload({
            version: 1,
            slotKey: safeSlotKey,
            profileId: safeProfileId,
            passportId: safePassportId,
            worldId: safeWorldId,
            priorCommitId: priorManifestObj?.commitId ?? null,
            backedUpAtUtc: nowUtc,
            passportJson: priorPassportRaw,
            worldJson: priorWorldRaw,
            manifestJson: priorManifestRaw,
          })
        );
        const bakWrite = await this.writePortableRecord(pairBackupKey, pairBackupPayload);
        if (!bakWrite.ok) {
          return {
            ...bakWrite,
            slotKey: safeSlotKey,
            passportId: safePassportId,
            worldId: safeWorldId,
            failedSlice: 'backup_pair',
            rolledBack: false,
          };
        }
        backupWritten = true;
      }

      // Helper: full sequential rollback to prior consistent pair + readback check
      const rollbackToConsistentPair = async (failedSlice, causeResult) => {
        const rbPassOk = await this._restorePortableRaw(passportKey, priorPassportRaw);
        const rbWorldOk = await this._restorePortableRaw(worldKey, priorWorldRaw);
        const rbManifestOk = await this._restorePortableRaw(manifestKey, priorManifestRaw);

        // Verify rollback integrity via fresh readback
        let rollbackVerified = rbPassOk && rbWorldOk && rbManifestOk;
        if (rollbackVerified) {
          const checkPass = await this.readPortableRecord(passportKey);
          const checkWorld = await this.readPortableRecord(worldKey);
          rollbackVerified =
            checkPass.ok &&
            checkWorld.ok &&
            (checkPass.value ?? null) === (priorPassportRaw ?? null) &&
            (checkWorld.value ?? null) === (priorWorldRaw ?? null);
        }

        return makeFailure(
          causeResult?.code || 'ATOMIC_WRITE_FAILED',
          causeResult?.message || `Dual-slice commit failed on "${failedSlice}"; rolled back to last consistent pair`,
          {
            recoverable: true,
            slotKey: safeSlotKey,
            profileId: safeProfileId,
            passportId: safePassportId,
            worldId: safeWorldId,
            failedSlice,
            rolledBack: true,
            rollbackVerified,
            restoredCommitId: priorManifestObj?.commitId ?? null,
            restoredPassportRevision: existingPassRev,
            restoredWorldRevision: existingWorldRev,
            storageBackend: 'none',
          }
        );
      };

      // 4. Write Slice 1 (`passport`) + mandatory readback verification
      if (failOnSlice === 'passport') {
        return rollbackToConsistentPair(
          'passport',
          makeFailure('ATOMIC_WRITE_FAILED', 'Simulated failure on passport slice write')
        );
      }
      if (typeof beforeSliceWrite === 'function') {
        try {
          const hookRes = await beforeSliceWrite('passport', {
            passportKey,
            worldKey,
            manifestKey,
            commitId,
          });
          if (hookRes && hookRes.ok === false) {
            return rollbackToConsistentPair('passport', hookRes);
          }
        } catch (err) {
          return rollbackToConsistentPair(
            'passport',
            makeFailure(err?.code || 'ATOMIC_WRITE_FAILED', err?.message || String(err))
          );
        }
      }

      const passWrite = await this.writePortableRecord(passportKey, passportJson);
      if (!passWrite.ok) {
        return rollbackToConsistentPair('passport', passWrite);
      }
      const passReadback = await this.readPortableRecord(passportKey);
      if (
        !passReadback.ok ||
        passReadback.value !== passportJson ||
        !verifySavePayloadIntegrity(passReadback.value).checksumVerified
      ) {
        return rollbackToConsistentPair(
          'passport',
          makeFailure(
            'READBACK_VERIFICATION_FAILED',
            `Passport slice readback verification failed for "${safePassportId}"`
          )
        );
      }

      // 5. Write Slice 2 (`worldInstance`) + mandatory readback verification (auto-rolls back slice 1 on failure!)
      if (failOnSlice === 'world' || failOnSlice === 'worldInstance') {
        return rollbackToConsistentPair(
          'worldInstance',
          makeFailure('ATOMIC_WRITE_FAILED', 'Simulated mid-commit crash on worldInstance slice write')
        );
      }
      if (typeof beforeSliceWrite === 'function') {
        try {
          const hookRes = await beforeSliceWrite('worldInstance', {
            passportKey,
            worldKey,
            manifestKey,
            commitId,
          });
          if (hookRes && hookRes.ok === false) {
            return rollbackToConsistentPair('worldInstance', hookRes);
          }
        } catch (err) {
          return rollbackToConsistentPair(
            'worldInstance',
            makeFailure(err?.code || 'ATOMIC_WRITE_FAILED', err?.message || String(err))
          );
        }
      }

      const worldWrite = await this.writePortableRecord(worldKey, worldJson);
      if (!worldWrite.ok) {
        return rollbackToConsistentPair('worldInstance', worldWrite);
      }
      const worldReadback = await this.readPortableRecord(worldKey);
      if (
        !worldReadback.ok ||
        worldReadback.value !== worldJson ||
        !verifySavePayloadIntegrity(worldReadback.value).checksumVerified
      ) {
        return rollbackToConsistentPair(
          'worldInstance',
          makeFailure(
            'READBACK_VERIFICATION_FAILED',
            `WorldInstance slice readback verification failed for "${safeWorldId}"`
          )
        );
      }

      // 6. Write Commit Manifest (`manifest`) + mandatory readback verification
      const signedManifest = signSavePayload({
        version: 1,
        commitId,
        commitSeq: nextCommitSeq,
        transactionId: transactionId || commitId,
        slotKey: safeSlotKey,
        profileId: safeProfileId,
        passportId: safePassportId,
        passportRevision: nextPassportRev,
        passportChecksum: signedPassport.checksum,
        passportCrc32: signedPassport.crc32Signature,
        worldId: safeWorldId,
        worldRevision: nextWorldRev,
        worldChecksum: signedWorld.checksum,
        worldCrc32: signedWorld.crc32Signature,
        backupSnapshotKey: backupWritten ? pairBackupKey : null,
        committedAtUtc: nowUtc,
        status: 'committed',
      });
      const manifestJson = JSON.stringify(signedManifest);

      if (failOnSlice === 'manifest') {
        return rollbackToConsistentPair(
          'manifest',
          makeFailure('ATOMIC_WRITE_FAILED', 'Simulated mid-commit crash on dual-slice manifest write')
        );
      }
      if (typeof beforeSliceWrite === 'function') {
        try {
          const hookRes = await beforeSliceWrite('manifest', {
            passportKey,
            worldKey,
            manifestKey,
            commitId,
          });
          if (hookRes && hookRes.ok === false) {
            return rollbackToConsistentPair('manifest', hookRes);
          }
        } catch (err) {
          return rollbackToConsistentPair(
            'manifest',
            makeFailure(err?.code || 'ATOMIC_WRITE_FAILED', err?.message || String(err))
          );
        }
      }

      const manifestWrite = await this.writePortableRecord(manifestKey, manifestJson);
      if (!manifestWrite.ok) {
        return rollbackToConsistentPair('manifest', manifestWrite);
      }
      const manifestReadback = await this.readPortableRecord(manifestKey);
      if (
        !manifestReadback.ok ||
        manifestReadback.value !== manifestJson ||
        !verifySavePayloadIntegrity(manifestReadback.value).checksumVerified
      ) {
        return rollbackToConsistentPair(
          'manifest',
          makeFailure(
            'READBACK_VERIFICATION_FAILED',
            `Dual-slice manifest readback verification failed for "${safeSlotKey}"`
          )
        );
      }

      const result = {
        ok: true,
        commitId,
        commitSeq: nextCommitSeq,
        slotKey: safeSlotKey,
        profileId: safeProfileId,
        passportId: safePassportId,
        passportRevision: nextPassportRev,
        passportChecksum: signedPassport.checksum,
        worldId: safeWorldId,
        worldRevision: nextWorldRev,
        worldChecksum: signedWorld.checksum,
        backupWritten,
        readbackVerified: true,
        storageBackend: worldWrite.storageBackend || passWrite.storageBackend,
        passport: signedPassport,
        worldInstance: signedWorld,
        manifest: signedManifest,
      };

      if (typeof transactionId === 'string' && transactionId.trim().length > 0) {
        this._transactionCache.set(`${manifestKey}::${transactionId.trim()}`, result);
      }

      return result;
    });
  }

  /**
   * Loads a committed dual-slice pair (`passport` + `worldInstance` + `manifest`),
   * verifying both checksums and cross-slice consistency; automatically recovers
   * the last consistent pair from `.bak` pair snapshot if primary storage was
   * partially corrupted externally.
   */
  async loadDualSliceTransaction(params = {}) {
    const safePassportId = params.passportId
      ? sanitizePortableIdentifier(params.passportId, 'pass_default')
      : null;
    const safeWorldId = params.worldId
      ? sanitizePortableIdentifier(params.worldId, 'world_default')
      : null;
    const safeSlotKey = params.slotKey
      ? sanitizePortableIdentifier(params.slotKey, 'dual_default', 96)
      : safePassportId && safeWorldId
        ? `${safePassportId}__${safeWorldId}`
        : null;

    if (!safeSlotKey && (!safePassportId || !safeWorldId)) {
      return makeFailure(
        'VALIDATION_FAILED',
        'loadDualSliceTransaction requires slotKey or (passportId + worldId)'
      );
    }

    const manifestKey = safeSlotKey ? buildDualSliceManifestKey(safeSlotKey) : null;
    const pairBackupKey = safeSlotKey ? buildDualSlicePairBackupKey(safeSlotKey) : null;

    let manifestObj = null;
    let storageBackend = 'none';
    if (manifestKey) {
      const mRead = await this.readPortableRecord(manifestKey);
      if (!mRead.ok) return mRead;
      storageBackend = mRead.storageBackend;
      if (typeof mRead.value === 'string' && isValidJsonObjectString(mRead.value)) {
        const integrity = verifySavePayloadIntegrity(mRead.value);
        if (!integrity.tamperDetected) {
          manifestObj = JSON.parse(mRead.value);
        }
      }
    }

    const resolvedPassportId = safePassportId || manifestObj?.passportId || null;
    const resolvedWorldId = safeWorldId || manifestObj?.worldId || null;

    const tryRecoverPairBackup = async (primaryErrorCode) => {
      if (params.disableBackupRecovery === true || !pairBackupKey) return null;
      const bakRead = await this.readPortableRecord(pairBackupKey);
      if (!bakRead.ok || typeof bakRead.value !== 'string' || !isValidJsonObjectString(bakRead.value)) {
        return null;
      }
      if (verifySavePayloadIntegrity(bakRead.value).tamperDetected) return null;
      const bak = JSON.parse(bakRead.value);
      if (
        typeof bak.passportJson !== 'string' ||
        typeof bak.worldJson !== 'string' ||
        verifySavePayloadIntegrity(bak.passportJson).tamperDetected ||
        verifySavePayloadIntegrity(bak.worldJson).tamperDetected
      ) {
        return null;
      }
      return {
        ok: true,
        slotKey: safeSlotKey,
        recoveredFromBackup: true,
        primaryErrorCode,
        storageBackend: bakRead.storageBackend,
        passport: JSON.parse(bak.passportJson),
        worldInstance: JSON.parse(bak.worldJson),
        manifest:
          typeof bak.manifestJson === 'string' && isValidJsonObjectString(bak.manifestJson)
            ? JSON.parse(bak.manifestJson)
            : null,
      };
    };

    if (!resolvedPassportId || !resolvedWorldId) {
      const recovered = await tryRecoverPairBackup('SLOT_NOT_FOUND');
      if (recovered) return recovered;
      return makeFailure('SLOT_NOT_FOUND', `Dual-slice slot "${safeSlotKey}" not found`, {
        recoverable: true,
      });
    }

    const [pRead, wRead] = await Promise.all([
      this.readPortableRecord(buildPortablePassportKey(resolvedPassportId)),
      this.readPortableRecord(buildPortableWorldKey(resolvedWorldId)),
    ]);
    if (!pRead.ok) return pRead;
    if (!wRead.ok) return wRead;
    storageBackend = pRead.storageBackend || wRead.storageBackend || storageBackend;

    const parseCheckedSlice = (raw) => {
      if (typeof raw !== 'string' || !isValidJsonObjectString(raw)) {
        return { ok: false, code: raw ? 'CORRUPTED_JSON' : 'SLOT_NOT_FOUND' };
      }
      const integrity = verifySavePayloadIntegrity(raw);
      if (integrity.tamperDetected) {
        return { ok: false, code: 'CHECKSUM_MISMATCH' };
      }
      return { ok: true, data: JSON.parse(raw) };
    };

    const pParsed = parseCheckedSlice(pRead.value);
    const wParsed = parseCheckedSlice(wRead.value);

    const manifestMatches =
      !manifestObj ||
      (pParsed.ok &&
        wParsed.ok &&
        pParsed.data.checksum === manifestObj.passportChecksum &&
        wParsed.data.checksum === manifestObj.worldChecksum);

    if (pParsed.ok && wParsed.ok && manifestMatches) {
      return {
        ok: true,
        slotKey: safeSlotKey,
        recoveredFromBackup: false,
        storageBackend,
        passport: pParsed.data,
        worldInstance: wParsed.data,
        manifest: manifestObj,
      };
    }

    const errCode = !pParsed.ok
      ? pParsed.code
      : !wParsed.ok
        ? wParsed.code
        : 'SLICE_CONSISTENCY_MISMATCH';
    const recovered = await tryRecoverPairBackup(errCode);
    if (recovered) return recovered;

    return makeFailure(
      errCode,
      `Failed to load consistent dual-slice pair for "${safeSlotKey}" (${errCode})`,
      { recoverable: false, slotKey: safeSlotKey }
    );
  }

  /* ------------------------------------------------------------------------
   * A8-02 / A8-03 CROSS-WORLD TRAVEL RECEIPTS & IDEMPOTENT RETURN RECONCILIATION
   * ---------------------------------------------------------------------- */

  /**
   * Records a durable `TravelDepartureReceipt` before a character departs their
   * `homeWorldId` to join a friend's room/world, capturing exact home return
   * position, home world digest, and pre-travel passport hash + backup snapshot.
   */
  async recordTravelDeparture(params = {}) {
    if (!isPlainObject(params)) {
      return makeFailure('VALIDATION_FAILED', 'recordTravelDeparture requires an options object');
    }
    const {
      passportId,
      homeWorldId,
      targetRoomId = null,
      targetWorldDescriptor = null,
      homeReturnPosition,
      homeRegionId,
      passport: suppliedPassport,
      homeWorldInstance: suppliedHomeWorld,
      transferPolicy,
      profileId,
      travelId,
      receiptId: explicitReceiptId,
      departedAtUtc,
    } = params;

    if (typeof passportId !== 'string' || !passportId.trim()) {
      return makeFailure('VALIDATION_FAILED', 'recordTravelDeparture requires a non-empty passportId');
    }
    if (typeof homeWorldId !== 'string' || !homeWorldId.trim()) {
      return makeFailure('VALIDATION_FAILED', 'recordTravelDeparture requires a non-empty homeWorldId');
    }

    const safePassportId = sanitizePortableIdentifier(passportId, 'pass_default');
    const safeHomeWorldId = sanitizePortableIdentifier(homeWorldId, 'world_default');
    const passportKey = buildPortablePassportKey(safePassportId);
    const homeWorldKey = buildPortableWorldKey(safeHomeWorldId);

    return this._enqueueSlotOp(`travel_lock::${safePassportId}`, async () => {
      const [storedPassRead, storedWorldRead] = await Promise.all([
        this.readPortableRecord(passportKey),
        this.readPortableRecord(homeWorldKey),
      ]);
      if (!storedPassRead.ok) return storedPassRead;
      if (!storedWorldRead.ok) return storedWorldRead;

      const storedPassport =
        typeof storedPassRead.value === 'string' && isValidJsonObjectString(storedPassRead.value)
          ? JSON.parse(storedPassRead.value)
          : null;
      const storedHomeWorld =
        typeof storedWorldRead.value === 'string' && isValidJsonObjectString(storedWorldRead.value)
          ? JSON.parse(storedWorldRead.value)
          : null;

      const basePassport = isPlainObject(suppliedPassport)
        ? scrubForbiddenAffinityKeysDeep(clonePortableDeep(suppliedPassport))
        : storedPassport;
      if (!basePassport) {
        return makeFailure(
          'PASSPORT_NOT_FOUND',
          `Cannot depart: passport "${safePassportId}" was not found in storage and not supplied`
        );
      }

      const homeWorld = isPlainObject(suppliedHomeWorld) ? suppliedHomeWorld : storedHomeWorld;
      const membership =
        isPlainObject(homeWorld?.memberships) && isPlainObject(homeWorld.memberships[safePassportId])
          ? homeWorld.memberships[safePassportId]
          : null;

      const resolvedPosition = isPlainObject(homeReturnPosition)
        ? {
            x: Number(homeReturnPosition.x) || 0,
            y: Number(homeReturnPosition.y) || 0,
            z: Number(homeReturnPosition.z) || 0,
          }
        : isPlainObject(membership?.position)
          ? {
              x: Number(membership.position.x) || 0,
              y: Number(membership.position.y) || 0,
              z: Number(membership.position.z) || 0,
            }
          : isPlainObject(basePassport.identity?.spawnWorldPos)
            ? {
                x: Number(basePassport.identity.spawnWorldPos.x) || 0,
                y: Number(basePassport.identity.spawnWorldPos.y) || 0,
                z: Number(basePassport.identity.spawnWorldPos.z) || 0,
              }
            : { x: 0, y: 0, z: 0 };

      const resolvedHomeRegionId =
        (typeof homeRegionId === 'string' && homeRegionId.trim()) ||
        (typeof membership?.regionId === 'string' && membership.regionId.trim()) ||
        (typeof homeWorld?.regionId === 'string' && homeWorld.regionId.trim()) ||
        'anchor_mill_gorge';

      const nowUtc = departedAtUtc || new Date().toISOString();
      const preservedFortune = preserveHiddenFortune(
        basePassport.hiddenFortune ?? storedPassport?.hiddenFortune,
        `${profileId || basePassport.profileId || 'prof_default'}:${safePassportId}`
      );
      const signedPreTravelPassport = signSavePayload({
        ...basePassport,
        passportId: safePassportId,
        profileId: sanitizePortableIdentifier(
          profileId ?? basePassport.profileId ?? storedPassport?.profileId,
          'prof_default'
        ),
        homeWorldId: safeHomeWorldId,
        hiddenFortune: preservedFortune,
      });
      const preTravelPassportHash = signedPreTravelPassport.checksum;
      const preTravelPassportRevision = Number.isInteger(signedPreTravelPassport.revision)
        ? signedPreTravelPassport.revision
        : 1;

      const homeWorldChecksum = homeWorld
        ? (typeof homeWorld.checksum === 'string' && homeWorld.checksum.length >= 8
            ? homeWorld.checksum
            : signSavePayload(clonePortableDeep(homeWorld)).checksum)
        : null;
      const homeWorldRevision = Number.isInteger(homeWorld?.revision) ? homeWorld.revision : null;

      travelReceiptSeqCounter += 1;
      const safeReceiptId = sanitizePortableIdentifier(
        explicitReceiptId ||
          `trv_${safePassportId}_${preTravelPassportRevision}_${travelReceiptSeqCounter}_${computeDeterministicPortableHash(
            { safePassportId, safeHomeWorldId, targetRoomId, preTravelPassportHash, seq: travelReceiptSeqCounter },
            'travel_receipt_v1'
          ).slice(0, 8)}`,
        `trv_${travelReceiptSeqCounter}`,
        96
      );
      const safeTravelId =
        (typeof travelId === 'string' && travelId.trim()) || `travel_${safeReceiptId}`;
      const preBackupKey = buildTravelPreBackupKey(safeReceiptId);
      const receiptKey = buildTravelReceiptKey(safeReceiptId);

      // 1. Write immutable pre-travel passport backup snapshot
      const preBackupWrite = await this.writePortableRecord(
        preBackupKey,
        JSON.stringify(signedPreTravelPassport)
      );
      if (!preBackupWrite.ok) return preBackupWrite;

      // 2. Build durable TravelDepartureReceipt
      const signedReceipt = signSavePayload({
        version: 1,
        receiptId: safeReceiptId,
        travelId: safeTravelId,
        status: 'departed',
        profileId: signedPreTravelPassport.profileId,
        passportId: safePassportId,
        homeWorldId: safeHomeWorldId,
        homeRegionId: resolvedHomeRegionId,
        homeReturnPosition: resolvedPosition,
        homeWorldRevision,
        homeWorldChecksum,
        targetRoomId: targetRoomId ? String(targetRoomId) : null,
        targetWorldId: targetWorldDescriptor?.worldId ? String(targetWorldDescriptor.worldId) : null,
        targetWorldDescriptor: isPlainObject(targetWorldDescriptor)
          ? scrubForbiddenAffinityKeysDeep(clonePortableDeep(targetWorldDescriptor))
          : null,
        transferPolicy: isPlainObject(transferPolicy)
          ? clonePortableDeep(transferPolicy)
          : isPlainObject(targetWorldDescriptor?.transferPolicy)
            ? clonePortableDeep(targetWorldDescriptor.transferPolicy)
            : { mode: 'free_carry' },
        preTravelPassportHash,
        preTravelPassportRevision,
        preTravelBackupKey: preBackupKey,
        departedAtUtc: nowUtc,
        returnedAtUtc: null,
        reconciliationSummary: null,
      });

      // 3. Mark passport as traveling & persist (rolling back if either write fails)
      const priorPassRaw = storedPassRead.value ?? null;
      const departingPassport = signSavePayload({
        ...signedPreTravelPassport,
        revision: preTravelPassportRevision + 1,
        updatedAtUtc: nowUtc,
        activeWorldId: targetWorldDescriptor?.worldId
          ? String(targetWorldDescriptor.worldId)
          : safeHomeWorldId,
        travelState: {
          status: 'traveling',
          activeReceiptId: safeReceiptId,
          targetRoomId: targetRoomId ? String(targetRoomId) : null,
          targetWorldId: targetWorldDescriptor?.worldId
            ? String(targetWorldDescriptor.worldId)
            : null,
          departedAtUtc: nowUtc,
        },
      });

      const receiptJson = JSON.stringify(signedReceipt);
      const receiptWrite = await this.writePortableRecord(receiptKey, receiptJson);
      if (!receiptWrite.ok) {
        await this.deletePortableRecord(preBackupKey, { deleteBackup: true });
        return receiptWrite;
      }

      const passWrite = await this.writePortableRecord(
        passportKey,
        JSON.stringify(departingPassport)
      );
      if (!passWrite.ok) {
        await this.deletePortableRecord(receiptKey, { deleteBackup: true });
        await this.deletePortableRecord(preBackupKey, { deleteBackup: true });
        await this._restorePortableRaw(passportKey, priorPassRaw);
        return passWrite;
      }

      return {
        ok: true,
        receiptId: safeReceiptId,
        travelId: safeTravelId,
        passportId: safePassportId,
        homeWorldId: safeHomeWorldId,
        homeRegionId: resolvedHomeRegionId,
        homeReturnPosition: resolvedPosition,
        preTravelPassportHash,
        receipt: signedReceipt,
        passport: departingPassport,
        storageBackend: passWrite.storageBackend,
      };
    });
  }

  /**
   * Reconciles a returning character's cross-world travel gains (`updatedPassport`,
   * `earnedGrants`, `claimBoxAdditions`) back into their durable `CharacterPassport`.
   *
   * Guarantees:
   * - STRICTLY IDEMPOTENT by `receiptId`: replaying the same `receiptId` after
   *   reconnect/retry NEVER duplicates gold, XP, items, skills, recipes, or claimBox entries.
   * - NEVER overwrites or mutates the character's untouched `homeWorldId` `WorldInstance`.
   * - Preserves private `hiddenFortune`, original `provenanceStamp`s, and unrecognized extensions.
   */
  async commitTravelReturn(params = {}) {
    if (!isPlainObject(params)) {
      return makeFailure('VALIDATION_FAILED', 'commitTravelReturn requires an options object');
    }
    const {
      receiptId,
      passportId,
      updatedPassport = null,
      earnedGrants = null,
      claimBoxAdditions = null,
      returnedAtUtc,
    } = params;

    if (typeof receiptId !== 'string' || !receiptId.trim()) {
      return makeFailure('VALIDATION_FAILED', 'commitTravelReturn requires a non-empty receiptId');
    }
    if (typeof passportId !== 'string' || !passportId.trim()) {
      return makeFailure('VALIDATION_FAILED', 'commitTravelReturn requires a non-empty passportId');
    }

    const safeReceiptId = sanitizePortableIdentifier(receiptId, 'trv_default', 96);
    const safePassportId = sanitizePortableIdentifier(passportId, 'pass_default');
    const receiptKey = buildTravelReceiptKey(safeReceiptId);
    const passportKey = buildPortablePassportKey(safePassportId);

    return this._enqueueSlotOp(`travel_lock::${safePassportId}`, async () => {
      const [receiptRead, passportRead] = await Promise.all([
        this.readPortableRecord(receiptKey),
        this.readPortableRecord(passportKey),
      ]);
      if (!receiptRead.ok) return receiptRead;
      if (!passportRead.ok) return passportRead;

      if (typeof receiptRead.value !== 'string' || !isValidJsonObjectString(receiptRead.value)) {
        return makeFailure(
          'TRAVEL_RECEIPT_NOT_FOUND',
          `Travel departure receipt "${safeReceiptId}" was not found`,
          { recoverable: false, receiptId: safeReceiptId, passportId: safePassportId }
        );
      }

      const receipt = JSON.parse(receiptRead.value);
      if (receipt.passportId !== safePassportId) {
        return makeFailure(
          'PASSPORT_MISMATCH',
          `Travel receipt "${safeReceiptId}" belongs to passport "${receipt.passportId}", not "${safePassportId}"`,
          { recoverable: false, receiptId: safeReceiptId, passportId: safePassportId }
        );
      }

      const currentPassport =
        typeof passportRead.value === 'string' && isValidJsonObjectString(passportRead.value)
          ? JSON.parse(passportRead.value)
          : null;
      const alreadyApplied =
        receipt.status === 'returned' ||
        (Array.isArray(currentPassport?.appliedReceiptIds) &&
          currentPassport.appliedReceiptIds.includes(safeReceiptId));

      // STRICT IDEMPOTENT REPLAY: zero duplicate grants, zero home world writes!
      if (alreadyApplied) {
        return {
          ok: true,
          idempotentReplay: true,
          receiptId: safeReceiptId,
          passportId: safePassportId,
          homeWorldId: receipt.homeWorldId,
          homeRegionId: receipt.homeRegionId,
          homeReturnPosition: clonePortableDeep(receipt.homeReturnPosition),
          homeWorldUntouched: true,
          appliedGrantsCount: 0,
          addedClaimBoxCount: 0,
          reconciliationSummary: receipt.reconciliationSummary || null,
          receipt,
          passport: currentPassport,
          storageBackend: passportRead.storageBackend,
        };
      }

      // Resolve baseline passport (prefer persisted, fallback to pre-travel backup)
      let basePassport = currentPassport;
      if (!basePassport && receipt.preTravelBackupKey) {
        const preRead = await this.readPortableRecord(receipt.preTravelBackupKey);
        if (preRead.ok && typeof preRead.value === 'string' && isValidJsonObjectString(preRead.value)) {
          basePassport = JSON.parse(preRead.value);
        }
      }
      if (!basePassport) {
        return makeFailure(
          'PASSPORT_NOT_FOUND',
          `Cannot reconcile travel return: passport "${safePassportId}" missing from storage`
        );
      }

      const merged = clonePortableDeep(basePassport);
      const preservedFortune = preserveHiddenFortune(
        basePassport.hiddenFortune,
        `${basePassport.profileId || 'prof_default'}:${safePassportId}`
      );
      const preservedAppliedReceipts = mergeUniqueStrings(basePassport.appliedReceiptIds, []);
      const preservedHomeWorldId = receipt.homeWorldId || basePassport.homeWorldId;

      // Safely merge allowed fields from updatedPassport without clobbering private fortune/identity/extensions
      if (isPlainObject(updatedPassport)) {
        const cleanUpdated = scrubForbiddenAffinityKeysDeep(clonePortableDeep(updatedPassport));
        if (isPlainObject(cleanUpdated.progression)) {
          merged.progression = {
            ...(isPlainObject(merged.progression) ? merged.progression : {}),
            ...cleanUpdated.progression,
            learnedSkillIds: mergeUniqueStrings(
              merged.progression?.learnedSkillIds,
              cleanUpdated.progression.learnedSkillIds
            ),
            recipeIds: mergeUniqueStrings(
              merged.progression?.recipeIds,
              cleanUpdated.progression.recipeIds
            ),
            blueprintIds: mergeUniqueStrings(
              merged.progression?.blueprintIds,
              cleanUpdated.progression.blueprintIds
            ),
          };
        }
        if (isPlainObject(cleanUpdated.possessions)) {
          merged.possessions = {
            ...(isPlainObject(merged.possessions) ? merged.possessions : {}),
            ...cleanUpdated.possessions,
            titleIds: mergeUniqueStrings(
              merged.possessions?.titleIds,
              cleanUpdated.possessions.titleIds
            ),
            companionIds: mergeUniqueStrings(
              merged.possessions?.companionIds,
              cleanUpdated.possessions.companionIds
            ),
            mountIds: mergeUniqueStrings(
              merged.possessions?.mountIds,
              cleanUpdated.possessions.mountIds
            ),
            claimBox: Array.isArray(cleanUpdated.possessions.claimBox)
              ? clonePortableDeep(cleanUpdated.possessions.claimBox)
              : Array.isArray(merged.possessions?.claimBox)
                ? merged.possessions.claimBox
                : [],
          };
        }
        if (isPlainObject(cleanUpdated.extensions)) {
          merged.extensions = {
            ...(isPlainObject(merged.extensions) ? merged.extensions : {}),
            ...cleanUpdated.extensions,
          };
        }
      }

      // Ensure core structures exist before applying grants
      merged.progression = isPlainObject(merged.progression) ? merged.progression : {};
      merged.possessions = isPlainObject(merged.possessions) ? merged.possessions : {};
      merged.possessions.inventory = Array.isArray(merged.possessions.inventory)
        ? merged.possessions.inventory
        : [];
      merged.possessions.claimBox = Array.isArray(merged.possessions.claimBox)
        ? merged.possessions.claimBox
        : [];
      merged.possessions.pets = Array.isArray(merged.possessions.pets)
        ? merged.possessions.pets
        : [];
      merged.provenanceRefs = Array.isArray(merged.provenanceRefs) ? merged.provenanceRefs : [];

      // Apply earnedGrants cleanly with strict instanceId / skill deduplication
      const grants = normalizeEarnedGrantsInput(earnedGrants);
      let appliedGrantsCount = 0;

      if (grants.goldGp > 0) {
        merged.possessions.travelGoldGp =
          Math.max(0, Number(merged.possessions.travelGoldGp ?? 0)) + grants.goldGp;
        appliedGrantsCount += 1;
      }
      if (grants.xp > 0) {
        merged.progression.experience =
          Math.max(0, Number(merged.progression.experience ?? 0)) + grants.xp;
        appliedGrantsCount += 1;
      }

      const existingInstanceIds = new Set(
        merged.possessions.inventory
          .map((it) => (typeof it?.instanceId === 'string' ? it.instanceId : null))
          .filter(Boolean)
      );
      let addedItemsCount = 0;
      for (let i = 0; i < grants.items.length; i += 1) {
        const rawItem = scrubForbiddenAffinityKeysDeep(clonePortableDeep(grants.items[i]));
        const itemId = String(rawItem.id ?? rawItem.itemId ?? rawItem.definitionId ?? `reward_${i + 1}`);
        const instId =
          typeof rawItem.instanceId === 'string' && rawItem.instanceId.trim()
            ? rawItem.instanceId.trim()
            : `inst_${computeDeterministicPortableHash(
                { safeReceiptId, safePassportId, itemId, index: i },
                'travel_grant_item_v1'
              ).slice(0, 16)}`;
        if (existingInstanceIds.has(instId)) continue;
        existingInstanceIds.add(instId);
        const entry = {
          ...rawItem,
          id: itemId,
          instanceId: instId,
          quantity: Math.max(1, Math.floor(Number(rawItem.quantity ?? 1) || 1)),
        };
        merged.possessions.inventory.push(entry);
        if (isPlainObject(entry.provenanceStamp)) {
          merged.provenanceRefs = mergeUniqueStrings(merged.provenanceRefs, [instId]);
        }
        addedItemsCount += 1;
        appliedGrantsCount += 1;
      }

      const skillsBefore = (merged.progression.learnedSkillIds || []).length;
      merged.progression.learnedSkillIds = mergeUniqueStrings(
        merged.progression.learnedSkillIds,
        grants.skills
      );
      appliedGrantsCount += merged.progression.learnedSkillIds.length - skillsBefore;

      const recipesBefore = (merged.progression.recipeIds || []).length;
      merged.progression.recipeIds = mergeUniqueStrings(
        merged.progression.recipeIds,
        grants.recipes
      );
      appliedGrantsCount += merged.progression.recipeIds.length - recipesBefore;

      const blueprintsBefore = (merged.progression.blueprintIds || []).length;
      merged.progression.blueprintIds = mergeUniqueStrings(
        merged.progression.blueprintIds,
        grants.blueprints
      );
      appliedGrantsCount += merged.progression.blueprintIds.length - blueprintsBefore;

      const titlesBefore = (merged.possessions.titleIds || []).length;
      merged.possessions.titleIds = mergeUniqueStrings(
        merged.possessions.titleIds,
        grants.titles
      );
      appliedGrantsCount += merged.possessions.titleIds.length - titlesBefore;

      const mountsBefore = (merged.possessions.mountIds || []).length;
      merged.possessions.mountIds = mergeUniqueStrings(
        merged.possessions.mountIds,
        grants.mountIds
      );
      appliedGrantsCount += merged.possessions.mountIds.length - mountsBefore;

      merged.possessions.companionIds = mergeUniqueStrings(
        merged.possessions.companionIds,
        grants.companionIds
      );
      merged.provenanceRefs = mergeUniqueStrings(merged.provenanceRefs, grants.provenanceRefs);

      const existingPetIds = new Set(
        merged.possessions.pets
          .map((p) => (typeof p === 'string' ? p : p?.instanceId || p?.petId || p?.id || null))
          .filter(Boolean)
      );
      for (const pet of grants.pets) {
        const pid = typeof pet === 'string' ? pet : pet?.instanceId || pet?.petId || pet?.id;
        if (pid && existingPetIds.has(pid)) continue;
        if (pid) {
          existingPetIds.add(pid);
          merged.possessions.companionIds = mergeUniqueStrings(merged.possessions.companionIds, [pid]);
        }
        merged.possessions.pets.push(scrubForbiddenAffinityKeysDeep(clonePortableDeep(pet)));
        appliedGrantsCount += 1;
      }

      // Apply claimBoxAdditions cleanly (deduplicated by claimId / instanceId)
      const existingClaimKeys = new Set(
        merged.possessions.claimBox
          .map((c) => c?.claimId || c?.instanceId || c?.receiptKey || null)
          .filter(Boolean)
      );
      let addedClaimBoxCount = 0;
      if (Array.isArray(claimBoxAdditions)) {
        for (let i = 0; i < claimBoxAdditions.length; i += 1) {
          const rawClaim = scrubForbiddenAffinityKeysDeep(clonePortableDeep(claimBoxAdditions[i]));
          if (!isPlainObject(rawClaim)) continue;
          const claimKey =
            rawClaim.claimId ||
            rawClaim.instanceId ||
            `claim_${safeReceiptId}_${i}`;
          if (existingClaimKeys.has(claimKey)) continue;
          existingClaimKeys.add(claimKey);
          merged.possessions.claimBox.push({
            ...rawClaim,
            claimId: rawClaim.claimId || claimKey,
            sourceReceiptId: rawClaim.sourceReceiptId || safeReceiptId,
            depositedAtUtc: rawClaim.depositedAtUtc || returnedAtUtc || new Date().toISOString(),
          });
          addedClaimBoxCount += 1;
        }
      }

      const nowUtc = returnedAtUtc || new Date().toISOString();
      const nextRev = Math.max(
        (Number.isInteger(basePassport.revision) ? basePassport.revision : 1) + 1,
        Number.isInteger(merged.revision) ? merged.revision : 1
      );
      const nextReceiptSeq = Math.max(0, Number(basePassport.lastCommittedReceiptSeq ?? 0)) + 1;

      const committedPassport = signSavePayload({
        ...merged,
        passportId: safePassportId,
        profileId: basePassport.profileId || receipt.profileId || 'prof_default',
        revision: nextRev,
        updatedAtUtc: nowUtc,
        homeWorldId: preservedHomeWorldId,
        activeWorldId: preservedHomeWorldId,
        hiddenFortune: preservedFortune,
        lastCommittedReceiptSeq: nextReceiptSeq,
        appliedReceiptIds: mergeUniqueStrings(preservedAppliedReceipts, [safeReceiptId]),
        travelState: {
          status: 'at_home',
          activeReceiptId: null,
          targetRoomId: null,
          targetWorldId: null,
          lastReceiptId: safeReceiptId,
          returnedAtUtc: nowUtc,
        },
      });

      const reconciliationSummary = {
        appliedGoldGp: grants.goldGp,
        appliedXp: grants.xp,
        addedItemsCount,
        addedSkillsCount: merged.progression.learnedSkillIds.length - skillsBefore,
        addedRecipesCount: merged.progression.recipeIds.length - recipesBefore,
        addedBlueprintsCount: merged.progression.blueprintIds.length - blueprintsBefore,
        addedTitlesCount: merged.possessions.titleIds.length - titlesBefore,
        addedClaimBoxCount,
        totalAppliedGrants: appliedGrantsCount,
      };

      const committedReceipt = signSavePayload({
        ...receipt,
        status: 'returned',
        returnedAtUtc: nowUtc,
        postTravelPassportHash: committedPassport.checksum,
        postTravelPassportRevision: nextRev,
        reconciliationSummary,
      });

      // Persist updated passport + updated receipt (with rollback on receipt failure).
      // CRITICAL INVARIANT: homeWorldId WorldInstance is NEVER written or touched!
      const priorPassRaw = passportRead.value ?? null;
      const passJson = JSON.stringify(committedPassport);
      const passWrite = await this.writePortableRecord(passportKey, passJson);
      if (!passWrite.ok) return passWrite;

      const receiptJson = JSON.stringify(committedReceipt);
      const receiptWrite = await this.writePortableRecord(receiptKey, receiptJson);
      if (!receiptWrite.ok) {
        await this._restorePortableRaw(passportKey, priorPassRaw);
        return receiptWrite;
      }

      // Verify untouched homeWorldInstance invariant (read-only check)
      let homeWorldUntouched = true;
      if (receipt.homeWorldId && receipt.homeWorldChecksum) {
        const homeRead = await this.readPortableRecord(buildPortableWorldKey(receipt.homeWorldId));
        if (homeRead.ok && typeof homeRead.value === 'string' && isValidJsonObjectString(homeRead.value)) {
          const homeObj = JSON.parse(homeRead.value);
          homeWorldUntouched =
            homeObj.checksum === receipt.homeWorldChecksum &&
            (receipt.homeWorldRevision === null || homeObj.revision === receipt.homeWorldRevision);
        }
      }

      return {
        ok: true,
        idempotentReplay: false,
        receiptId: safeReceiptId,
        passportId: safePassportId,
        homeWorldId: preservedHomeWorldId,
        homeRegionId: receipt.homeRegionId,
        homeReturnPosition: clonePortableDeep(receipt.homeReturnPosition),
        homeWorldUntouched,
        appliedGrantsCount,
        addedClaimBoxCount,
        reconciliationSummary,
        receipt: committedReceipt,
        passport: committedPassport,
        storageBackend: passWrite.storageBackend,
      };
    });
  }

  async getTravelReceipt(receiptId) {
    if (typeof receiptId !== 'string' || !receiptId.trim()) {
      return makeFailure('VALIDATION_FAILED', 'getTravelReceipt requires a non-empty receiptId');
    }
    const safeReceiptId = sanitizePortableIdentifier(receiptId, 'trv_default', 96);
    const readRes = await this.readPortableRecord(buildTravelReceiptKey(safeReceiptId));
    if (!readRes.ok) return readRes;
    if (typeof readRes.value !== 'string' || !isValidJsonObjectString(readRes.value)) {
      return makeFailure('TRAVEL_RECEIPT_NOT_FOUND', `Travel receipt "${safeReceiptId}" not found`, {
        recoverable: true,
      });
    }
    const integrity = verifySavePayloadIntegrity(readRes.value);
    if (integrity.tamperDetected) {
      return makeFailure('CHECKSUM_MISMATCH', `Travel receipt "${safeReceiptId}" failed checksum verification`);
    }
    return {
      ok: true,
      receipt: JSON.parse(readRes.value),
      storageBackend: readRes.storageBackend,
    };
  }

  async listTravelReceipts(passportId = undefined) {
    const safePassport = passportId ? sanitizePortableIdentifier(passportId, 'pass_default') : null;
    const listed = await this.listPortableRecords(`${PORTABLE_KEY_PREFIX}travel_receipt::`);
    if (!listed.ok) return { ...listed, receipts: [] };
    const receipts = [];
    for (const rec of listed.records) {
      if (typeof rec.value !== 'string' || !isValidJsonObjectString(rec.value)) continue;
      if (verifySavePayloadIntegrity(rec.value).tamperDetected) continue;
      const parsed = JSON.parse(rec.value);
      if (safePassport && parsed.passportId !== safePassport) continue;
      receipts.push(parsed);
    }
    receipts.sort((a, b) => Date.parse(b.departedAtUtc || '') - Date.parse(a.departedAtUtc || ''));
    return { ok: true, receipts, storageBackend: listed.storageBackend };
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
