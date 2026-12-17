/**
 * @file src/domain/rewards/ClaimBoxService.js
 * Durable ClaimBox overflow, offline-grant, cross-world settlement, and witness-commemorative
 * delivery manager conforming strictly to `ClaimBoxEntry` (src/contracts/Rewards.d.ts) and
 * `CharacterPassport.claimBox` (src/contracts/Passport.d.ts).
 *
 * Guarantees:
 * - Zero item loss when inventory is full (`INVENTORY_FULL`) or player is offline.
 * - Idempotent enqueue by `(recipientPassportId, claimKey)`: repeated retries return the
 *   existing ClaimBoxEntry without duplicating unique `inst_*` items.
 * - Atomic, idempotent `claimEntry()`: if the target inventory is still full, the entry
 *   remains `'pending'`; once space is available, the exact `PortableItem` (preserving its
 *   `instanceId` and `ProvenanceStamp`) moves into inventory and status becomes `'claimed'`.
 *   Repeated `claimEntry()` calls on an already-claimed entry return an idempotent replay.
 */

import {
  assertValidIdentityId,
  computeDeterministicHash128,
} from '../../core/IdentityIds.js';
import { REWARD_CATEGORIES } from '../../core/RewardCatalog.js';
import {
  validateIdentityId,
  validateProvenanceStamp,
  validateTextHygiene,
} from '../../contracts/validators.js';

export const CLAIM_BOX_REASONS = Object.freeze([
  'inventory_full',
  'offline_grant',
  'cross_world_settlement',
  'witness_commemorative',
]);

export const CLAIM_BOX_STATUSES = Object.freeze(['pending', 'claimed', 'expired']);

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0;
}

function deepCloneJson(value) {
  return JSON.parse(JSON.stringify(value));
}

function captureObjectState(target) {
  const entries = [];
  for (const key of Object.keys(target)) {
    const val = target[key];
    if (val === undefined) {
      entries.push([key, undefined, false]);
    } else if (typeof val === 'function' || typeof val === 'symbol') {
      entries.push([key, val, false]);
    } else {
      entries.push([key, deepCloneJson(val), true]);
    }
  }
  return entries;
}

function restoreObjectStateInPlace(target, entries) {
  const keep = new Set();
  for (let i = 0; i < entries.length; i += 1) {
    keep.add(entries[i][0]);
  }
  for (const key of Object.keys(target)) {
    if (!keep.has(key)) {
      delete target[key];
    }
  }
  for (let i = 0; i < entries.length; i += 1) {
    const [key, val, isJson] = entries[i];
    target[key] = isJson ? deepCloneJson(val) : val;
  }
}

function deepFreeze(value, seen = new WeakSet()) {
  if (value === null || typeof value !== 'object' || seen.has(value)) return value;
  seen.add(value);
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) deepFreeze(value[i], seen);
    return Object.freeze(value);
  }
  for (const key of Object.keys(value)) deepFreeze(value[key], seen);
  return Object.freeze(value);
}

function validatePortableItemForClaimBox(item) {
  if (!isPlainObject(item)) {
    throw new TypeError('ClaimBoxEntry.itemInstance must be a PortableItem plain object');
  }
  const idCheck = validateIdentityId(item.instanceId, 'itemInstance', 'itemInstance.instanceId');
  if (!idCheck.ok) {
    throw new TypeError(idCheck.errors[0].message);
  }
  if (!isNonEmptyString(item.definitionId)) {
    throw new TypeError('PortableItem.definitionId is required');
  }
  if (!Number.isInteger(item.quantity) || item.quantity < 1) {
    throw new TypeError('PortableItem.quantity must be a positive integer');
  }
  if (item.provenance !== undefined) {
    const provCheck = validateProvenanceStamp(item.provenance, 'itemInstance.provenance');
    if (!provCheck.ok) {
      throw new TypeError(`Invalid PortableItem.provenance: ${provCheck.errors[0].message}`);
    }
  }
  const hygiene = validateTextHygiene(item, 'itemInstance');
  if (!hygiene.ok) {
    throw new TypeError(`PortableItem text hygiene violation: ${hygiene.errors[0].message}`);
  }
}

