/**
 * @file src/save/ProfileRosterStore.js
 * A8-03 Multi-Character Profile Roster, World Library, Shared DiscoveryCodex &
 * Account Heirloom Stash Store.
 *
 * Architectural Guarantees:
 * - One user (`profileId`) can own MULTIPLE independent characters (`passportId[]`)
 *   AND MULTIPLE independent worlds (`worldId[]`), including both `'free_random'`
 *   and `'official_standard'` (`presetId: 'standard_01'`) worlds.
 * - Any character owned by the user can switch cleanly, enter/visit any of the user's
 *   own worlds, or depart to visit a friend's world while keeping their home world intact.
 * - Private `hiddenFortune` (initial hidden luck seed vector) is created per character
 *   and is strictly protected from being flattened, stripped, or overwritten on update/save.
 * - Account-level shared `DiscoveryCodex` accumulates rare encounters, landmarks, and
 *   unique provenance discoveries across all characters and worlds idempotently.
 * - Account-level `heirloomStash` safely transfers approved items between the user's own
 *   characters with ownership checks, binding rules, zero duplication, rollback on write
 *   failure, and immutable `provenanceStamp.firstOwnerPassportId` preservation.
 * - Backed by the same pluggable durable storage model as `SaveSlotManager` (Tauri IPC,
 *   IndexedDB, `localStorage`, optional memory fallback, or custom `storageAdapter`) using
 *   unified `portable::*` storage keys.
 */

import {
  PERSONAL_JOURNAL_POLICY,
  buildPersonalTravelJournalView,
  isExperiencedJournalEntry,
  stripChecklistFieldsDeep,
} from '../core/DiscoveryJournalRules.js';
import {
  scrubForbiddenAffinityKeysDeep,
  signSavePayload,
  validateSavePayloadSerializability,
  verifySavePayloadIntegrity,
} from './LegacySaveAdapter.js';
import {
  PASSPORT_SCHEMA_VERSION,
  WORLD_INSTANCE_SCHEMA_VERSION,
  computeDeterministicPortableHash,
  createDeterministicHiddenFortune,
  deriveDeterministicItemInstanceId,
  preserveHiddenFortune,
  sanitizePortableIdentifier,
} from './PortableSaveMigration.js';
import {
  PORTABLE_KEY_PREFIX,
  SaveSlotManager,
  buildPortablePassportKey,
  buildPortableProfileKey,
  buildPortableWorldKey,
} from './SaveSlotManager.js';

export const PROFILE_SCHEMA_VERSION = 1;
export const DEFAULT_LOCAL_PROFILE_ID = 'prof_default_local';
export const DEFAULT_HEIRLOOM_STASH_CAPACITY = 64;

export const WORLD_MODES = Object.freeze({
  FREE_RANDOM: 'free_random',
  OFFICIAL_STANDARD: 'official_standard',
});

export const OFFICIAL_STANDARD_PRESETS = Object.freeze({
  standard_01: Object.freeze({
    presetId: 'standard_01',
    worldMode: 'official_standard',
    worldNameZh: '官方精选大陆·第一纪元',
    worldSeed: 'CINDER-STD-01-CHRONICLE',
    generatorVersion: 2,
    hubTopologyVersion: 1,
    rarityPlanVersion: 1,
    rulesetHash: 'ruleset_cinder_v20_std01',
    gameplayManifestHash: 'manifest_cinder_v20_std01',
  }),
});

let rosterUidCounter = 0;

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

function cloneDeep(value) {
  if (value === undefined || value === null) return value;
  if (typeof structuredClone === 'function') return structuredClone(value);
  return JSON.parse(JSON.stringify(value));
}