/**
 * Converts a `PortableItem` (`{ instanceId, definitionId, quantity, durability, provenance, ... }`)
 * into an `InventoryService`-compatible unique slot spec preserving `instanceId` and `provenance`.
 */
export function portableItemToInventoryEntrySpec(portableItem) {
  const entry = {
    id: portableItem.definitionId,
    quantity: portableItem.quantity ?? 1,
    instanceId: portableItem.instanceId,
  };
  if (typeof portableItem.durability === 'number' && Number.isFinite(portableItem.durability)) {
    entry.durability = portableItem.durability;
  }
  const meta = {
    ...(isPlainObject(portableItem.metadata) ? deepCloneJson(portableItem.metadata) : {}),
    binding: portableItem.binding,
    lifecycleState: portableItem.lifecycleState,
    originTrustDomain: portableItem.originTrustDomain,
  };
  if (typeof portableItem.maxDurability === 'number') {
    meta.maxDurability = portableItem.maxDurability;
  }
  if (isPlainObject(portableItem.dyeChannels)) {
    meta.dyeChannels = deepCloneJson(portableItem.dyeChannels);
  }
  if (Array.isArray(portableItem.affixIds) && portableItem.affixIds.length > 0) {
    meta.affixIds = [...portableItem.affixIds];
  }
  if (Array.isArray(portableItem.mechanicAffixIds) && portableItem.mechanicAffixIds.length > 0) {
    meta.mechanicAffixIds = [...portableItem.mechanicAffixIds];
  }
  if (portableItem.provenance !== undefined) {
    meta.provenance = deepCloneJson(portableItem.provenance);
  }
  entry.metadata = meta;
  return entry;
}

export class ClaimBoxService {
  constructor(options = {}) {
    /** @type {Map<string, Array<object>>} passportId -> ClaimBoxEntry[] */
    this._boxesByPassport = new Map();
    /** @type {Map<string, string>} `${passportId}::${claimKey}` -> claimEntryId */
    this._entryIdByPassportAndClaimKey = new Map();
    this._clockFn =
      typeof options.nowUtcFn === 'function' ? options.nowUtcFn : () => new Date().toISOString();
    this._revision = 0;
    /** @type {Array<object>} */
    this._activeSavepoints = [];
  }

  _trackExternalObject(obj) {
    if (!isPlainObject(obj) || this._activeSavepoints.length === 0) return;
    for (let i = 0; i < this._activeSavepoints.length; i += 1) {
      const sp = this._activeSavepoints[i];
      if (!sp.externalObjects.has(obj)) {
        sp.externalObjects.set(obj, captureObjectState(obj));
      }
    }
  }

  _trackExternalInventory(inventoryService) {
    if (
      !inventoryService ||
      typeof inventoryService.createSavepoint !== 'function' ||
      typeof inventoryService.rollbackToSavepoint !== 'function' ||
      this._activeSavepoints.length === 0
    ) {
      return;
    }
    for (let i = 0; i < this._activeSavepoints.length; i += 1) {
      const sp = this._activeSavepoints[i];
      if (sp.includeDependencies && !sp.externalInventories.has(inventoryService)) {
        sp.externalInventories.set(inventoryService, inventoryService.createSavepoint(sp.childOpts));
      }
    }
  }

  getRevision() {
    return this._revision;
  }

  _syncToPassportSlice(passport, passportId) {
    if (!isPlainObject(passport) || passport.passportId !== passportId) return;
    const list = this._boxesByPassport.get(passportId) || [];
    passport.claimBox = list.map((e) => deepCloneJson(e));
  }

  _hydrateFromPassportSliceIfNeeded(passport, passportId) {
    if (!isPlainObject(passport) || !Array.isArray(passport.claimBox)) return;
    const bucket = this._boxesByPassport.get(passportId) || [];
    const knownIds = new Set(bucket.map((e) => e.claimEntryId));
    for (const raw of passport.claimBox) {
      if (isPlainObject(raw) && isNonEmptyString(raw.claimEntryId) && !knownIds.has(raw.claimEntryId)) {
        const cloned = deepCloneJson(raw);
        bucket.push(cloned);
        knownIds.add(cloned.claimEntryId);
        if (isNonEmptyString(cloned.claimKey)) {
          this._entryIdByPassportAndClaimKey.set(`${passportId}::${cloned.claimKey}`, cloned.claimEntryId);
        }
      }
    }
    if (bucket.length > 0 && !this._boxesByPassport.has(passportId)) {
      this._boxesByPassport.set(passportId, bucket);
    }
  }

  /**
   * Enqueues a reward into `recipientPassportId`'s durable ClaimBox.
   * Strictly idempotent per `(recipientPassportId, claimKey)`.
   */
  enqueue(input = {}) {
    const recipientPassportId = assertValidIdentityId(
      input.recipientPassportId,
      'passport',
      'recipientPassportId'
    );
    const originWorldId = assertValidIdentityId(input.originWorldId, 'world', 'originWorldId');
    const claimKey = isNonEmptyString(input.claimKey) ? input.claimKey.trim() : null;
    if (!claimKey) {
      throw new TypeError('ClaimBoxService.enqueue requires a non-empty claimKey');
    }

    this._trackExternalObject(input.targetPassport);
    this._hydrateFromPassportSliceIfNeeded(input.targetPassport, recipientPassportId);

    const compositeKey = `${recipientPassportId}::${claimKey}`;
    if (this._entryIdByPassportAndClaimKey.has(compositeKey)) {
      const existingId = this._entryIdByPassportAndClaimKey.get(compositeKey);
      const bucket = this._boxesByPassport.get(recipientPassportId) || [];
      const existing = bucket.find((e) => e.claimEntryId === existingId);
      if (existing) {
        this._syncToPassportSlice(input.targetPassport, recipientPassportId);
        return deepFreeze({
          ok: true,
          idempotentReplay: true,
          entry: deepCloneJson(existing),
        });
      }
    }

    const rewardDefinitionId = isNonEmptyString(input.rewardDefinitionId)
      ? input.rewardDefinitionId.trim()
      : null;
    if (!rewardDefinitionId) {
      throw new TypeError('ClaimBoxService.enqueue requires rewardDefinitionId');
    }

    const category = input.category;
    if (!REWARD_CATEGORIES.includes(category)) {
      throw new TypeError(`Invalid ClaimBoxEntry.category "${String(category)}"`);
    }

    const reason = CLAIM_BOX_REASONS.includes(input.reason) ? input.reason : 'inventory_full';
    const createdAtUtc = isNonEmptyString(input.createdAtUtc)
      ? input.createdAtUtc.trim()
      : this._clockFn();

    if (input.itemInstance !== undefined) {
      validatePortableItemForClaimBox(input.itemInstance);
    }
    if (input.provenance !== undefined) {
      const pCheck = validateProvenanceStamp(input.provenance, 'provenance');
      if (!pCheck.ok) {
        throw new TypeError(`Invalid ClaimBoxEntry.provenance: ${pCheck.errors[0].message}`);
      }
    }

    const hash = computeDeterministicHash128(
      `cinder:claim_box_entry:v1|p=${recipientPassportId}|k=${claimKey}|r=${rewardDefinitionId}`
    );
    const claimEntryId = isNonEmptyString(input.claimEntryId)
      ? input.claimEntryId.trim()
      : `cbe_${hash.slice(0, 20)}`;

    const entry = {
      claimEntryId,
      claimKey,
      recipientPassportId,
      originWorldId,
      rewardDefinitionId,
      category,
      ...(input.itemInstance !== undefined ? { itemInstance: deepCloneJson(input.itemInstance) } : {}),
      ...(isNonEmptyString(input.unlockId) ? { unlockId: input.unlockId.trim() } : {}),
      ...(input.provenance !== undefined ? { provenance: deepCloneJson(input.provenance) } : {}),
      reason,
      status: 'pending',
      createdAtUtc,
      claimedAtUtc: null,
    };

    const hygiene = validateTextHygiene(entry, 'claimBoxEntry');
    if (!hygiene.ok) {
      throw new TypeError(`ClaimBoxEntry text hygiene error: ${hygiene.errors[0].message}`);
    }

    const bucket = this._boxesByPassport.get(recipientPassportId) || [];
    bucket.push(entry);
    this._boxesByPassport.set(recipientPassportId, bucket);
    this._entryIdByPassportAndClaimKey.set(compositeKey, claimEntryId);
    this._revision += 1;

    this._syncToPassportSlice(input.targetPassport, recipientPassportId);

    return deepFreeze({
      ok: true,
      idempotentReplay: false,
      entry: deepCloneJson(entry),
    });
  }