function finiteNumberOr(value, fallback) {
  if (value === null || value === undefined || value === '') return fallback;
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function nonEmptyStringOr(value, fallback) {
  if (typeof value === 'string' && value.trim().length > 0) {
    return value.trim();
  }
  return fallback;
}

function uniqueStringArray(values) {
  if (!Array.isArray(values)) return [];
  const out = [];
  const seen = new Set();
  for (const v of values) {
    if (typeof v === 'string' && v.trim().length > 0 && !seen.has(v.trim())) {
      seen.add(v.trim());
      out.push(v.trim());
    }
  }
  return out;
}

function makeFailure(code, message, extra = {}) {
  return {
    ok: false,
    code,
    errorCode: code,
    message,
    errorMessage: message,
    recoverable: Boolean(extra.recoverable),
    ...extra,
  };
}

function nextUniqueId(prefix, material) {
  rosterUidCounter += 1;
  const hash = computeDeterministicPortableHash(
    { prefix, material, counter: rosterUidCounter },
    'roster_uid_v1'
  ).slice(0, 10);
  return `${prefix}_${hash}_${rosterUidCounter}`;
}

function normalizeDefaultAppearance(draftAppearance = {}, raceId = 'human') {
  const src = isPlainObject(draftAppearance) ? cloneDeep(draftAppearance) : {};
  const bodyBuildId = ['slender', 'balanced', 'broad'].includes(src.bodyBuildId ?? src.bodyBuild)
    ? (src.bodyBuildId ?? src.bodyBuild)
    : 'balanced';
  const heightScale = Number(
    Math.min(1.14, Math.max(0.88, finiteNumberOr(src.heightScale, 1.0))).toFixed(3)
  );
  const base = {
    ...src,
    raceId: nonEmptyStringOr(src.raceId, raceId),
    faceShapeId: nonEmptyStringOr(src.faceShapeId, 'face_01_classic_oval'),
    hairstyleId: nonEmptyStringOr(src.hairstyleId, 'hair_01_classic_part'),
    hairColorId: nonEmptyStringOr(src.hairColorId, 'hair_col_01_ebony'),
    eyeStyleId: nonEmptyStringOr(src.eyeStyleId, 'eye_01_amber'),
    facialMarkId: nonEmptyStringOr(src.facialMarkId, 'mark_00_none'),
    skinToneId: nonEmptyStringOr(src.skinToneId, 'skin_03_warm_ivory'),
    bodyBuildId,
    heightScale,
  };
  base.morphHash = nonEmptyStringOr(
    src.morphHash,
    computeDeterministicPortableHash(base, 'morph_v1').slice(0, 16)
  );
  return base;
}

function normalizeDefaultBodyProfile(rawBody = {}, raceId = 'human') {
  const src = isPlainObject(rawBody) ? rawBody : {};
  return {
    raceId: nonEmptyStringOr(src.raceId, raceId),
    stature: Math.max(0.5, finiteNumberOr(src.stature, 1.74)),
    shoulderWidth: Math.max(0.1, finiteNumberOr(src.shoulderWidth, 0.44)),
    chestDepth: Math.max(0.1, finiteNumberOr(src.chestDepth, 0.24)),
    waistWidth: Math.max(0.1, finiteNumberOr(src.waistWidth, 0.31)),
    hipWidth: Math.max(0.1, finiteNumberOr(src.hipWidth, 0.35)),
    armLength: Math.max(0.1, finiteNumberOr(src.armLength, 0.64)),
    legLength: Math.max(0.1, finiteNumberOr(src.legLength, 0.86)),
    headScale: Math.max(0.5, finiteNumberOr(src.headScale, 1.0)),
    footPlaneY: 0,
  };
}

function normalizeAbilities(raw = {}) {
  const out = {};
  for (const key of ['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA']) {
    out[key] = Math.min(30, Math.max(1, Math.round(finiteNumberOr(raw?.[key], 10))));
  }
  return out;
}

function normalizePortableItems(rawItems, passportId, namespaceSalt) {
  if (!Array.isArray(rawItems)) return [];
  const ordMap = new Map();
  return rawItems.map((entry, idx) => {
    const item = isPlainObject(entry)
      ? scrubForbiddenAffinityKeysDeep(cloneDeep(entry))
      : { id: String(entry || `item_${idx + 1}`), quantity: 1 };
    const id = nonEmptyStringOr(item.id ?? item.itemId ?? item.definitionId, `item_${idx + 1}`);
    const ord = ordMap.get(id) || 0;
    ordMap.set(id, ord + 1);
    const instanceId =
      typeof item.instanceId === 'string' && item.instanceId.trim().length > 0
        ? item.instanceId.trim()
        : deriveDeterministicItemInstanceId(passportId, namespaceSalt, id, ord);
    return {
      ...item,
      id,
      instanceId,
      quantity: Math.max(1, Math.floor(finiteNumberOr(item.quantity ?? item.qty, 1))),
    };
  });
}

function isItemEligibleForHeirloomTransfer(item) {
  if (!isPlainObject(item)) return { ok: false, reason: 'Item must be a plain object' };
  if (item.heirloomEligible === false) {
    return { ok: false, reason: 'Item is explicitly marked heirloomEligible: false' };
  }
  if (item.soulbound === true || item.metadata?.soulbound === true) {
    return { ok: false, reason: 'Soulbound items cannot be transferred via heirloom stash' };
  }
  const bindType = String(item.bindType ?? item.metadata?.bindType ?? 'account').toLowerCase();
  if (bindType === 'character_bound' || bindType === 'world_bound' || bindType === 'quest_bound') {
    return { ok: false, reason: `Item with bindType "${bindType}" cannot be transferred` };
  }
  return { ok: true };
}

function deepMergePreservingFalsy(target, patch) {
  if (!isPlainObject(target) || !isPlainObject(patch)) {
    return cloneDeep(patch);
  }
  const out = cloneDeep(target);
  for (const [key, val] of Object.entries(patch)) {
    if (val === undefined) continue;
    if (isPlainObject(val) && isPlainObject(out[key])) {
      out[key] = deepMergePreservingFalsy(out[key], val);
    } else {
      out[key] = cloneDeep(val);
    }
  }
  return out;
}

/* ============================================================================
 * PROFILE ROSTER STORE
 * ========================================================================== */

export class ProfileRosterStore {
  constructor(options = {}) {
    this._customAdapter =
      isPlainObject(options.storageAdapter) &&
      typeof options.storageAdapter.read === 'function' &&
      typeof options.storageAdapter.write === 'function'
        ? options.storageAdapter
        : null;

    if (options.saveSlotManager instanceof SaveSlotManager) {
      this._saveManager = options.saveSlotManager;
      this._ownsSaveManager = false;
    } else if (!this._customAdapter) {
      const explicitlyDisabledAllDurable =
        options.idbFactory === null &&
        options.localStorage === null &&
        !options.tauriInvoke &&
        !options.indexedDbStore;
      const hasImplicitNodeNoWebStorage =
        options.allowMemoryFallback === undefined &&
        !explicitlyDisabledAllDurable &&
        options.idbFactory === undefined &&
        options.localStorage === undefined &&
        !options.tauriInvoke &&
        !options.indexedDbStore &&
        typeof globalThis.indexedDB === 'undefined' &&
        typeof globalThis.localStorage === 'undefined';

      const allowMemoryFallback =
        options.allowMemoryFallback !== undefined
          ? Boolean(options.allowMemoryFallback)
          : hasImplicitNodeNoWebStorage;

      this._saveManager = new SaveSlotManager({
        storagePrefix: options.storagePrefix,
        useIndexedDb: options.useIndexedDb,
        indexedDbStore: options.indexedDbStore,
        idbFactory: options.idbFactory,
        idbName: options.idbName,
        backupRingSize: options.backupRingSize,
        localStorage: options.localStorage,
        tauriInvoke: options.tauriInvoke,
        allowMemoryFallback,
      });
      this._ownsSaveManager = true;
    } else {
      this._saveManager = null;
      this._ownsSaveManager = false;
    }

    this._queues = new Map();
  }

  getSaveSlotManager() {
    return this._saveManager;
  }

  _enqueueOp(lockKey, taskFn) {
    const prev = this._queues.get(lockKey) || Promise.resolve();
    const run = prev.catch(() => {}).then(taskFn);
    const cleanup = run.finally(() => {
      if (this._queues.get(lockKey) === cleanup) {
        this._queues.delete(lockKey);
      }
    });
    this._queues.set(lockKey, cleanup);
    return run;
  }

  /* ------------------------------------------------------------------------
   * PLUGGABLE STORAGE ADAPTER LAYER
   * ---------------------------------------------------------------------- */

  async _readRaw(key) {
    if (this._customAdapter) {
      try {
        const value = await this._customAdapter.read(key);
        return {
          ok: true,
          value: value ?? null,
          hasBackup: false,
          storageBackend: 'custom_adapter',
        };
      } catch (err) {
        return makeFailure('STORAGE_UNAVAILABLE', `Adapter read failed: ${err?.message || String(err)}`, {
          value: null,
        });
      }
    }
    return this._saveManager.readPortableRecord(key);
  }

  async _writeRaw(key, jsonStr) {
    if (this._customAdapter) {
      try {
        await this._customAdapter.write(key, jsonStr);
        const readback = await this._customAdapter.read(key);
        if (readback !== jsonStr) {
          return makeFailure(
            'READBACK_VERIFICATION_FAILED',
            `Custom storage adapter readback mismatch for "${key}"`,
            { recoverable: true }
          );
        }
        return { ok: true, storageBackend: 'custom_adapter' };
      } catch (err) {
        return makeFailure('ATOMIC_WRITE_FAILED', `Adapter write failed: ${err?.message || String(err)}`, {
          recoverable: true,
        });
      }
    }
    return this._saveManager.writePortableRecord(key, jsonStr);
  }

  async _restoreRaw(key, previousRaw) {
    if (this._customAdapter) {
      try {
        if (typeof previousRaw === 'string' && previousRaw.length > 0) {
          await this._customAdapter.write(key, previousRaw);
        } else if (typeof this._customAdapter.delete === 'function') {
          await this._customAdapter.delete(key);
        }
        return true;
      } catch (_err) {
        return false;
      }
    }
    return this._saveManager._restorePortableRaw(key, previousRaw);
  }

  async _listRaw(prefix) {
    if (this._customAdapter) {
      if (typeof this._customAdapter.list !== 'function') {
        return { ok: true, records: [], storageBackend: 'custom_adapter' };
      }
      try {
        const records = await this._customAdapter.list(prefix);
        return {
          ok: true,
          records: Array.isArray(records) ? records : [],
          storageBackend: 'custom_adapter',
        };
      } catch (err) {
        return makeFailure('STORAGE_UNAVAILABLE', `Adapter list failed: ${err?.message || String(err)}`, {
          records: [],
        });
      }
    }
    return this._saveManager.listPortableRecords(prefix);
  }

  async _readSignedObject(key, notFoundCode, label) {
    const res = await this._readRaw(key);
    if (!res.ok) return res;
    if (res.value === null || res.value === undefined) {
      return makeFailure(notFoundCode, `${label} not found`, {
        recoverable: true,
        storageBackend: res.storageBackend,
      });
    }
    if (!isValidJsonObjectString(res.value)) {
      return makeFailure('CORRUPTED_JSON', `${label} payload is corrupted JSON`, {
        storageBackend: res.storageBackend,
      });
    }
    const integrity = verifySavePayloadIntegrity(res.value);
    if (integrity.tamperDetected) {
      return makeFailure('CHECKSUM_MISMATCH', `${label} checksum integrity check failed`, {
        tamperDetected: true,
        storageBackend: res.storageBackend,
      });
    }
    return {
      ok: true,
      data: JSON.parse(res.value),
      raw: res.value,
      storageBackend: res.storageBackend,
    };
  }

  async _writeSignedObject(key, payloadObj) {
    const serial = validateSavePayloadSerializability(payloadObj);
    if (!serial.ok) {
      return makeFailure(serial.code || 'VALIDATION_FAILED', serial.message, {
        path: serial.path,
      });
    }
    const clean = scrubForbiddenAffinityKeysDeep(cloneDeep(payloadObj));
    const signed = signSavePayload(clean);
    const jsonStr = JSON.stringify(signed);
    const writeRes = await this._writeRaw(key, jsonStr);
    if (!writeRes.ok) return writeRes;
    return {
      ok: true,
      data: signed,
      raw: jsonStr,
      storageBackend: writeRes.storageBackend,
    };
  }

  /* ------------------------------------------------------------------------
   * 1. PLAYER PROFILE LIFECYCLE
   * ---------------------------------------------------------------------- */

  async createProfile(options = {}) {
    if (!isPlainObject(options)) {
      return makeFailure('VALIDATION_FAILED', 'createProfile options must be a plain object');
    }
    const profileId = options.profileId
      ? sanitizePortableIdentifier(options.profileId, DEFAULT_LOCAL_PROFILE_ID)
      : nextUniqueId('prof', options.displayName || 'player');
    const key = buildPortableProfileKey(profileId);

    return this._enqueueOp(`profile::${profileId}`, async () => {
      const existing = await this._readRaw(key);
      if (!existing.ok) return existing;
      if (typeof existing.value === 'string' && isValidJsonObjectString(existing.value)) {
        if (options.upsert !== true) {
          return makeFailure('PROFILE_ALREADY_EXISTS', `Profile "${profileId}" already exists`, {
            recoverable: true,
            profileId,
          });
        }
        return {
          ok: true,
          created: false,
          profile: JSON.parse(existing.value),
          storageBackend: existing.storageBackend,
        };
      }

      const nowUtc = options.createdAtUtc || new Date().toISOString();
      const profile = {
        version: PROFILE_SCHEMA_VERSION,
        profileId,
        displayName: nonEmptyStringOr(options.displayName, '烬冠旅者'),
        createdAtUtc: nowUtc,
        updatedAtUtc: nowUtc,
        revision: 1,
        passportIds: [],
        archivedPassportIds: [],
        worldIds: [],
        archivedWorldIds: [],
        activePassportId: null,
        activeWorldId: null,
        bindings: {},
        discoveryCodex: {
          version: 1,
          profileId,
          totalDiscoveries: 0,
          entriesById: {},
          byCategory: {},
          provenanceRegistry: {},
          updatedAtUtc: nowUtc,
        },
        heirloomStash: {
          version: 1,
          capacity: Math.max(
            1,
            Math.floor(finiteNumberOr(options.heirloomStashCapacity, DEFAULT_HEIRLOOM_STASH_CAPACITY))
          ),
          items: [],
          transferLog: [],
          revision: 1,
        },
        preferences: isPlainObject(options.preferences) ? cloneDeep(options.preferences) : {},
        extensions: isPlainObject(options.extensions) ? cloneDeep(options.extensions) : {},
      };

      const written = await this._writeSignedObject(key, profile);
      if (!written.ok) return written;
      return {
        ok: true,
        created: true,
        profile: written.data,
        storageBackend: written.storageBackend,
      };
    });
  }

  async getProfile(profileId) {
    if (typeof profileId !== 'string' || !profileId.trim()) {
      return makeFailure('VALIDATION_FAILED', 'getProfile requires a non-empty profileId');
    }
    const safeId = sanitizePortableIdentifier(profileId, DEFAULT_LOCAL_PROFILE_ID);
    const res = await this._readSignedObject(
      buildPortableProfileKey(safeId),
      'PROFILE_NOT_FOUND',
      `Profile "${safeId}"`
    );
    if (!res.ok) return res;
    return {
      ok: true,
      profile: res.data,
      storageBackend: res.storageBackend,
    };
  }

  async getOrCreateDefaultProfile(options = {}) {
    const targetId = sanitizePortableIdentifier(
      options.profileId || DEFAULT_LOCAL_PROFILE_ID,
      DEFAULT_LOCAL_PROFILE_ID
    );
    const existing = await this.getProfile(targetId);
    if (existing.ok) {
      return {
        ok: true,
        created: false,
        profile: existing.profile,
        storageBackend: existing.storageBackend,
      };
    }
    if (existing.code !== 'PROFILE_NOT_FOUND') {
      return existing;
    }
    return this.createProfile({
      ...options,
      profileId: targetId,
      displayName: options.displayName || '本地默认档案',
    });
  }

  async listProfiles() {
    const listed = await this._listRaw(`${PORTABLE_KEY_PREFIX}profile::`);
    if (!listed.ok) return { ...listed, profiles: [] };
    const profiles = [];
    for (const rec of listed.records) {
      if (!isValidJsonObjectString(rec.value)) continue;
      if (verifySavePayloadIntegrity(rec.value).tamperDetected) continue;
      profiles.push(JSON.parse(rec.value));
    }
    profiles.sort((a, b) => String(a.profileId).localeCompare(String(b.profileId)));
    return { ok: true, profiles, storageBackend: listed.storageBackend };
  }

  /* ------------------------------------------------------------------------
   * 2. MULTI-CHARACTER PASSPORT ROSTER (Multiple Characters Per Profile)
   * ---------------------------------------------------------------------- */

  async createCharacterPassport(profileId, draft = {}) {
    if (typeof profileId !== 'string' || !profileId.trim()) {
      return makeFailure('VALIDATION_FAILED', 'createCharacterPassport requires a non-empty profileId');
    }
    if (!isPlainObject(draft)) {
      return makeFailure('VALIDATION_FAILED', 'Character passport draft must be a plain object');
    }

    const safeProfileId = sanitizePortableIdentifier(profileId, DEFAULT_LOCAL_PROFILE_ID);
    const profileKey = buildPortableProfileKey(safeProfileId);

    return this._enqueueOp(`profile::${safeProfileId}`, async () => {
      const profRes = await this._readSignedObject(
        profileKey,
        'PROFILE_NOT_FOUND',
        `Profile "${safeProfileId}"`
      );
      if (!profRes.ok) return profRes;
      const profile = profRes.data;
      const priorProfileRaw = profRes.raw;

      const name = nonEmptyStringOr(draft.name ?? draft.identity?.name, '无名旅人');
      const raceId = nonEmptyStringOr(draft.raceId ?? draft.identity?.raceId, 'human');
      const subraceId = draft.subraceId ?? draft.identity?.subraceId ?? null;
      const classId = nonEmptyStringOr(draft.classId ?? draft.progression?.classId, 'fighter');
      const subclassId = draft.subclassId ?? draft.progression?.subclassId ?? null;
      const originId = nonEmptyStringOr(draft.originId ?? draft.identity?.originId, 'origin_border_hunter');
      const cultureId = nonEmptyStringOr(
        draft.cultureId ?? draft.identity?.cultureId ?? draft.allegianceFactionId,
        `culture_${raceId}`
      );
      const allegianceFactionId =
        draft.allegianceFactionId ?? draft.identity?.allegianceFactionId ?? null;

      const passportId = draft.passportId
        ? sanitizePortableIdentifier(draft.passportId, 'pass_custom')
        : nextUniqueId('pass', `${safeProfileId}:${name}:${raceId}:${classId}:${profile.passportIds.length}`);
      const passportKey = buildPortablePassportKey(passportId);

      // Ensure unique passportId (never silently overwrite an existing character!)
      const existingPass = await this._readRaw(passportKey);
      if (!existingPass.ok) return existingPass;
      if (typeof existingPass.value === 'string' && isValidJsonObjectString(existingPass.value)) {
        return makeFailure('PASSPORT_ALREADY_EXISTS', `Character passport "${passportId}" already exists`, {
          passportId,
        });
      }

      const nowUtc = draft.createdAtUtc || new Date().toISOString();
      const level = Math.max(1, Math.floor(finiteNumberOr(draft.level ?? draft.progression?.level, 1)));
      const experience = Math.max(
        0,
        finiteNumberOr(draft.experience ?? draft.xp ?? draft.progression?.experience, 0)
      );

      const rawInventory = draft.inventory ?? draft.possessions?.inventory ?? [];
      const inventory = normalizePortableItems(rawInventory, passportId, `init_${safeProfileId}`);
      const provenanceRefs = uniqueStringArray([
        ...(Array.isArray(draft.provenanceRefs) ? draft.provenanceRefs : []),
        ...inventory.filter((it) => isPlainObject(it.provenanceStamp)).map((it) => it.instanceId),
      ]);

      const petsRaw = draft.pets ?? draft.possessions?.pets ?? [];
      const pets = Array.isArray(petsRaw) ? scrubForbiddenAffinityKeysDeep(cloneDeep(petsRaw)) : [];
      const derivedPetIds = pets
        .map((p) => (typeof p === 'string' ? p : p?.instanceId || p?.petId || p?.id || null))
        .filter(Boolean);

      const hiddenFortune = draft.hiddenFortune
        ? preserveHiddenFortune(draft.hiddenFortune, `${safeProfileId}:${passportId}:${name}:${raceId}`)
        : createDeterministicHiddenFortune({
            profileId: safeProfileId,
            passportId,
            name,
            raceId,
            classId,
            originId,
            ordinal: profile.passportIds.length,
          });

      const rawVitality = isPlainObject(draft.vitality)
        ? cloneDeep(draft.vitality)
        : isPlainObject(draft.progression?.vitality)
          ? cloneDeep(draft.progression.vitality)
          : {};
      if (draft.hp !== undefined && Number.isFinite(Number(draft.hp))) {
        rawVitality.hp = Math.max(0, Number(draft.hp));
      }
      if (draft.maxHp !== undefined && Number.isFinite(Number(draft.maxHp))) {
        rawVitality.maxHp = Math.max(1, Number(draft.maxHp));
      }

      const passport = {
        version: PASSPORT_SCHEMA_VERSION,
        passportId,
        profileId: safeProfileId,
        revision: 1,
        archived: false,
        createdAtUtc: nowUtc,
        updatedAtUtc: nowUtc,
        trustDomain: draft.trustDomain || 'personal',
        legacyActorId: nonEmptyStringOr(draft.legacyActorId, 'hero_0'),
        identity: {
          name,
          raceId,
          subraceId,
          cultureId,
          originId,
          allegianceFactionId,
          appearance: normalizeDefaultAppearance(
            draft.appearance ?? draft.appearanceMorph ?? draft.identity?.appearance,
            raceId
          ),
          bodyProfile: normalizeDefaultBodyProfile(
            draft.bodyProfile ?? draft.identity?.bodyProfile,
            raceId
          ),
        },
        progression: {
          level,
          experience,
          classId,
          subclassId,
          classLevels: isPlainObject(draft.classLevels ?? draft.progression?.classLevels)
            ? cloneDeep(draft.classLevels ?? draft.progression.classLevels)
            : { [classId]: level },
          abilities: normalizeAbilities(draft.abilities ?? draft.progression?.abilities),
          vitality: rawVitality,
          learnedSkillIds: uniqueStringArray(
            draft.skills ?? draft.learnedSkillIds ?? draft.progression?.learnedSkillIds
          ),
          feats: uniqueStringArray(draft.feats ?? draft.progression?.feats),
          knownActions: uniqueStringArray(draft.knownActions ?? draft.progression?.knownActions),
          professionProgress: Array.isArray(draft.professionProgress ?? draft.progression?.professionProgress)
            ? cloneDeep(draft.professionProgress ?? draft.progression.professionProgress)
            : [],
          recipeIds: uniqueStringArray(
            draft.recipes ?? draft.recipeIds ?? draft.progression?.recipeIds
          ),
          blueprintIds: uniqueStringArray(
            draft.blueprints ?? draft.blueprintIds ?? draft.progression?.blueprintIds
          ),
        },
        possessions: {
          travelGoldGp: Math.max(
            0,
            finiteNumberOr(draft.travelGoldGp ?? draft.goldGp ?? draft.possessions?.travelGoldGp, 0)
          ),
          inventory,
          equippedBySlot: isPlainObject(draft.equippedBySlot ?? draft.equipped ?? draft.possessions?.equippedBySlot)
            ? cloneDeep(draft.equippedBySlot ?? draft.equipped ?? draft.possessions.equippedBySlot)
            : {},
          wardrobe: isPlainObject(draft.wardrobe ?? draft.possessions?.wardrobe)
            ? cloneDeep(draft.wardrobe ?? draft.possessions.wardrobe)
            : {
                ownedGarments: [],
                dyeInventory: {},
                equippedByActor: {},
                outfitLookbookPresets: [],
                completedMilestones: [],
              },
          pets,
          companionIds: uniqueStringArray([
            ...(Array.isArray(draft.companionIds ?? draft.possessions?.companionIds)
              ? (draft.companionIds ?? draft.possessions.companionIds)
              : []),
            ...derivedPetIds,
          ]),
          mountIds: uniqueStringArray(draft.mountIds ?? draft.mounts ?? draft.possessions?.mountIds),
          titleIds: uniqueStringArray(draft.titles ?? draft.titleIds ?? draft.possessions?.titleIds),
          activeTitleId: draft.activeTitleId ?? draft.possessions?.activeTitleId ?? null,
          claimBox: Array.isArray(draft.claimBox ?? draft.possessions?.claimBox)
            ? scrubForbiddenAffinityKeysDeep(cloneDeep(draft.claimBox ?? draft.possessions.claimBox))
            : [],
        },
        ownedPlotRefs: Array.isArray(draft.ownedPlotRefs) ? cloneDeep(draft.ownedPlotRefs) : [],
        provenanceRefs,
        homeWorldId: draft.homeWorldId ? sanitizePortableIdentifier(draft.homeWorldId, '') : null,
        activeWorldId: draft.activeWorldId
          ? sanitizePortableIdentifier(draft.activeWorldId, '')
          : draft.homeWorldId
            ? sanitizePortableIdentifier(draft.homeWorldId, '')
            : null,
        travelState: {
          status: 'at_home',
          activeReceiptId: null,
          targetRoomId: null,
          targetWorldId: null,
          departedAtUtc: null,
        },
        lastCommittedReceiptSeq: 0,
        appliedReceiptIds: [],
        hiddenFortune,
        v19Fidelity: isPlainObject(draft.v19Fidelity) ? cloneDeep(draft.v19Fidelity) : null,
        extensions: isPlainObject(draft.extensions) ? cloneDeep(draft.extensions) : {},
      };

      const passWritten = await this._writeSignedObject(passportKey, passport);
      if (!passWritten.ok) return passWritten;

      const updatedProfile = {
        ...profile,
        revision: (Number.isInteger(profile.revision) ? profile.revision : 1) + 1,
        updatedAtUtc: nowUtc,
        passportIds: uniqueStringArray([...profile.passportIds, passportId]),
        activePassportId: profile.activePassportId || passportId,
      };
      const profWritten = await this._writeSignedObject(profileKey, updatedProfile);
      if (!profWritten.ok) {
        // Rollback newly written passport so profile & passport stay strictly consistent
        await this._restoreRaw(passportKey, null);
        await this._restoreRaw(profileKey, priorProfileRaw);
        return profWritten;
      }

      return {
        ok: true,
        passport: passWritten.data,
        profile: profWritten.data,
        storageBackend: passWritten.storageBackend,
      };
    });
  }

  async getCharacterPassport(passportId) {
    if (typeof passportId !== 'string' || !passportId.trim()) {
      return makeFailure('VALIDATION_FAILED', 'getCharacterPassport requires a non-empty passportId');
    }
    const safeId = sanitizePortableIdentifier(passportId, 'pass_default');
    const res = await this._readSignedObject(
      buildPortablePassportKey(safeId),
      'PASSPORT_NOT_FOUND',
      `CharacterPassport "${safeId}"`
    );
    if (!res.ok) return res;
    return {
      ok: true,
      passport: res.data,
      storageBackend: res.storageBackend,
    };
  }

  async listCharacterPassports(profileId, options = {}) {
    const profRes = await this.getProfile(profileId);
    if (!profRes.ok) return { ...profRes, passports: [] };
    const profile = profRes.profile;
    const includeArchived = options.includeArchived === true;
    const ids = includeArchived
      ? uniqueStringArray([...profile.passportIds, ...(profile.archivedPassportIds || [])])
      : [...profile.passportIds];

    const passports = [];
    for (const pid of ids) {
      const pRes = await this.getCharacterPassport(pid);
      if (pRes.ok) {
        passports.push(pRes.passport);
      }
    }
    return {
      ok: true,
      profileId: profile.profileId,
      activePassportId: profile.activePassportId,
      passports,
      storageBackend: profRes.storageBackend,
    };
  }

  /**
   * Updates a `CharacterPassport` cleanly while strictly preserving:
   * - Private `hiddenFortune` (never flattened, nulled, or silently discarded!)
   * - Legitimate `0`, `false`, `[]`, `null` edge values
   * - Unrecognized `extensions.*` namespaces
   * - Optimistic revision checking when `options.expectedRevision` is specified.
   */
  async updateCharacterPassport(passportId, patch = {}, options = {}) {
    if (typeof passportId !== 'string' || !passportId.trim()) {
      return makeFailure('VALIDATION_FAILED', 'updateCharacterPassport requires a non-empty passportId');
    }
    if (!isPlainObject(patch)) {
      return makeFailure('VALIDATION_FAILED', 'CharacterPassport update patch must be a plain object');
    }
    const serialCheck = validateSavePayloadSerializability(patch);
    if (!serialCheck.ok) {
      return makeFailure(serialCheck.code || 'VALIDATION_FAILED', serialCheck.message, {
        path: serialCheck.path,
      });
    }

    const safeId = sanitizePortableIdentifier(passportId, 'pass_default');
    const key = buildPortablePassportKey(safeId);

    return this._enqueueOp(`passport::${safeId}`, async () => {
      const existingRes = await this._readSignedObject(
        key,
        'PASSPORT_NOT_FOUND',
        `CharacterPassport "${safeId}"`
      );
      if (!existingRes.ok) return existingRes;
      const existing = existingRes.data;

      if (
        options.expectedRevision !== undefined &&
        existing.revision !== options.expectedRevision
      ) {
        return makeFailure(
          'REVISION_CONFLICT',
          `Passport "${safeId}" revision conflict: expected ${options.expectedRevision}, stored ${existing.revision}`,
          { recoverable: true, currentRevision: existing.revision }
        );
      }

      const cleanPatch = scrubForbiddenAffinityKeysDeep(cloneDeep(patch));
      // Prevent callers from accidentally flattening/wiping private hiddenFortune!
      const incomingFortune = cleanPatch.hiddenFortune;
      delete cleanPatch.hiddenFortune;
      delete cleanPatch.passportId;
      delete cleanPatch.profileId;
      delete cleanPatch.checksum;
      delete cleanPatch.crc32Signature;

      const merged = deepMergePreservingFalsy(existing, cleanPatch);

      // Preserve existing hiddenFortune unless explicitly allowed and valid 4-lane vector provided
      if (
        options.allowFortuneReseed === true &&
        isPlainObject(incomingFortune) &&
        Array.isArray(incomingFortune.seedVector) &&
        incomingFortune.seedVector.length === 4
      ) {
        merged.hiddenFortune = preserveHiddenFortune(incomingFortune, `${existing.profileId}:${safeId}`);
      } else {
        merged.hiddenFortune = preserveHiddenFortune(
          existing.hiddenFortune,
          `${existing.profileId}:${safeId}`
        );
      }

      // Normalize any newly added inventory items so every item has a deterministic instanceId
      if (Array.isArray(merged.possessions?.inventory)) {
        merged.possessions.inventory = normalizePortableItems(
          merged.possessions.inventory,
          safeId,
          `upd_${existing.revision + 1}`
        );
      }

      merged.passportId = safeId;
      merged.profileId = existing.profileId;
      merged.revision = (Number.isInteger(existing.revision) ? existing.revision : 1) + 1;
      merged.updatedAtUtc = options.updatedAtUtc || new Date().toISOString();

      const written = await this._writeSignedObject(key, merged);
      if (!written.ok) return written;
      return {
        ok: true,
        passport: written.data,
        storageBackend: written.storageBackend,
      };
    });
  }

  async archiveCharacterPassport(passportId, options = {}) {
    if (typeof passportId !== 'string' || !passportId.trim()) {
      return makeFailure('VALIDATION_FAILED', 'archiveCharacterPassport requires a non-empty passportId');
    }
    const safeId = sanitizePortableIdentifier(passportId, 'pass_default');
    const passRes = await this.getCharacterPassport(safeId);
    if (!passRes.ok) return passRes;

    const passport = passRes.passport;
    if (passport.travelState?.status === 'traveling' && options.force !== true) {
      return makeFailure(
        'PASSPORT_IN_TRAVEL',
        `Cannot archive passport "${safeId}" while traveling; commit return first`,
        { recoverable: true }
      );
    }

    const safeProfileId = passport.profileId;
    const profileKey = buildPortableProfileKey(safeProfileId);
    const passportKey = buildPortablePassportKey(safeId);

    return this._enqueueOp(`profile::${safeProfileId}`, async () => {
      const profRes = await this._readSignedObject(
        profileKey,
        'PROFILE_NOT_FOUND',
        `Profile "${safeProfileId}"`
      );
      if (!profRes.ok) return profRes;
      const profile = profRes.data;
      const priorProfileRaw = profRes.raw;

      const freshPassRes = await this._readSignedObject(
        passportKey,
        'PASSPORT_NOT_FOUND',
        `CharacterPassport "${safeId}"`
      );
      if (!freshPassRes.ok) return freshPassRes;
      const priorPassRaw = freshPassRes.raw;

      const nowUtc = options.archivedAtUtc || new Date().toISOString();
      const archivedPassport = {
        ...freshPassRes.data,
        archived: true,
        archivedAtUtc: nowUtc,
        updatedAtUtc: nowUtc,
        revision: (Number.isInteger(freshPassRes.data.revision) ? freshPassRes.data.revision : 1) + 1,
      };

      const passWritten = await this._writeSignedObject(passportKey, archivedPassport);
      if (!passWritten.ok) return passWritten;

      const remainingActive = (profile.passportIds || []).filter((id) => id !== safeId);
      const updatedProfile = {
        ...profile,
        revision: (Number.isInteger(profile.revision) ? profile.revision : 1) + 1,
        updatedAtUtc: nowUtc,
        passportIds: remainingActive,
        archivedPassportIds: uniqueStringArray([...(profile.archivedPassportIds || []), safeId]),
        activePassportId:
          profile.activePassportId === safeId
            ? (remainingActive[0] || null)
            : profile.activePassportId,
      };

      const profWritten = await this._writeSignedObject(profileKey, updatedProfile);
      if (!profWritten.ok) {
        await this._restoreRaw(passportKey, priorPassRaw);
        await this._restoreRaw(profileKey, priorProfileRaw);
        return profWritten;
      }

      return {
        ok: true,
        passport: passWritten.data,
        profile: profWritten.data,
        storageBackend: profWritten.storageBackend,
      };
    });
  }

  async setActiveCharacterPassport(profileId, passportId) {
    const safeProfileId = sanitizePortableIdentifier(profileId, DEFAULT_LOCAL_PROFILE_ID);
    const safePassportId = sanitizePortableIdentifier(passportId, 'pass_default');
    const profileKey = buildPortableProfileKey(safeProfileId);

    return this._enqueueOp(`profile::${safeProfileId}`, async () => {
      const [profRes, passRes] = await Promise.all([
        this._readSignedObject(profileKey, 'PROFILE_NOT_FOUND', `Profile "${safeProfileId}"`),
        this.getCharacterPassport(safePassportId),
      ]);
      if (!profRes.ok) return profRes;
      if (!passRes.ok) return passRes;

      if (passRes.passport.profileId !== safeProfileId) {
        return makeFailure(
          'PROFILE_OWNERSHIP_MISMATCH',
          `Passport "${safePassportId}" does not belong to profile "${safeProfileId}"`
        );
      }
      if (passRes.passport.archived) {
        return makeFailure(
          'PASSPORT_ARCHIVED',
          `Cannot activate archived passport "${safePassportId}"`
        );
      }

      const updatedProfile = {
        ...profRes.data,
        activePassportId: safePassportId,
        revision: (Number.isInteger(profRes.data.revision) ? profRes.data.revision : 1) + 1,
        updatedAtUtc: new Date().toISOString(),
      };
      const written = await this._writeSignedObject(profileKey, updatedProfile);
      if (!written.ok) return written;
      return {
        ok: true,
        profile: written.data,
        passport: passRes.passport,
        storageBackend: written.storageBackend,
      };
    });
  }

  /* ------------------------------------------------------------------------
   * 3. WORLD LIBRARY (Multiple Worlds Per Profile: free_random + official_standard)
   * ---------------------------------------------------------------------- */

  async createWorldInstance(profileId, worldSpec = {}) {
    if (typeof profileId !== 'string' || !profileId.trim()) {
      return makeFailure('VALIDATION_FAILED', 'createWorldInstance requires a non-empty profileId');
    }
    if (!isPlainObject(worldSpec)) {
      return makeFailure('VALIDATION_FAILED', 'worldSpec must be a plain object');
    }

    const safeProfileId = sanitizePortableIdentifier(profileId, DEFAULT_LOCAL_PROFILE_ID);
    const profileKey = buildPortableProfileKey(safeProfileId);

    return this._enqueueOp(`profile::${safeProfileId}`, async () => {
      const profRes = await this._readSignedObject(
        profileKey,
        'PROFILE_NOT_FOUND',
        `Profile "${safeProfileId}"`
      );
      if (!profRes.ok) return profRes;
      const profile = profRes.data;
      const priorProfileRaw = profRes.raw;

      const rawMode = String(worldSpec.worldMode || WORLD_MODES.FREE_RANDOM).trim().toLowerCase();
      if (rawMode !== WORLD_MODES.FREE_RANDOM && rawMode !== WORLD_MODES.OFFICIAL_STANDARD) {
        return makeFailure(
          'INVALID_WORLD_MODE',
          `Unsupported worldMode "${rawMode}"; expected "free_random" or "official_standard"`
        );
      }

      let preset = null;
      if (rawMode === WORLD_MODES.OFFICIAL_STANDARD) {
        const requestedPresetId = nonEmptyStringOr(worldSpec.presetId, 'standard_01');
        preset = OFFICIAL_STANDARD_PRESETS[requestedPresetId] || null;
        if (!preset) {
          return makeFailure(
            'UNKNOWN_WORLD_PRESET',
            `Unknown official_standard presetId "${requestedPresetId}"`
          );
        }
      }

      const worldId = worldSpec.worldId
        ? sanitizePortableIdentifier(worldSpec.worldId, 'world_custom')
        : nextUniqueId('world', `${safeProfileId}:${rawMode}:${worldSpec.worldSeed || preset?.worldSeed || 'rnd'}:${profile.worldIds.length}`);
      const worldKey = buildPortableWorldKey(worldId);

      const existingWorld = await this._readRaw(worldKey);
      if (!existingWorld.ok) return existingWorld;
      if (typeof existingWorld.value === 'string' && isValidJsonObjectString(existingWorld.value)) {
        return makeFailure('WORLD_ALREADY_EXISTS', `WorldInstance "${worldId}" already exists`, {
          worldId,
        });
      }

      const nowUtc = worldSpec.createdAtUtc || new Date().toISOString();
      const worldSeed = preset
        ? preset.worldSeed
        : nonEmptyStringOr(
            worldSpec.worldSeed ?? worldSpec.seed,
            `CINDER-${computeDeterministicPortableHash(worldId, 'free_world_seed_v1').slice(0, 8).toUpperCase()}`
          );
      const generatorVersion = preset
        ? preset.generatorVersion
        : Math.max(1, Math.floor(finiteNumberOr(worldSpec.generatorVersion, 2)));
      const hubTopologyVersion = preset
        ? preset.hubTopologyVersion
        : Math.max(1, Math.floor(finiteNumberOr(worldSpec.hubTopologyVersion, 1)));
      const rarityPlanVersion = preset
        ? preset.rarityPlanVersion
        : Math.max(1, Math.floor(finiteNumberOr(worldSpec.rarityPlanVersion, 1)));
      const rulesetHash = preset
        ? preset.rulesetHash
        : nonEmptyStringOr(worldSpec.rulesetHash, 'ruleset_cinder_v20_free');
      const gameplayManifestHash = preset
        ? preset.gameplayManifestHash
        : nonEmptyStringOr(worldSpec.gameplayManifestHash, 'manifest_cinder_v20_free');

      const defaultRegionId = nonEmptyStringOr(worldSpec.regionId, 'anchor_mill_gorge');
      const defaultRegionName = nonEmptyStringOr(worldSpec.regionName, '碎石水车峡谷驿');

      const worldInstance = {
        version: WORLD_INSTANCE_SCHEMA_VERSION,
        worldId,
        ownerProfileId: safeProfileId,
        campaignId: nonEmptyStringOr(worldSpec.campaignId, `camp_${worldId}`),
        slotId: 'initial',
        gameVersion: nonEmptyStringOr(worldSpec.gameVersion, '1.0.0-v20'),
        worldName: nonEmptyStringOr(
          worldSpec.worldName,
          preset ? preset.worldNameZh : `自由随机大陆·${worldSeed.slice(-4).toUpperCase()}`
        ),
        worldMode: rawMode,
        presetId: preset ? preset.presetId : null,
        revision: 1,
        archived: false,
        createdAtUtc: nowUtc,
        updatedAtUtc: nowUtc,
        worldSeed,
        generation: {
          worldSeed,
          worldMode: rawMode,
          presetId: preset ? preset.presetId : null,
          generatorVersion,
          hubTopologyVersion,
          rulesetHash,
          gameplayManifestHash,
          rarityPlanVersion,
        },
        difficultyId: nonEmptyStringOr(worldSpec.difficultyId, 'balanced'),
        regionId: defaultRegionId,
        regionName: defaultRegionName,
        clock: isPlainObject(worldSpec.clock)
          ? cloneDeep(worldSpec.clock)
          : {
              schemaVersion: 1,
              totalGameSeconds: 0,
              fractionalSecond: 0,
              epochDay: 0,
              calendarId: 'cinder_imperial',
              baseRate: 60,
              lastEventSequence: 0,
            },
        regionIndex: {
          activeRegionId: defaultRegionId,
          revisions: { [defaultRegionId]: 1 },
        },
        regionDeltas: isPlainObject(worldSpec.regionDeltas)
          ? scrubForbiddenAffinityKeysDeep(cloneDeep(worldSpec.regionDeltas))
          : { legacyWorldDeltas: {}, byRegionId: {} },
        worldFlags: isPlainObject(worldSpec.worldFlags)
          ? scrubForbiddenAffinityKeysDeep(cloneDeep(worldSpec.worldFlags))
          : {},
        settlements: Array.isArray(worldSpec.settlements) ? cloneDeep(worldSpec.settlements) : [],
        territoryPlots: Array.isArray(worldSpec.territoryPlots ?? worldSpec.plots)
          ? scrubForbiddenAffinityKeysDeep(cloneDeep(worldSpec.territoryPlots ?? worldSpec.plots))
          : [],
        deepwellProgress: {
          deepwellId: `deepwell_${worldId}`,
          deepestFloorReached: 0,
          unlockedEntrances: ['enclave_caravan_greysail_cove_port'],
          defeatedBossIds: [],
          claimedFloorRewardKeys: [],
          floorStates: {},
          ...(isPlainObject(worldSpec.deepwellProgress) ? cloneDeep(worldSpec.deepwellProgress) : {}),
        },
        worldRarityState: {
          planVersion: rarityPlanVersion,
          budgetLedger: { T1: 0, T2: 0, T3: 0, T4: 0 },
          reservedEncounterIds: [],
          revealedEncounterIds: [],
          resolvedEncounterIds: [],
          claimedUniqueKeys: [],
          ...(isPlainObject(worldSpec.worldRarityState)
            ? scrubForbiddenAffinityKeysDeep(cloneDeep(worldSpec.worldRarityState))
            : {}),
        },
        rarityTuningOverrides: isPlainObject(worldSpec.rarityTuningOverrides)
          ? cloneDeep(worldSpec.rarityTuningOverrides)
          : {},
        memberships: {},
        economy: isPlainObject(worldSpec.economy) ? cloneDeep(worldSpec.economy) : null,
        ecology: isPlainObject(worldSpec.ecology) ? cloneDeep(worldSpec.ecology) : null,
        questState: isPlainObject(worldSpec.questState) ? cloneDeep(worldSpec.questState) : null,
        systems: {
          combat: null,
          quests: null,
          maritime: null,
          leasedPremises: null,
          economy: null,
          companions: null,
          ...(isPlainObject(worldSpec.systems) ? cloneDeep(worldSpec.systems) : {}),
        },
        partySnapshot: Array.isArray(worldSpec.partySnapshot) ? cloneDeep(worldSpec.partySnapshot) : [],
        rngState: isPlainObject(worldSpec.rngState) ? cloneDeep(worldSpec.rngState) : null,
        transactionJournal: {
          lastCommitId: null,
          lastTransactionId: null,
          commitSeq: 0,
        },
        v19Fidelity: isPlainObject(worldSpec.v19Fidelity) ? cloneDeep(worldSpec.v19Fidelity) : null,
        extensions: isPlainObject(worldSpec.extensions) ? cloneDeep(worldSpec.extensions) : {},
      };

      const worldWritten = await this._writeSignedObject(worldKey, worldInstance);
      if (!worldWritten.ok) return worldWritten;

      const updatedProfile = {
        ...profile,
        revision: (Number.isInteger(profile.revision) ? profile.revision : 1) + 1,
        updatedAtUtc: nowUtc,
        worldIds: uniqueStringArray([...profile.worldIds, worldId]),
        activeWorldId: profile.activeWorldId || worldId,
      };
      const profWritten = await this._writeSignedObject(profileKey, updatedProfile);
      if (!profWritten.ok) {
        await this._restoreRaw(worldKey, null);
        await this._restoreRaw(profileKey, priorProfileRaw);
        return profWritten;
      }

      return {
        ok: true,
        worldInstance: worldWritten.data,
        profile: profWritten.data,
        storageBackend: worldWritten.storageBackend,
      };
    });
  }

  async getWorldInstance(worldId) {
    if (typeof worldId !== 'string' || !worldId.trim()) {
      return makeFailure('VALIDATION_FAILED', 'getWorldInstance requires a non-empty worldId');
    }
    const safeId = sanitizePortableIdentifier(worldId, 'world_default');
    const res = await this._readSignedObject(
      buildPortableWorldKey(safeId),
      'WORLD_NOT_FOUND',
      `WorldInstance "${safeId}"`
    );
    if (!res.ok) return res;
    return {
      ok: true,
      worldInstance: res.data,
      storageBackend: res.storageBackend,
    };
  }

  async listWorldInstances(profileId, options = {}) {
    const profRes = await this.getProfile(profileId);
    if (!profRes.ok) return { ...profRes, worlds: [] };
    const profile = profRes.profile;
    const includeArchived = options.includeArchived === true;
    const ids = includeArchived
      ? uniqueStringArray([...profile.worldIds, ...(profile.archivedWorldIds || [])])
      : [...profile.worldIds];

    const worlds = [];
    for (const wid of ids) {
      const wRes = await this.getWorldInstance(wid);
      if (wRes.ok) {
        worlds.push(wRes.worldInstance);
      }
    }
    return {
      ok: true,
      profileId: profile.profileId,
      activeWorldId: profile.activeWorldId,
      worlds,
      storageBackend: profRes.storageBackend,
    };
  }

  async updateWorldInstance(worldId, patch = {}, options = {}) {
    if (typeof worldId !== 'string' || !worldId.trim()) {
      return makeFailure('VALIDATION_FAILED', 'updateWorldInstance requires a non-empty worldId');
    }
    if (!isPlainObject(patch)) {
      return makeFailure('VALIDATION_FAILED', 'WorldInstance update patch must be a plain object');
    }
    const serialCheck = validateSavePayloadSerializability(patch);
    if (!serialCheck.ok) {
      return makeFailure(serialCheck.code || 'VALIDATION_FAILED', serialCheck.message, {
        path: serialCheck.path,
      });
    }

    const safeId = sanitizePortableIdentifier(worldId, 'world_default');
    const key = buildPortableWorldKey(safeId);

    return this._enqueueOp(`world::${safeId}`, async () => {
      const existingRes = await this._readSignedObject(
        key,
        'WORLD_NOT_FOUND',
        `WorldInstance "${safeId}"`
      );
      if (!existingRes.ok) return existingRes;
      const existing = existingRes.data;

      if (
        options.expectedRevision !== undefined &&
        existing.revision !== options.expectedRevision
      ) {
        return makeFailure(
          'REVISION_CONFLICT',
          `WorldInstance "${safeId}" revision conflict: expected ${options.expectedRevision}, stored ${existing.revision}`,
          { recoverable: true, currentRevision: existing.revision }
        );
      }

      const cleanPatch = scrubForbiddenAffinityKeysDeep(cloneDeep(patch));
      delete cleanPatch.worldId;
      delete cleanPatch.ownerProfileId;
      delete cleanPatch.checksum;
      delete cleanPatch.crc32Signature;

      const merged = deepMergePreservingFalsy(existing, cleanPatch);
      merged.worldId = safeId;
      merged.ownerProfileId = existing.ownerProfileId;
      merged.revision = (Number.isInteger(existing.revision) ? existing.revision : 1) + 1;
      merged.updatedAtUtc = options.updatedAtUtc || new Date().toISOString();

      const written = await this._writeSignedObject(key, merged);
      if (!written.ok) return written;
      return {
        ok: true,
        worldInstance: written.data,
        storageBackend: written.storageBackend,
      };
    });
  }

  /**
   * Binds any of the user's characters (`passportId`) to enter/visit any of their
   * own worlds (`worldId`), OR to visit an external friend's world when
   * `options.externalWorldDescriptor` is provided.
   */
  async bindCharacterToWorld(passportId, worldId, options = {}) {
    if (typeof passportId !== 'string' || !passportId.trim()) {
      return makeFailure('VALIDATION_FAILED', 'bindCharacterToWorld requires a non-empty passportId');
    }
    if (typeof worldId !== 'string' || !worldId.trim()) {
      return makeFailure('VALIDATION_FAILED', 'bindCharacterToWorld requires a non-empty worldId');
    }

    const safePassportId = sanitizePortableIdentifier(passportId, 'pass_default');
    const safeWorldId = sanitizePortableIdentifier(worldId, 'world_default');
    const passRead = await this.getCharacterPassport(safePassportId);
    if (!passRead.ok) return passRead;

    const safeProfileId = passRead.passport.profileId;
    const profileKey = buildPortableProfileKey(safeProfileId);
    const passportKey = buildPortablePassportKey(safePassportId);
    const worldKey = buildPortableWorldKey(safeWorldId);

    return this._enqueueOp(`profile::${safeProfileId}`, async () => {
      const [profRes, freshPassRes] = await Promise.all([
        this._readSignedObject(profileKey, 'PROFILE_NOT_FOUND', `Profile "${safeProfileId}"`),
        this._readSignedObject(passportKey, 'PASSPORT_NOT_FOUND', `CharacterPassport "${safePassportId}"`),
      ]);
      if (!profRes.ok) return profRes;
      if (!freshPassRes.ok) return freshPassRes;

      const profile = profRes.data;
      const passport = freshPassRes.data;
      if (passport.archived) {
        return makeFailure('PASSPORT_ARCHIVED', `Cannot bind archived passport "${safePassportId}"`);
      }

      const nowUtc = options.boundAtUtc || new Date().toISOString();

      // External friend's world visit mode: never overwrites homeWorldId!
      if (options.externalWorldDescriptor && isPlainObject(options.externalWorldDescriptor)) {
        const updatedPassport = {
          ...passport,
          activeWorldId: safeWorldId,
          revision: (Number.isInteger(passport.revision) ? passport.revision : 1) + 1,
          updatedAtUtc: nowUtc,
        };
        const passWritten = await this._writeSignedObject(passportKey, updatedPassport);
        if (!passWritten.ok) return passWritten;
        return {
          ok: true,
          isExternalVisit: true,
          passport: passWritten.data,
          worldInstance: null,
          externalWorldDescriptor: cloneDeep(options.externalWorldDescriptor),
          profile,
          storageBackend: passWritten.storageBackend,
        };
      }

      // Own world binding
      const worldRes = await this._readSignedObject(
        worldKey,
        'WORLD_NOT_FOUND',
        `WorldInstance "${safeWorldId}"`
      );
      if (!worldRes.ok) return worldRes;
      const world = worldRes.data;

      if (world.ownerProfileId !== safeProfileId && options.allowCrossProfile !== true) {
        return makeFailure(
          'PROFILE_OWNERSHIP_MISMATCH',
          `World "${safeWorldId}" is owned by "${world.ownerProfileId}", not "${safeProfileId}"`
        );
      }

      const priorPassRaw = freshPassRes.raw;
      const priorWorldRaw = worldRes.raw;
      const priorProfileRaw = profRes.raw;

      const existingMembership = isPlainObject(world.memberships?.[safePassportId])
        ? cloneDeep(world.memberships[safePassportId])
        : null;

      const membership = existingMembership
        ? {
            ...existingMembership,
            regionId: nonEmptyStringOr(options.regionId, existingMembership.regionId || world.regionId),
            position: isPlainObject(options.position)
              ? {
                  x: finiteNumberOr(options.position.x, 0),
                  y: finiteNumberOr(options.position.y, 0),
                  z: finiteNumberOr(options.position.z, 0),
                }
              : existingMembership.position,
            lastVisitedAtUtc: nowUtc,
          }
        : {
            membershipId: `mem_${safePassportId}_${safeWorldId}`,
            passportId: safePassportId,
            worldId: safeWorldId,
            role: options.role || (world.ownerProfileId === safeProfileId ? 'owner' : 'visitor'),
            regionId: nonEmptyStringOr(options.regionId, world.regionId || 'anchor_mill_gorge'),
            position: isPlainObject(options.position)
              ? {
                  x: finiteNumberOr(options.position.x, 0),
                  y: finiteNumberOr(options.position.y, 0),
                  z: finiteNumberOr(options.position.z, 0),
                }
              : { x: 0, y: 0, z: 0 },
            walletGoldGp: Math.max(0, finiteNumberOr(options.initialWorldWalletGoldGp, 0)),
            reputationByFaction: {},
            lastVisitedAtUtc: nowUtc,
          };

      const setHome = !passport.homeWorldId || options.setAsHomeWorld === true;
      const updatedPassport = {
        ...passport,
        homeWorldId: setHome ? safeWorldId : passport.homeWorldId,
        activeWorldId: safeWorldId,
        revision: (Number.isInteger(passport.revision) ? passport.revision : 1) + 1,
        updatedAtUtc: nowUtc,
      };
      const updatedWorld = {
        ...world,
        memberships: {
          ...(isPlainObject(world.memberships) ? world.memberships : {}),
          [safePassportId]: membership,
        },
        revision: (Number.isInteger(world.revision) ? world.revision : 1) + 1,
        updatedAtUtc: nowUtc,
      };
      const updatedProfile = {
        ...profile,
        activePassportId: options.activate !== false ? safePassportId : profile.activePassportId,
        activeWorldId: options.activate !== false ? safeWorldId : profile.activeWorldId,
        bindings: {
          ...(isPlainObject(profile.bindings) ? profile.bindings : {}),
          [safePassportId]: {
            homeWorldId: updatedPassport.homeWorldId,
            lastWorldId: safeWorldId,
            boundAtUtc: nowUtc,
          },
        },
        revision: (Number.isInteger(profile.revision) ? profile.revision : 1) + 1,
        updatedAtUtc: nowUtc,
      };

      const passWritten = await this._writeSignedObject(passportKey, updatedPassport);
      if (!passWritten.ok) return passWritten;

      const worldWritten = await this._writeSignedObject(worldKey, updatedWorld);
      if (!worldWritten.ok) {
        await this._restoreRaw(passportKey, priorPassRaw);
        return worldWritten;
      }

      const profWritten = await this._writeSignedObject(profileKey, updatedProfile);
      if (!profWritten.ok) {
        await this._restoreRaw(passportKey, priorPassRaw);
        await this._restoreRaw(worldKey, priorWorldRaw);
        await this._restoreRaw(profileKey, priorProfileRaw);
        return profWritten;
      }

      return {
        ok: true,
        isExternalVisit: false,
        passport: passWritten.data,
        worldInstance: worldWritten.data,
        membership,
        profile: profWritten.data,
        storageBackend: profWritten.storageBackend,
      };
    });
  }

  /* ------------------------------------------------------------------------
   * 4. ACCOUNT-LEVEL SHARED DISCOVERY CODEX
   * ---------------------------------------------------------------------- */

  async recordDiscovery(profileId, entry = {}) {
    if (typeof profileId !== 'string' || !profileId.trim()) {
      return makeFailure('VALIDATION_FAILED', 'recordDiscovery requires a non-empty profileId');
    }
    if (!isPlainObject(entry) || typeof entry.discoveryId !== 'string' || !entry.discoveryId.trim()) {
      return makeFailure('VALIDATION_FAILED', 'recordDiscovery entry requires a non-empty discoveryId');
    }
    const serial = validateSavePayloadSerializability(entry);
    if (!serial.ok) {
      return makeFailure(serial.code || 'VALIDATION_FAILED', serial.message, { path: serial.path });
    }
    if (!isExperiencedJournalEntry(entry)) {
      return makeFailure(
        'UNEXPERIENCED_DISCOVERY_REJECTED',
        'Personal travel journal only records experienced entries; unlit, locked, or placeholder records are rejected',
        {
          recoverable: true,
          rejected: true,
          policy: PERSONAL_JOURNAL_POLICY,
          discoveryId: entry.discoveryId.trim(),
        }
      );
    }

    const safeProfileId = sanitizePortableIdentifier(profileId, DEFAULT_LOCAL_PROFILE_ID);
    const profileKey = buildPortableProfileKey(safeProfileId);

    return this._enqueueOp(`profile::${safeProfileId}`, async () => {
      const profRes = await this._readSignedObject(
        profileKey,
        'PROFILE_NOT_FOUND',
        `Profile "${safeProfileId}"`
      );
      if (!profRes.ok) return profRes;
      const profile = profRes.data;

      const codex = isPlainObject(profile.discoveryCodex)
        ? cloneDeep(profile.discoveryCodex)
        : {
            version: 1,
            profileId: safeProfileId,
            totalDiscoveries: 0,
            entriesById: {},
            byCategory: {},
            provenanceRegistry: {},
            updatedAtUtc: new Date().toISOString(),
          };
      codex.entriesById = isPlainObject(codex.entriesById) ? codex.entriesById : {};
      codex.byCategory = isPlainObject(codex.byCategory) ? codex.byCategory : {};
      codex.provenanceRegistry = isPlainObject(codex.provenanceRegistry)
        ? codex.provenanceRegistry
        : {};

      const cleanEntry = stripChecklistFieldsDeep(scrubForbiddenAffinityKeysDeep(cloneDeep(entry)));
      const discoveryId = cleanEntry.discoveryId.trim();
      const category = nonEmptyStringOr(cleanEntry.category, 'encounter');
      const discoveredByPassportId = nonEmptyStringOr(
        cleanEntry.discoveredByPassportId ?? cleanEntry.witnessPassportId ?? cleanEntry.passportId,
        profile.activePassportId || 'unknown_passport'
      );
      const originWorldId = cleanEntry.originWorldId ?? cleanEntry.worldId ?? null;
      const nowUtc =
        nonEmptyStringOr(cleanEntry.discoveredAtUtc ?? cleanEntry.firstWitnessedAt, null) ||
        new Date().toISOString();
      const cleanMetadata = isPlainObject(cleanEntry.metadata)
        ? stripChecklistFieldsDeep(cloneDeep(cleanEntry.metadata))
        : {};
      const noteZh = nonEmptyStringOr(
        cleanEntry.noteZh ?? cleanEntry.summaryZh ?? cleanMetadata.noteZh ?? cleanMetadata.summaryZh,
        null
      );
      const originLabelZh = nonEmptyStringOr(
        cleanEntry.originLabelZh ?? cleanMetadata.originLabelZh,
        null
      );
      const worldLabelZh = nonEmptyStringOr(
        cleanEntry.worldLabelZh ?? cleanEntry.originWorldName ?? cleanMetadata.worldLabelZh,
        null
      );

      const existing = codex.entriesById[discoveryId];
      let isNewDiscovery = false;
      let storedEntry;

      if (!existing) {
        isNewDiscovery = true;
        storedEntry = {
          discoveryId,
          category,
          titleKey: cleanEntry.titleKey ?? null,
          titleZh: cleanEntry.titleZh ?? null,
          ...(noteZh ? { noteZh } : {}),
          ...(originLabelZh ? { originLabelZh } : {}),
          ...(worldLabelZh ? { worldLabelZh } : {}),
          rarityTier: Math.max(0, Math.min(4, Math.floor(finiteNumberOr(cleanEntry.rarityTier, 1)))),
          firstDiscoveredAtUtc: nowUtc,
          lastDiscoveredAtUtc: nowUtc,
          firstDiscoveredByPassportId: discoveredByPassportId,
          firstOriginWorldId: originWorldId,
          originWorldSeedDigest: cleanEntry.originWorldSeedDigest ?? null,
          discoveringPassportIds: [discoveredByPassportId],
          discoveredInWorldIds: originWorldId ? [originWorldId] : [],
          occurrenceCount: 1,
          provenanceStamp: isPlainObject(cleanEntry.provenanceStamp)
            ? cloneDeep(cleanEntry.provenanceStamp)
            : null,
          metadata: cleanMetadata,
        };
        codex.entriesById[discoveryId] = storedEntry;
        codex.totalDiscoveries = Object.keys(codex.entriesById).length;
        codex.byCategory[category] = uniqueStringArray([
          ...(Array.isArray(codex.byCategory[category]) ? codex.byCategory[category] : []),
          discoveryId,
        ]);
      } else {
        storedEntry = {
          ...existing,
          ...(noteZh && !existing.noteZh ? { noteZh } : {}),
          ...(originLabelZh && !existing.originLabelZh ? { originLabelZh } : {}),
          ...(worldLabelZh && !existing.worldLabelZh ? { worldLabelZh } : {}),
          lastDiscoveredAtUtc: nowUtc,
          discoveringPassportIds: uniqueStringArray([
            ...(existing.discoveringPassportIds || []),
            discoveredByPassportId,
          ]),
          discoveredInWorldIds: originWorldId
            ? uniqueStringArray([...(existing.discoveredInWorldIds || []), originWorldId])
            : [...(existing.discoveredInWorldIds || [])],
          occurrenceCount: (Number.isInteger(existing.occurrenceCount) ? existing.occurrenceCount : 1) + 1,
          provenanceStamp:
            existing.provenanceStamp ||
            (isPlainObject(cleanEntry.provenanceStamp) ? cloneDeep(cleanEntry.provenanceStamp) : null),
        };
        codex.entriesById[discoveryId] = storedEntry;
      }

      if (isPlainObject(cleanEntry.provenanceStamp) && cleanEntry.provenanceStamp.instanceId) {
        codex.provenanceRegistry[cleanEntry.provenanceStamp.instanceId] = {
          ...cloneDeep(cleanEntry.provenanceStamp),
          discoveryId,
          recordedAtUtc: nowUtc,
        };
      }
      codex.updatedAtUtc = nowUtc;

      const updatedProfile = {
        ...profile,
        discoveryCodex: codex,
        revision: (Number.isInteger(profile.revision) ? profile.revision : 1) + 1,
        updatedAtUtc: nowUtc,
      };
      const written = await this._writeSignedObject(profileKey, updatedProfile);
      if (!written.ok) return written;

      return {
        ok: true,
        isNewDiscovery,
        entry: storedEntry,
        codex: written.data.discoveryCodex,
        storageBackend: written.storageBackend,
      };
    });
  }

  async getDiscoveryCodex(profileId) {
    const profRes = await this.getProfile(profileId);
    if (!profRes.ok) return profRes;
    return {
      ok: true,
      profileId: profRes.profile.profileId,
      codex: cloneDeep(profRes.profile.discoveryCodex),
      storageBackend: profRes.storageBackend,
    };
  }

  /**
   * Returns a pure Personal Travel Journal view containing ONLY actually experienced
   * entries across the profile's characters and worlds, strictly excluding unlit/locked
   * slots, catalog totals, completion percentages, and zero-count category tabs.
   */
  async getPersonalTravelJournal(profileId, options = {}) {
    const profRes = await this.getProfile(profileId);
    if (!profRes.ok) return profRes;
    const profile = profRes.profile;
    const codex = isPlainObject(profile.discoveryCodex) ? profile.discoveryCodex : {};
    const rawEntries = isPlainObject(codex.entriesById) ? Object.values(codex.entriesById) : [];

    const opts = isPlainObject(options) ? options : {};
    const worldNameById = isPlainObject(opts.worldNameById) ? { ...opts.worldNameById } : {};
    const worldIdsToResolve = uniqueStringArray([
      ...(Array.isArray(profile.worldIds) ? profile.worldIds : []),
      ...(Array.isArray(profile.archivedWorldIds) ? profile.archivedWorldIds : []),
    ]);
    for (const wid of worldIdsToResolve) {
      if (worldNameById[wid]) continue;
      const wRes = await this.getWorldInstance(wid);
      if (wRes.ok && nonEmptyStringOr(wRes.worldInstance?.worldName, null)) {
        worldNameById[wid] = wRes.worldInstance.worldName.trim();
      }
    }

    const journalView = buildPersonalTravelJournalView(rawEntries, {
      ...opts,
      worldNameById,
    });

    return {
      ok: true,
      profileId: profile.profileId,
      ...journalView,
      journal: cloneDeep(journalView),
      storageBackend: profRes.storageBackend,
    };
  }

  /* ------------------------------------------------------------------------
   * 5. ACCOUNT-LEVEL HEIRLOOM STASH (Safe Transfer Between Own Characters)
   * ---------------------------------------------------------------------- */

  async getHeirloomStash(profileId) {
    const profRes = await this.getProfile(profileId);
    if (!profRes.ok) return profRes;
    return {
      ok: true,
      profileId: profRes.profile.profileId,
      stash: cloneDeep(profRes.profile.heirloomStash),
      storageBackend: profRes.storageBackend,
    };
  }

  async depositHeirloomItem(profileId, passportId, instanceId, options = {}) {
    if (!profileId || !passportId || !instanceId) {
      return makeFailure(
        'VALIDATION_FAILED',
        'depositHeirloomItem requires profileId, passportId, and instanceId'
      );
    }
    const safeProfileId = sanitizePortableIdentifier(profileId, DEFAULT_LOCAL_PROFILE_ID);
    const safePassportId = sanitizePortableIdentifier(passportId, 'pass_default');
    const targetInstId = String(instanceId).trim();
    const profileKey = buildPortableProfileKey(safeProfileId);
    const passportKey = buildPortablePassportKey(safePassportId);

    return this._enqueueOp(`profile::${safeProfileId}`, async () => {
      const [profRes, passRes] = await Promise.all([
        this._readSignedObject(profileKey, 'PROFILE_NOT_FOUND', `Profile "${safeProfileId}"`),
        this._readSignedObject(passportKey, 'PASSPORT_NOT_FOUND', `CharacterPassport "${safePassportId}"`),
      ]);
      if (!profRes.ok) return profRes;
      if (!passRes.ok) return passRes;

      const profile = profRes.data;
      const passport = passRes.data;
      if (passport.profileId !== safeProfileId) {
        return makeFailure(
          'PROFILE_OWNERSHIP_MISMATCH',
          `Passport "${safePassportId}" does not belong to profile "${safeProfileId}"`
        );
      }
      if (passport.travelState?.status === 'traveling') {
        return makeFailure(
          'PASSPORT_IN_TRAVEL',
          `Cannot deposit heirloom item while passport "${safePassportId}" is traveling`
        );
      }

      const inventory = Array.isArray(passport.possessions?.inventory)
        ? cloneDeep(passport.possessions.inventory)
        : [];
      const itemIdx = inventory.findIndex((it) => it?.instanceId === targetInstId);
      if (itemIdx < 0) {
        return makeFailure(
          'ITEM_NOT_FOUND',
          `Item instance "${targetInstId}" was not found in passport "${safePassportId}" inventory`
        );
      }

      const item = inventory[itemIdx];
      const eligibility = isItemEligibleForHeirloomTransfer(item);
      if (!eligibility.ok) {
        return makeFailure('ITEM_NOT_HEIRLOOM_ELIGIBLE', eligibility.reason, {
          instanceId: targetInstId,
        });
      }

      const stash = isPlainObject(profile.heirloomStash)
        ? cloneDeep(profile.heirloomStash)
        : { version: 1, capacity: DEFAULT_HEIRLOOM_STASH_CAPACITY, items: [], transferLog: [], revision: 1 };
      if (stash.items.some((it) => it?.instanceId === targetInstId)) {
        return makeFailure(
          'DUPLICATE_ITEM_INSTANCE',
          `Item instance "${targetInstId}" already exists in heirloomStash`
        );
      }
      if (stash.items.length >= stash.capacity) {
        return makeFailure('HEIRLOOM_STASH_FULL', `Heirloom stash capacity (${stash.capacity}) reached`);
      }

      // Check equipped slot conflict
      const equippedBySlot = isPlainObject(passport.possessions?.equippedBySlot)
        ? cloneDeep(passport.possessions.equippedBySlot)
        : {};
      for (const [slotName, eqVal] of Object.entries(equippedBySlot)) {
        if (eqVal === targetInstId) {
          if (options.allowUnequip !== true) {
            return makeFailure(
              'ITEM_CURRENTLY_EQUIPPED',
              `Item "${targetInstId}" is equipped in slot "${slotName}"; unequip or pass allowUnequip: true`
            );
          }
          equippedBySlot[slotName] = null;
        }
      }

      const nowUtc = options.transferredAtUtc || new Date().toISOString();
      inventory.splice(itemIdx, 1);

      const stashedItem = {
        ...item,
        custodyHistory: [
          ...(Array.isArray(item.custodyHistory) ? item.custodyHistory : []),
          {
            action: 'deposited_to_heirloom_stash',
            fromPassportId: safePassportId,
            atUtc: nowUtc,
          },
        ],
      };
      stash.items.push(stashedItem);
      stash.revision = (Number.isInteger(stash.revision) ? stash.revision : 1) + 1;
      stash.transferLog = [
        ...(Array.isArray(stash.transferLog) ? stash.transferLog : []),
        {
          action: 'deposit',
          instanceId: targetInstId,
          itemId: item.id,
          fromPassportId: safePassportId,
          toPassportId: null,
          atUtc: nowUtc,
        },
      ];

      const updatedPassport = {
        ...passport,
        possessions: {
          ...passport.possessions,
          inventory,
          equippedBySlot,
        },
        revision: (Number.isInteger(passport.revision) ? passport.revision : 1) + 1,
        updatedAtUtc: nowUtc,
      };
      const updatedProfile = {
        ...profile,
        heirloomStash: stash,
        revision: (Number.isInteger(profile.revision) ? profile.revision : 1) + 1,
        updatedAtUtc: nowUtc,
      };

      const passWritten = await this._writeSignedObject(passportKey, updatedPassport);
      if (!passWritten.ok) return passWritten;

      const profWritten = await this._writeSignedObject(profileKey, updatedProfile);
      if (!profWritten.ok) {
        await this._restoreRaw(passportKey, passRes.raw);
        return profWritten;
      }

      return {
        ok: true,
        item: stashedItem,
        passport: passWritten.data,
        stash: profWritten.data.heirloomStash,
        storageBackend: profWritten.storageBackend,
      };
    });
  }

  async withdrawHeirloomItem(profileId, targetPassportId, instanceId, options = {}) {
    if (!profileId || !targetPassportId || !instanceId) {
      return makeFailure(
        'VALIDATION_FAILED',
        'withdrawHeirloomItem requires profileId, targetPassportId, and instanceId'
      );
    }
    const safeProfileId = sanitizePortableIdentifier(profileId, DEFAULT_LOCAL_PROFILE_ID);
    const safeTargetId = sanitizePortableIdentifier(targetPassportId, 'pass_default');
    const targetInstId = String(instanceId).trim();
    const profileKey = buildPortableProfileKey(safeProfileId);
    const targetKey = buildPortablePassportKey(safeTargetId);

    return this._enqueueOp(`profile::${safeProfileId}`, async () => {
      const [profRes, targetRes] = await Promise.all([
        this._readSignedObject(profileKey, 'PROFILE_NOT_FOUND', `Profile "${safeProfileId}"`),
        this._readSignedObject(targetKey, 'PASSPORT_NOT_FOUND', `CharacterPassport "${safeTargetId}"`),
      ]);
      if (!profRes.ok) return profRes;
      if (!targetRes.ok) return targetRes;

      const profile = profRes.data;
      const targetPassport = targetRes.data;
      if (targetPassport.profileId !== safeProfileId) {
        return makeFailure(
          'PROFILE_OWNERSHIP_MISMATCH',
          `Passport "${safeTargetId}" does not belong to profile "${safeProfileId}"`
        );
      }
      if (targetPassport.archived) {
        return makeFailure('PASSPORT_ARCHIVED', `Cannot withdraw item to archived passport "${safeTargetId}"`);
      }
      if (targetPassport.travelState?.status === 'traveling') {
        return makeFailure(
          'PASSPORT_IN_TRAVEL',
          `Cannot withdraw heirloom item while passport "${safeTargetId}" is traveling`
        );
      }

      const stash = isPlainObject(profile.heirloomStash)
        ? cloneDeep(profile.heirloomStash)
        : { version: 1, capacity: DEFAULT_HEIRLOOM_STASH_CAPACITY, items: [], transferLog: [], revision: 1 };
      const idx = stash.items.findIndex((it) => it?.instanceId === targetInstId);
      if (idx < 0) {
        return makeFailure(
          'ITEM_NOT_FOUND',
          `Item instance "${targetInstId}" was not found in heirloomStash`
        );
      }

      const targetInv = Array.isArray(targetPassport.possessions?.inventory)
        ? cloneDeep(targetPassport.possessions.inventory)
        : [];
      if (targetInv.some((it) => it?.instanceId === targetInstId)) {
        return makeFailure(
          'DUPLICATE_ITEM_INSTANCE',
          `Target passport "${safeTargetId}" already holds instance "${targetInstId}"`
        );
      }

      const nowUtc = options.transferredAtUtc || new Date().toISOString();
      const [stashedItem] = stash.items.splice(idx, 1);
      const withdrawnItem = {
        ...stashedItem,
        custodyHistory: [
          ...(Array.isArray(stashedItem.custodyHistory) ? stashedItem.custodyHistory : []),
          {
            action: 'withdrawn_from_heirloom_stash',
            toPassportId: safeTargetId,
            atUtc: nowUtc,
          },
        ],
      };
      targetInv.push(withdrawnItem);

      const provenanceRefs = isPlainObject(withdrawnItem.provenanceStamp)
        ? uniqueStringArray([...(targetPassport.provenanceRefs || []), targetInstId])
        : [...(targetPassport.provenanceRefs || [])];

      stash.revision = (Number.isInteger(stash.revision) ? stash.revision : 1) + 1;
      stash.transferLog = [
        ...(Array.isArray(stash.transferLog) ? stash.transferLog : []),
        {
          action: 'withdraw',
          instanceId: targetInstId,
          itemId: withdrawnItem.id,
          fromPassportId: null,
          toPassportId: safeTargetId,
          atUtc: nowUtc,
        },
      ];

      const updatedProfile = {
        ...profile,
        heirloomStash: stash,
        revision: (Number.isInteger(profile.revision) ? profile.revision : 1) + 1,
        updatedAtUtc: nowUtc,
      };
      const updatedTarget = {
        ...targetPassport,
        possessions: {
          ...targetPassport.possessions,
          inventory: targetInv,
        },
        provenanceRefs,
        revision: (Number.isInteger(targetPassport.revision) ? targetPassport.revision : 1) + 1,
        updatedAtUtc: nowUtc,
      };

      const profWritten = await this._writeSignedObject(profileKey, updatedProfile);
      if (!profWritten.ok) return profWritten;

      const targetWritten = await this._writeSignedObject(targetKey, updatedTarget);
      if (!targetWritten.ok) {
        await this._restoreRaw(profileKey, profRes.raw);
        return targetWritten;
      }

      return {
        ok: true,
        item: withdrawnItem,
        passport: targetWritten.data,
        stash: profWritten.data.heirloomStash,
        storageBackend: targetWritten.storageBackend,
      };
    });
  }

  /**
   * High-level safe heirloom transfer between two characters owned by the same `profileId`
   * routed through `heirloomStash` with full rollback on error and zero duplication.
   */
  async transferHeirloomItem(profileId, fromPassportId, toPassportId, instanceId, options = {}) {
    if (sanitizePortableIdentifier(fromPassportId, '') === sanitizePortableIdentifier(toPassportId, '')) {
      return makeFailure('VALIDATION_FAILED', 'Cannot transfer heirloom item to the same character');
    }
    const dep = await this.depositHeirloomItem(profileId, fromPassportId, instanceId, options);
    if (!dep.ok) return dep;

    const wdr = await this.withdrawHeirloomItem(profileId, toPassportId, instanceId, options);
    if (!wdr.ok) {
      // Best-effort rollback back to sender so item stays in sender inventory if withdrawal failed
      await this.withdrawHeirloomItem(profileId, fromPassportId, instanceId, options);
      return wdr;
    }

    const fromFresh = await this.getCharacterPassport(fromPassportId);
    return {
      ok: true,
      item: wdr.item,
      fromPassport: fromFresh.ok ? fromFresh.passport : dep.passport,
      toPassport: wdr.passport,
      stash: wdr.stash,
      storageBackend: wdr.storageBackend,
    };
  }

  /* ------------------------------------------------------------------------
   * 6. LEGACY DUAL-SLICE ADOPTION HELPER
   * ---------------------------------------------------------------------- */

  /**
   * Imports a migrated `{ profilePatch, passport, worldInstance }` bundle from
   * `splitLegacyEnvelopeToDualSlice` cleanly into the user's roster without
   * overwriting unrelated characters or worlds.
   */
  async adoptMigratedDualSlice(splitBundle, options = {}) {
    if (
      !isPlainObject(splitBundle) ||
      !isPlainObject(splitBundle.passport) ||
      !isPlainObject(splitBundle.worldInstance)
    ) {
      return makeFailure(
        'VALIDATION_FAILED',
        'adoptMigratedDualSlice requires a valid splitLegacyEnvelopeToDualSlice result'
      );
    }

    const targetProfileId = sanitizePortableIdentifier(
      options.profileId ?? splitBundle.profilePatch?.profileId ?? splitBundle.passport.profileId,
      DEFAULT_LOCAL_PROFILE_ID
    );
    const profEnsure = await this.getOrCreateDefaultProfile({
      profileId: targetProfileId,
      displayName: options.displayName,
    });
    if (!profEnsure.ok) return profEnsure;

    const passport = {
      ...cloneDeep(splitBundle.passport),
      profileId: targetProfileId,
    };
    const worldInstance = {
      ...cloneDeep(splitBundle.worldInstance),
      ownerProfileId: targetProfileId,
    };

    const passportKey = buildPortablePassportKey(passport.passportId);
    const worldKey = buildPortableWorldKey(worldInstance.worldId);
    const profileKey = buildPortableProfileKey(targetProfileId);

    const passWritten = await this._writeSignedObject(passportKey, passport);
    if (!passWritten.ok) return passWritten;
    const worldWritten = await this._writeSignedObject(worldKey, worldInstance);
    if (!worldWritten.ok) return worldWritten;

    const freshProf = await this._readSignedObject(
      profileKey,
      'PROFILE_NOT_FOUND',
      `Profile "${targetProfileId}"`
    );
    if (!freshProf.ok) return freshProf;

    const nowUtc = new Date().toISOString();
    const updatedProfile = {
      ...freshProf.data,
      passportIds: uniqueStringArray([...(freshProf.data.passportIds || []), passport.passportId]),
      worldIds: uniqueStringArray([...(freshProf.data.worldIds || []), worldInstance.worldId]),
      activePassportId: freshProf.data.activePassportId || passport.passportId,
      activeWorldId: freshProf.data.activeWorldId || worldInstance.worldId,
      bindings: {
        ...(isPlainObject(freshProf.data.bindings) ? freshProf.data.bindings : {}),
        [passport.passportId]: {
          homeWorldId: worldInstance.worldId,
          lastWorldId: worldInstance.worldId,
          boundAtUtc: nowUtc,
        },
      },
      revision: (Number.isInteger(freshProf.data.revision) ? freshProf.data.revision : 1) + 1,
      updatedAtUtc: nowUtc,
    };
    const profWritten = await this._writeSignedObject(profileKey, updatedProfile);
    if (!profWritten.ok) return profWritten;

    // Seed any discoveries extracted during migration into account DiscoveryCodex
    if (Array.isArray(splitBundle.profilePatch?.discoveryEntries)) {
      for (const disc of splitBundle.profilePatch.discoveryEntries) {
        await this.recordDiscovery(targetProfileId, disc);
      }
    }

    const latestProf = await this.getProfile(targetProfileId);
    return {
      ok: true,
      profile: latestProf.ok ? latestProf.profile : profWritten.data,
      passport: passWritten.data,
      worldInstance: worldWritten.data,
      storageBackend: profWritten.storageBackend,
    };
  }

  close() {
    if (this._ownsSaveManager && this._saveManager) {
      this._saveManager.close();
    }
  }
}

export function createProfileRosterStore(options = {}) {
  return new ProfileRosterStore(options);
}