  /**
   * Lists ClaimBox entries for a passport (optionally filtered by `status`).
   */
  listEntries(recipientPassportId, options = {}) {
    assertValidIdentityId(recipientPassportId, 'passport', 'recipientPassportId');
    this._hydrateFromPassportSliceIfNeeded(options.targetPassport, recipientPassportId);
    const bucket = this._boxesByPassport.get(recipientPassportId) || [];
    const filtered = options.status
      ? bucket.filter((e) => e.status === options.status)
      : bucket;
    return deepFreeze(filtered.map((e) => deepCloneJson(e)));
  }

  getEntry(recipientPassportId, claimEntryId) {
    assertValidIdentityId(recipientPassportId, 'passport', 'recipientPassportId');
    const bucket = this._boxesByPassport.get(recipientPassportId) || [];
    const found = bucket.find((e) => e.claimEntryId === claimEntryId) || null;
    return found ? deepFreeze(deepCloneJson(found)) : null;
  }

  /**
   * Atomically withdraws a pending ClaimBoxEntry into the character's live inventory/passport.
   * - If already `'claimed'`, returns `{ ok: true, idempotentReplay: true, entry }` (0 duplication).
   * - If `inventoryService` is still full, keeps status `'pending'` and returns `{ ok: false, code: 'INVENTORY_STILL_FULL' }` (0 loss).
   */
  claimEntry(params = {}) {
    const recipientPassportId = assertValidIdentityId(
      params.recipientPassportId,
      'passport',
      'recipientPassportId'
    );
    const claimEntryId = isNonEmptyString(params.claimEntryId) ? params.claimEntryId.trim() : null;
    if (!claimEntryId) {
      return deepFreeze({
        ok: false,
        code: 'MISSING_CLAIM_ENTRY_ID',
        message: 'claimEntryId is required',
      });
    }

    const targetPassport = isPlainObject(params.targetPassport) ? params.targetPassport : null;
    this._trackExternalObject(targetPassport);
    this._hydrateFromPassportSliceIfNeeded(targetPassport, recipientPassportId);

    const bucket = this._boxesByPassport.get(recipientPassportId) || [];
    const entry = bucket.find((e) => e.claimEntryId === claimEntryId);
    if (!entry) {
      return deepFreeze({
        ok: false,
        code: 'CLAIM_ENTRY_NOT_FOUND',
        message: `ClaimBoxEntry "${claimEntryId}" not found for passport "${recipientPassportId}"`,
      });
    }

    if (entry.status === 'claimed') {
      return deepFreeze({
        ok: true,
        idempotentReplay: true,
        entry: deepCloneJson(entry),
      });
    }

    if (entry.status === 'expired') {
      return deepFreeze({
        ok: false,
        code: 'CLAIM_ENTRY_EXPIRED',
        message: `ClaimBoxEntry "${claimEntryId}" has expired`,
        entry: deepCloneJson(entry),
      });
    }

    const inventoryService = params.inventoryService || null;
    const targetActorId = isNonEmptyString(params.targetActorId)
      ? params.targetActorId.trim()
      : recipientPassportId;

    if (entry.itemInstance) {
      if (inventoryService && typeof inventoryService.addItems === 'function') {
        this._trackExternalInventory(inventoryService);
        const invSpec = portableItemToInventoryEntrySpec(entry.itemInstance);
        const addRes = inventoryService.addItems(targetActorId, [invSpec], {
          commandId: `claimbox_withdraw_${entry.claimEntryId}`,
        });
        if (!addRes.ok) {
          return deepFreeze({
            ok: false,
            code: addRes.code === 'INVENTORY_FULL' ? 'INVENTORY_STILL_FULL' : addRes.code,
            message: addRes.reason || 'Target inventory cannot accept ClaimBox item yet',
            entry: deepCloneJson(entry),
          });
        }
      }

      if (targetPassport && isPlainObject(targetPassport.possessions)) {
        if (!Array.isArray(targetPassport.possessions.inventory)) {
          targetPassport.possessions.inventory = [];
        }
        const maxPassportSlots = Number.isInteger(params.maxPassportInventorySlots)
          ? params.maxPassportInventorySlots
          : null;
        const alreadyInPassport = targetPassport.possessions.inventory.some(
          (it) => it && it.instanceId === entry.itemInstance.instanceId
        );
        if (!alreadyInPassport) {
          if (
            !inventoryService &&
            maxPassportSlots !== null &&
            targetPassport.possessions.inventory.length >= maxPassportSlots
          ) {
            return deepFreeze({
              ok: false,
              code: 'INVENTORY_STILL_FULL',
              message: 'Passport inventory capacity reached; item remains safely in ClaimBox',
              entry: deepCloneJson(entry),
            });
          }
          targetPassport.possessions.inventory.push(deepCloneJson(entry.itemInstance));
        }
      }
    } else if (isNonEmptyString(entry.unlockId) && targetPassport) {
      // Deliver deferred unlock onto passport if not yet present
      this._applyDeferredUnlockToPassport(targetPassport, entry);
    }

    entry.status = 'claimed';
    entry.claimedAtUtc = isNonEmptyString(params.nowUtc) ? params.nowUtc.trim() : this._clockFn();
    this._revision += 1;

    this._syncToPassportSlice(targetPassport, recipientPassportId);

    return deepFreeze({
      ok: true,
      idempotentReplay: false,
      entry: deepCloneJson(entry),
    });
  }

  _applyDeferredUnlockToPassport(passport, entry) {
    const unlockId = entry.unlockId;
    if (!unlockId) return;
    if (entry.category === 'skill_art' && isPlainObject(passport.progression)) {
      if (!Array.isArray(passport.progression.learnedSkillIds)) {
        passport.progression.learnedSkillIds = [];
      }
      if (!passport.progression.learnedSkillIds.includes(unlockId)) {
        passport.progression.learnedSkillIds.push(unlockId);
      }
    } else if (entry.category === 'title' && isPlainObject(passport.possessions)) {
      if (!Array.isArray(passport.possessions.titleIds)) {
        passport.possessions.titleIds = [];
      }
      if (!passport.possessions.titleIds.includes(unlockId)) {
        passport.possessions.titleIds.push(unlockId);
      }
    } else if (
      entry.category === 'signature_appearance' &&
      isPlainObject(passport.possessions?.wardrobe)
    ) {
      const list = passport.possessions.wardrobe.unlockedAppearanceIds || [];
      if (!list.includes(unlockId)) {
        list.push(unlockId);
        passport.possessions.wardrobe.unlockedAppearanceIds = list;
      }
    } else if (entry.category === 'life_masterwork' && isPlainObject(passport.progression)) {
      if (!Array.isArray(passport.progression.recipeIds)) {
        passport.progression.recipeIds = [];
      }
      if (!passport.progression.recipeIds.includes(unlockId)) {
        passport.progression.recipeIds.push(unlockId);
      }
    }
  }

  createSavepoint(options = {}) {
    const opts = isPlainObject(options) ? options : {};
    const includeDependencies = opts.includeDependencies !== false;
    const boxesByPassport = new Map();
    for (const [passportId, list] of this._boxesByPassport.entries()) {
      boxesByPassport.set(passportId, list.map((e) => deepCloneJson(e)));
    }
    const deferPublish = opts.deferPublish === true;
    const childOpts = deferPublish
      ? {
          deferPublish: true,
          ...(Array.isArray(opts.sink) ? { sink: opts.sink } : {}),
          ...(typeof opts.nextOrder === 'function' ? { nextOrder: opts.nextOrder } : {}),
          ...(typeof opts.onError === 'function' ? { onError: opts.onError } : {}),
        }
      : {};
    const savepoint = {
      revision: this._revision,
      boxesByPassport,
      entryIdByPassportAndClaimKey: new Map(this._entryIdByPassportAndClaimKey),
      includeDependencies,
      childOpts,
      externalObjects: new Map(),
      externalInventories: new Map(),
      released: false,
    };
    this._activeSavepoints.push(savepoint);
    return savepoint;
  }

  rollbackToSavepoint(savepoint) {
    if (!savepoint || typeof savepoint !== 'object') return;
    if (!savepoint.released) {
      const idx = this._activeSavepoints.indexOf(savepoint);
      if (idx >= 0) {
        const removed = this._activeSavepoints.splice(idx);
        for (let i = 0; i < removed.length; i += 1) {
          removed[i].released = true;
        }
      } else {
        savepoint.released = true;
      }
    }
    const invEntries = Array.from(savepoint.externalInventories.entries());
    for (let i = invEntries.length - 1; i >= 0; i -= 1) {
      const [inv, invSp] = invEntries[i];
      inv.rollbackToSavepoint(invSp);
    }
    for (const [obj, entries] of savepoint.externalObjects.entries()) {
      restoreObjectStateInPlace(obj, entries);
    }
    this._revision = savepoint.revision;
    this._boxesByPassport = new Map();
    for (const [passportId, list] of savepoint.boxesByPassport.entries()) {
      this._boxesByPassport.set(passportId, list.map((e) => deepCloneJson(e)));
    }
    this._entryIdByPassportAndClaimKey = new Map(savepoint.entryIdByPassportAndClaimKey);
  }

  commitSavepoint(savepoint) {
    if (!savepoint || typeof savepoint !== 'object' || savepoint.released) return;
    savepoint.released = true;
    const idx = this._activeSavepoints.indexOf(savepoint);
    if (idx >= 0) {
      this._activeSavepoints.splice(idx, 1);
    }
    for (const [inv, invSp] of savepoint.externalInventories.entries()) {
      if (typeof inv.commitSavepoint === 'function') {
        inv.commitSavepoint(invSp);
      }
    }
  }

  serialize() {
    const boxes = {};
    for (const [passportId, list] of this._boxesByPassport.entries()) {
      boxes[passportId] = list.map((e) => deepCloneJson(e));
    }
    return {
      schemaVersion: 1,
      revision: this._revision,
      boxesByPassport: boxes,
    };
  }

  restore(snapshot) {
    if (!isPlainObject(snapshot)) {
      throw new TypeError('ClaimBoxService.restore requires a plain object snapshot');
    }
    this._boxesByPassport.clear();
    this._entryIdByPassportAndClaimKey.clear();
    this._revision = Number.isInteger(snapshot.revision) && snapshot.revision >= 0 ? snapshot.revision : 0;

    if (isPlainObject(snapshot.boxesByPassport)) {
      for (const [passportId, rawList] of Object.entries(snapshot.boxesByPassport)) {
        if (!Array.isArray(rawList)) continue;
        const cleanList = [];
        for (const rawEntry of rawList) {
          if (!isPlainObject(rawEntry)) continue;
          const cloned = deepCloneJson(rawEntry);
          cleanList.push(cloned);
          if (isNonEmptyString(cloned.claimKey) && isNonEmptyString(cloned.claimEntryId)) {
            this._entryIdByPassportAndClaimKey.set(
              `${passportId}::${cloned.claimKey}`,
              cloned.claimEntryId
            );
          }
        }
        this._boxesByPassport.set(passportId, cleanList);
      }
    }
    return this.serialize();
  }
}

export default ClaimBoxService;
