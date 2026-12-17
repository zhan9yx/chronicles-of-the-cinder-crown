/**
 * @file src/domain/inventory/InventoryService.js
 * Authoritative single-writer inventory manager for all CharacterRecord.inventory
 * (InventoryEntry[]) arrays in Chronicles of the Cinder Crown (contractVersion = 1).
 *
 * Guarantees:
 * - Stack merging for identical stackable items with matching metadata, alongside
 *   isolated unique slots for instanceId / durability / dyed items.
 * - Strict maxSlots and maxWeightKg enforcement on every addition and transfer.
 * - 100% all-or-nothing batch atomicity: if any item is missing or the destination
 *   container cannot fit the entire batch, neither sender nor receiver is modified.
 * - Command idempotency by commandId for mutating calls and CommandBus integration.
 * - Lossless serialize() and restore() using Array.isArray() checks so legitimate
 *   empty inventories ([]) are never discarded or replaced by starter defaults.
 */

import {
  CONTRACT_VERSION,
  validateDomainEvent,
  validateTextHygiene,
} from '../../contracts/validators.js';

export const DEFAULT_MAX_SLOTS = 40;
export const DEFAULT_MAX_STACK_SIZE = 99;

export const INVENTORY_ERROR_CODES = Object.freeze({
  INSUFFICIENT_ITEMS: 'INSUFFICIENT_ITEMS',
  INVENTORY_FULL: 'INVENTORY_FULL',
  INVALID_ITEM: 'INVALID_ITEM',
  DUPLICATE_INSTANCE: 'DUPLICATE_INSTANCE',
  REVISION_CONFLICT: 'REVISION_CONFLICT',
  DISPOSED: 'SESSION_DISPOSED',
});

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isPositiveInteger(value) {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1;
}

function isNonNegativeInteger(value) {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

function sanitizeText(raw, fallback = 'inventory_operation') {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw
    .replace(/\s\u00b7|\u00b7\s/g, ' - ')
    .replace(/(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/gu, '')
    .trim();
  return cleaned.length > 0 ? cleaned : fallback;
}

function clonePlain(value, ancestors = new Set()) {
  if (value === null || typeof value !== 'object') return value;
  if (ancestors.has(value)) {
    throw new TypeError('Circular reference is forbidden in InventoryEntry');
  }
  ancestors.add(value);
  try {
    if (Array.isArray(value)) {
      const arr = [];
      for (let i = 0; i < value.length; i += 1) {
        arr.push(clonePlain(value[i], ancestors));
      }
      return arr;
    }
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (typeof v === 'function' || typeof v === 'symbol') {
        throw new TypeError(`Non-serializable ${typeof v} in InventoryEntry.${k}`);
      }
      if (v !== undefined) {
        out[k] = clonePlain(v, ancestors);
      }
    }
    return out;
  } finally {
    ancestors.delete(value);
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

function stableStringify(value) {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) {
    return `[${value.map((el) => stableStringify(el)).join(',')}]`;
  }
  const keys = Object.keys(value).filter((k) => value[k] !== undefined).sort();
  if (keys.length === 0) return '';
  return `{${keys.map((k) => `${JSON.stringify(k)}:${stableStringify(value[k])}`).join(',')}}`;
}

function cloneEntry(entry) {
  const copy = {
    id: entry.id,
    quantity: entry.quantity,
  };
  if (entry.instanceId !== undefined) {
    copy.instanceId = entry.instanceId;
  }
  if (entry.durability !== undefined) {
    copy.durability = entry.durability;
  }
  if (entry.metadata !== undefined && Object.keys(entry.metadata).length > 0) {
    copy.metadata = clonePlain(entry.metadata);
  }
  return copy;
}

/**
 * Normalize either an InventoryEntry ({ id, quantity, instanceId, durability, metadata })
 * or an Economy ItemAmount ({ itemId, quantity, quality }) into a validated raw spec.
 */
export function normalizeIncomingItemSpec(raw) {
  if (!isPlainObject(raw)) {
    return { ok: false, reason: 'Item entry must be an object' };
  }
  const id = isNonEmptyString(raw.id) ? raw.id.trim() : isNonEmptyString(raw.itemId) ? raw.itemId.trim() : null;
  if (!id) {
    return { ok: false, reason: 'Item entry requires a non-empty string id or itemId' };
  }
  if (!isPositiveInteger(raw.quantity)) {
    return { ok: false, reason: `Item "${id}" requires a positive integer quantity` };
  }

  let instanceId;
  if (raw.instanceId !== undefined && raw.instanceId !== null) {
    if (!isNonEmptyString(raw.instanceId)) {
      return { ok: false, reason: `Item "${id}" instanceId must be a non-empty string` };
    }
    instanceId = raw.instanceId.trim();
  }

  let durability;
  if (raw.durability !== undefined && raw.durability !== null) {
    if (typeof raw.durability !== 'number' || !Number.isFinite(raw.durability) || raw.durability < 0) {
      return { ok: false, reason: `Item "${id}" durability must be a finite number >= 0` };
    }
    durability = raw.durability;
  }

  let metadata;
  if (raw.metadata !== undefined && raw.metadata !== null) {
    if (!isPlainObject(raw.metadata)) {
      return { ok: false, reason: `Item "${id}" metadata must be a plain object` };
    }
    try {
      metadata = clonePlain(raw.metadata);
    } catch (err) {
      return { ok: false, reason: err instanceof Error ? err.message : 'Invalid item metadata' };
    }
  }
  if (isNonEmptyString(raw.quality)) {
    metadata = { ...(metadata || {}), quality: raw.quality.trim() };
  }
  if (metadata !== undefined) {
    const hygiene = validateTextHygiene(metadata, 'item.metadata');
    if (!hygiene.ok) {
      return { ok: false, reason: hygiene.errors[0].message };
    }
    if (Object.keys(metadata).length === 0) {
      metadata = undefined;
    }
  }

  const idHygiene = validateTextHygiene(id, 'item.id');
  if (!idHygiene.ok) {
    return { ok: false, reason: idHygiene.errors[0].message };
  }

  if (instanceId !== undefined && raw.quantity !== 1) {
    return {
      ok: false,
      reason: `Unique item "${id}" with explicit instanceId "${instanceId}" must have quantity === 1`,
    };
  }

  const entry = { id, quantity: raw.quantity };
  if (instanceId !== undefined) entry.instanceId = instanceId;
  if (durability !== undefined) entry.durability = durability;
  if (metadata !== undefined) entry.metadata = metadata;

  return { ok: true, entry };
}

// Applies to a normalized entry, including a portable lot after its batch ID is removed.
export function needsIndividualSlot(entry, definition) {
  if (entry.instanceId !== undefined || entry.durability !== undefined) return true;
  if (definition?.stackable === false || definition?.maxStack === 1) return true;
  const meta = entry.metadata;
  return isPlainObject(meta) && (
    meta.unique === true || meta.dye !== undefined || meta.dyeChannels !== undefined ||
    meta.tintPrimary !== undefined || meta.tintSecondary !== undefined
  );
}

export function toItemAmounts(entries) {
  const agg = new Map();
  const ordered = [];
  for (const e of entries) {
    const quality = isPlainObject(e.metadata) && isNonEmptyString(e.metadata.quality)
      ? e.metadata.quality
      : undefined;
    const key = `${e.id}::${quality ?? ''}`;
    if (!agg.has(key)) {
      const rec = { itemId: e.id, quantity: e.quantity };
      if (quality !== undefined) rec.quality = quality;
      agg.set(key, rec);
      ordered.push(rec);
    } else {
      agg.get(key).quantity += e.quantity;
    }
  }
  return ordered;
}

export class InventoryService {
  /**
   * @param {object} [options]
   * @param {string} [options.sessionId='default']
   * @param {import('../../core/EventBus.js').EventBus | null} [options.eventBus=null]
   * @param {number} [options.defaultMaxSlots=40]
   * @param {number | null} [options.defaultMaxWeightKg=null]
   * @param {number} [options.defaultMaxStackSize=99]
   * @param {Record<string, object> | ((itemId: string) => object | null)} [options.itemCatalog=null]
   * @param {number} [options.initialRevision=0]
   */
  constructor(options = {}) {
    this._sessionId = isNonEmptyString(options.sessionId) ? options.sessionId : 'default';
    this._eventBus = options.eventBus ?? null;
    this._defaultMaxSlots = isNonNegativeInteger(options.defaultMaxSlots)
      ? options.defaultMaxSlots
      : DEFAULT_MAX_SLOTS;
    this._defaultMaxWeightKg =
      typeof options.defaultMaxWeightKg === 'number' &&
      Number.isFinite(options.defaultMaxWeightKg) &&
      options.defaultMaxWeightKg >= 0
        ? options.defaultMaxWeightKg
        : null;
    this._defaultMaxStackSize = isPositiveInteger(options.defaultMaxStackSize)
      ? options.defaultMaxStackSize
      : DEFAULT_MAX_STACK_SIZE;
    this._itemCatalog = options.itemCatalog ?? null;
    this._revision = isNonNegativeInteger(options.initialRevision) ? options.initialRevision : 0;

    /**
     * @type {Map<string, {
     *   maxSlots: number,
     *   maxWeightKg: number | null,
     *   maxStackSize: number,
     *   slots: Array<object>
     * }>}
     */
    this._containers = new Map();
    /** @type {Map<string, Readonly<object>>} */
    this._receipts = new Map();
    this._nextInstanceSeq = 1;
    this._nextEventSeq = 0;
    this._deferredPublishStack = [];
    this._disposed = false;
  }

  get sessionId() {
    return this._sessionId;
  }

  get disposed() {
    return this._disposed;
  }

  getRevision() {
    return this._revision;
  }

  _getItemDefinition(itemId) {
    if (!this._itemCatalog) return null;
    if (typeof this._itemCatalog === 'function') {
      return this._itemCatalog(itemId) ?? null;
    }
    if (isPlainObject(this._itemCatalog)) {
      return this._itemCatalog[itemId] ?? null;
    }
    return null;
  }

  _isUniqueEntry(entry) {
    if (entry.instanceId !== undefined || entry.durability !== undefined) return true;
    return needsIndividualSlot(entry, this._getItemDefinition(entry.id));
  }

  _getMaxStackForEntry(entry, container) {
    if (this._isUniqueEntry(entry)) return 1;
    const def = this._getItemDefinition(entry.id);
    if (def && isPositiveInteger(def.maxStack)) {
      return def.maxStack;
    }
    return container.maxStackSize;
  }

  _getUnitWeightKg(entry) {
    if (
      isPlainObject(entry.metadata) &&
      typeof entry.metadata.weightKg === 'number' &&
      Number.isFinite(entry.metadata.weightKg) &&
      entry.metadata.weightKg >= 0
    ) {
      return entry.metadata.weightKg;
    }
    const def = this._getItemDefinition(entry.id);
    if (def && typeof def.weightKg === 'number' && Number.isFinite(def.weightKg) && def.weightKg >= 0) {
      return def.weightKg;
    }
    return 0;
  }

  _computeTotalWeightKg(slots) {
    let total = 0;
    for (let i = 0; i < slots.length; i += 1) {
      total += this._getUnitWeightKg(slots[i]) * slots[i].quantity;
    }
    return Number(total.toFixed(6));
  }

  _ensureContainerRecord(actorId, config = {}) {
    let rec = this._containers.get(actorId);
    if (!rec) {
      rec = {
        maxSlots: isNonNegativeInteger(config.maxSlots) ? config.maxSlots : this._defaultMaxSlots,
        maxWeightKg:
          config.maxWeightKg === null
            ? null
            : typeof config.maxWeightKg === 'number' &&
                Number.isFinite(config.maxWeightKg) &&
                config.maxWeightKg >= 0
              ? config.maxWeightKg
              : this._defaultMaxWeightKg,
        maxStackSize: isPositiveInteger(config.maxStackSize)
          ? config.maxStackSize
          : this._defaultMaxStackSize,
        slots: [],
      };
      this._containers.set(actorId, rec);
    } else {
      if (isNonNegativeInteger(config.maxSlots)) {
        rec.maxSlots = config.maxSlots;
      }
      if (config.maxWeightKg === null) {
        rec.maxWeightKg = null;
      } else if (
        typeof config.maxWeightKg === 'number' &&
        Number.isFinite(config.maxWeightKg) &&
        config.maxWeightKg >= 0
      ) {
        rec.maxWeightKg = config.maxWeightKg;
      }
      if (isPositiveInteger(config.maxStackSize)) {
        rec.maxStackSize = config.maxStackSize;
      }
    }
    return rec;
  }

  /**
   * Register or configure an actor container, strictly preserving an empty array [].
   *
   * @param {string} actorId
   * @param {Array<object>} [initialItems]
   * @param {{ maxSlots?: number, maxWeightKg?: number | null, maxStackSize?: number }} [config]
   */
  ensureActor(actorId, initialItems, config = {}) {
    this._assertNotDisposed();
    if (!isNonEmptyString(actorId)) {
      throw new TypeError('InventoryService.ensureActor requires a non-empty actorId');
    }
    const hadContainer = this._containers.has(actorId);
    const container = this._ensureContainerRecord(actorId, config);

    if (Array.isArray(initialItems)) {
      if (initialItems.length === 0) {
        container.slots = [];
      } else {
        const working = [];
        const tempContainer = { ...container, slots: working };
        const sim = this._simulateAdd(tempContainer, initialItems);
        if (!sim.ok) {
          if (!hadContainer) this._containers.delete(actorId);
          throw new Error(`InventoryService.ensureActor failed for "${actorId}": ${sim.reason}`);
        }
        container.slots = sim.nextSlots;
      }
    }
    return this.getInventory(actorId);
  }

  configureActor(actorId, config = {}) {
    this._assertNotDisposed();
    if (!isNonEmptyString(actorId)) {
      throw new TypeError('InventoryService.configureActor requires a non-empty actorId');
    }
    this._ensureContainerRecord(actorId, config);
  }

  hasActor(actorId) {
    return isNonEmptyString(actorId) && this._containers.has(actorId);
  }

  /**
   * Returns a deep-frozen snapshot of an actor's InventoryEntry[] array.
   *
   * @param {string} actorId
   * @returns {readonly object[]}
   */
  getInventory(actorId) {
    if (!isNonEmptyString(actorId)) return Object.freeze([]);
    const container = this._containers.get(actorId);
    if (!container) return Object.freeze([]);
    return deepFreeze(container.slots.map((entry) => cloneEntry(entry)));
  }

  getCapacity(actorId) {
    const container = isNonEmptyString(actorId) ? this._containers.get(actorId) : null;
    if (!container) {
      return Object.freeze({
        usedSlots: 0,
        maxSlots: this._defaultMaxSlots,
        currentWeightKg: 0,
        maxWeightKg: this._defaultMaxWeightKg,
      });
    }
    return Object.freeze({
      usedSlots: container.slots.length,
      maxSlots: container.maxSlots,
      currentWeightKg: this._computeTotalWeightKg(container.slots),
      maxWeightKg: container.maxWeightKg,
    });
  }

  getEntryByInstanceId(actorId, instanceId) {
    if (!isNonEmptyString(actorId) || !isNonEmptyString(instanceId)) return null;
    const container = this._containers.get(actorId);
    if (!container) return null;
    const found = container.slots.find((e) => e.instanceId === instanceId);
    return found ? deepFreeze(cloneEntry(found)) : null;
  }

  /**
   * Counts total matching units for an item id or filter ({ id, itemId, instanceId, quality, uninstancedOnly }).
   *
   * @param {string} actorId
   * @param {string | { id?: string, itemId?: string, instanceId?: string, quality?: string, uninstancedOnly?: boolean }} matcher
   * @returns {number}
   */
  getItemCount(actorId, matcher) {
    if (!isNonEmptyString(actorId)) return 0;
    const container = this._containers.get(actorId);
    if (!container) return 0;

    let targetId = null;
    let targetInstanceId = null;
    let targetQuality = null;
    let uninstancedOnly = false;

    if (typeof matcher === 'string') {
      targetId = matcher.trim();
    } else if (isPlainObject(matcher)) {
      if (matcher.uninstancedOnly !== undefined && typeof matcher.uninstancedOnly !== 'boolean') {
        return 0;
      }
      targetId = isNonEmptyString(matcher.id)
        ? matcher.id.trim()
        : isNonEmptyString(matcher.itemId)
          ? matcher.itemId.trim()
          : null;
      targetInstanceId = isNonEmptyString(matcher.instanceId) ? matcher.instanceId.trim() : null;
      targetQuality = isNonEmptyString(matcher.quality) ? matcher.quality.trim() : null;
      uninstancedOnly = matcher.uninstancedOnly === true;
    }

    if (!targetId && !targetInstanceId) return 0;
    if (uninstancedOnly && targetInstanceId) return 0;

    let count = 0;
    for (const slot of container.slots) {
      if (targetId && slot.id !== targetId) continue;
      if (targetInstanceId && slot.instanceId !== targetInstanceId) continue;
      if (uninstancedOnly && slot.instanceId !== undefined) continue;
      if (targetQuality && (!isPlainObject(slot.metadata) || slot.metadata.quality !== targetQuality)) {
        continue;
      }
      count += slot.quantity;
    }
    return count;
  }

  /**
   * Checks whether an actor holds at least `quantity` matching units.
   */
  hasItem(actorId, matcher, quantity = 1) {
    if (!isPositiveInteger(quantity)) return false;
    return this.getItemCount(actorId, matcher) >= quantity;
  }

  _canStackTogether(slotA, slotB) {
    if (slotA.id !== slotB.id) return false;
    if (this._isUniqueEntry(slotA) || this._isUniqueEntry(slotB)) return false;
    return stableStringify(slotA.metadata) === stableStringify(slotB.metadata);
  }

  _simulateAdd(container, rawItems) {
    if (!Array.isArray(rawItems) || rawItems.length === 0) {
      return { ok: false, code: INVENTORY_ERROR_CODES.INVALID_ITEM, reason: 'items must be a non-empty array' };
    }

    const workingSlots = container.slots.map((e) => cloneEntry(e));
    const existingInstanceIds = new Set();
    for (const s of workingSlots) {
      if (s.instanceId !== undefined) existingInstanceIds.add(s.instanceId);
    }

    const addedEntries = [];
    let nextTempInstanceSeq = this._nextInstanceSeq;

    for (let idx = 0; idx < rawItems.length; idx += 1) {
      const norm = normalizeIncomingItemSpec(rawItems[idx]);
      if (!norm.ok) {
        return { ok: false, code: INVENTORY_ERROR_CODES.INVALID_ITEM, reason: norm.reason };
      }
      const spec = norm.entry;
      const isUnique = this._isUniqueEntry(spec);
      const maxStack = this._getMaxStackForEntry(spec, container);

      if (isUnique) {
        for (let u = 0; u < spec.quantity; u += 1) {
          const unit = cloneEntry({ ...spec, quantity: 1 });
          if (unit.instanceId === undefined) {
            unit.instanceId = `inst_${unit.id}_${nextTempInstanceSeq++}`;
          }
          if (existingInstanceIds.has(unit.instanceId)) {
            return {
              ok: false,
              code: INVENTORY_ERROR_CODES.DUPLICATE_INSTANCE,
              reason: `Duplicate instanceId "${unit.instanceId}" in target inventory`,
            };
          }
          if (workingSlots.length + 1 > container.maxSlots) {
            return {
              ok: false,
              code: INVENTORY_ERROR_CODES.INVENTORY_FULL,
              reason: `Inventory slot limit (${container.maxSlots}) exceeded while adding "${unit.id}"`,
            };
          }
          existingInstanceIds.add(unit.instanceId);
          workingSlots.push(unit);
          addedEntries.push(cloneEntry(unit));
        }
      } else {
        let remaining = spec.quantity;
        for (let s = 0; s < workingSlots.length && remaining > 0; s += 1) {
          const slot = workingSlots[s];
          if (this._canStackTogether(slot, spec) && slot.quantity < maxStack) {
            const fit = Math.min(remaining, maxStack - slot.quantity);
            slot.quantity += fit;
            remaining -= fit;
          }
        }
        while (remaining > 0) {
          if (workingSlots.length + 1 > container.maxSlots) {
            return {
              ok: false,
              code: INVENTORY_ERROR_CODES.INVENTORY_FULL,
              reason: `Inventory slot limit (${container.maxSlots}) exceeded while adding "${spec.id}"`,
            };
          }
          const chunk = Math.min(remaining, maxStack);
          const newSlot = cloneEntry({ ...spec, quantity: chunk });
          workingSlots.push(newSlot);
          remaining -= chunk;
        }
        addedEntries.push(cloneEntry(spec));
      }
    }

    if (container.maxWeightKg !== null) {
      const nextWeight = this._computeTotalWeightKg(workingSlots);
      if (nextWeight > container.maxWeightKg + 1e-9) {
        return {
          ok: false,
          code: INVENTORY_ERROR_CODES.INVENTORY_FULL,
          reason: `Inventory weight limit (${container.maxWeightKg} kg) exceeded (projected ${nextWeight} kg)`,
        };
      }
    }

    return {
      ok: true,
      nextSlots: workingSlots,
      addedEntries,
      nextInstanceSeq: nextTempInstanceSeq,
    };
  }

  _simulateRemove(container, rawItems) {
    if (!Array.isArray(rawItems) || rawItems.length === 0) {
      return { ok: false, code: INVENTORY_ERROR_CODES.INVALID_ITEM, reason: 'items must be a non-empty array' };
    }

    const workingSlots = container.slots.map((e) => cloneEntry(e));
    const extractedEntries = [];

    for (let idx = 0; idx < rawItems.length; idx += 1) {
      const req = rawItems[idx];
      if (!isPlainObject(req)) {
        return { ok: false, code: INVENTORY_ERROR_CODES.INVALID_ITEM, reason: 'Removal request must be an object' };
      }

      const reqInstanceId = isNonEmptyString(req.instanceId) ? req.instanceId.trim() : null;
      const reqUninstancedOnly = req.uninstancedOnly === true;
      const reqId = isNonEmptyString(req.id)
        ? req.id.trim()
        : isNonEmptyString(req.itemId)
          ? req.itemId.trim()
          : null;
      const reqQuality = isNonEmptyString(req.quality)
        ? req.quality.trim()
        : isPlainObject(req.metadata) && isNonEmptyString(req.metadata.quality)
          ? req.metadata.quality.trim()
          : null;
      const reqQty = req.quantity !== undefined ? req.quantity : 1;

      if (!reqId && !reqInstanceId) {
        return {
          ok: false,
          code: INVENTORY_ERROR_CODES.INVALID_ITEM,
          reason: 'Removal entry requires id, itemId, or instanceId',
        };
      }
      if (!isPositiveInteger(reqQty)) {
        return {
          ok: false,
          code: INVENTORY_ERROR_CODES.INVALID_ITEM,
          reason: 'Removal entry requires a positive integer quantity',
        };
      }
      if (reqInstanceId && reqQty !== 1) {
        return {
          ok: false,
          code: INVENTORY_ERROR_CODES.INVALID_ITEM,
          reason: `Removal by instanceId "${reqInstanceId}" requires quantity === 1`,
        };
      }
      if (req.uninstancedOnly !== undefined && typeof req.uninstancedOnly !== 'boolean') {
        return {
          ok: false,
          code: INVENTORY_ERROR_CODES.INVALID_ITEM,
          reason: 'Removal entry uninstancedOnly must be a boolean',
        };
      }
      if (reqUninstancedOnly && reqInstanceId) {
        return {
          ok: false,
          code: INVENTORY_ERROR_CODES.INVALID_ITEM,
          reason: 'Removal entry cannot combine instanceId with uninstancedOnly',
        };
      }

      let remaining = reqQty;

      for (let s = 0; s < workingSlots.length && remaining > 0; s += 1) {
        const slot = workingSlots[s];
        if (reqInstanceId && slot.instanceId !== reqInstanceId) continue;
        if (reqUninstancedOnly && slot.instanceId !== undefined) continue;
        if (reqId && slot.id !== reqId) continue;
        if (reqQuality && (!isPlainObject(slot.metadata) || slot.metadata.quality !== reqQuality)) {
          continue;
        }

        const take = Math.min(remaining, slot.quantity);
        const extracted = cloneEntry({ ...slot, quantity: take });
        extractedEntries.push(extracted);

        slot.quantity -= take;
        remaining -= take;
        if (slot.quantity === 0) {
          workingSlots.splice(s, 1);
          s -= 1;
        }
      }

      if (remaining > 0) {
        return {
          ok: false,
          code: INVENTORY_ERROR_CODES.INSUFFICIENT_ITEMS,
          reason: `Insufficient item "${reqInstanceId || reqId}" (short by ${remaining})`,
        };
      }
    }

    return {
      ok: true,
      nextSlots: workingSlots,
      extractedEntries,
    };
  }

  _nextSequence() {
    if (this._eventBus && typeof this._eventBus.getLastSequence === 'function') {
      this._nextEventSeq = Math.max(this._nextEventSeq, this._eventBus.getLastSequence());
    }
    this._nextEventSeq += 1;
    return this._nextEventSeq;
  }

  _makeEvent(type, actorId, commandId, payload, sessionId) {
    const sequence = this._nextSequence();
    const ev = deepFreeze({
      eventId: `evt_inv_${this._revision}_${sequence}`,
      type,
      category: 'inventory',
      sessionId: isNonEmptyString(sessionId) ? sessionId : this._sessionId,
      sequence,
      revision: this._revision,
      timestampMs: Date.now(),
      causedByCommandId: isNonEmptyString(commandId) ? commandId : null,
      actorId,
      payload: clonePlain(payload),
    });
    const check = validateDomainEvent(ev);
    if (!check.ok) {
      throw new Error(`InventoryService invalid DomainEvent: ${check.errors[0].message}`);
    }
    return ev;
  }

  _makeFailure(code, reason, commandId) {
    return deepFreeze({
      ok: false,
      code,
      reason: sanitizeText(reason, 'Inventory operation rejected'),
      commandId: isNonEmptyString(commandId) ? commandId : 'inventory_op',
      committedRevision: this._revision,
      events: [],
    });
  }

  /**
   * Atomically add a batch of items to `actorId`'s inventory.
   * Rolls back completely if any item fails validation, slot cap, or weight cap.
   */
  addItems(actorId, items, options = {}) {
    if (this._disposed) {
      return this._makeFailure(INVENTORY_ERROR_CODES.DISPOSED, 'InventoryService is disposed', options.commandId);
    }
    const commandId = isNonEmptyString(options.commandId) ? options.commandId : null;
    if (commandId && this._receipts.has(commandId)) {
      return deepFreeze({ ...this._receipts.get(commandId), idempotentReplay: true });
    }
    if (!isNonEmptyString(actorId)) {
      return this._makeFailure(INVENTORY_ERROR_CODES.INVALID_ITEM, 'actorId is required', commandId);
    }
    if (options.expectedRevision !== undefined && options.expectedRevision !== this._revision) {
      return this._makeFailure(
        INVENTORY_ERROR_CODES.REVISION_CONFLICT,
        `Expected inventory revision ${options.expectedRevision}, current is ${this._revision}`,
        commandId
      );
    }

    const hadContainer = this._containers.has(actorId);
    const container = this._ensureContainerRecord(actorId);
    const sim = this._simulateAdd(container, items);
    if (!sim.ok) {
      if (!hadContainer) this._containers.delete(actorId);
      return this._makeFailure(sim.code, sim.reason, commandId);
    }

    container.slots = sim.nextSlots;
    this._nextInstanceSeq = sim.nextInstanceSeq;
    this._revision += 1;

    const itemsAdded = toItemAmounts(sim.addedEntries);
    const event = this._makeEvent(
      'inventory.items_added',
      actorId,
      commandId,
      {
        actorId,
        itemsAdded,
        usedSlots: container.slots.length,
        maxSlots: container.maxSlots,
      },
      options.sessionId
    );

    const result = deepFreeze({
      ok: true,
      commandId: commandId ?? `inv_add_${this._revision}`,
      idempotentReplay: false,
      actorId,
      addedEntries: sim.addedEntries.map((e) => cloneEntry(e)),
      itemsAdded: clonePlain(itemsAdded),
      committedRevision: this._revision,
      events: [event],
    });

    if (commandId) {
      this._receipts.set(commandId, result);
    }
    if (options.suppressBusPublish !== true) {
      this._publishEvent(event);
    }
    return result;
  }

  /**
   * Atomically remove a batch of items from `actorId`'s inventory.
   * Rolls back completely if any item in the batch is missing or insufficient.
   */
  removeItems(actorId, items, options = {}) {
    if (this._disposed) {
      return this._makeFailure(INVENTORY_ERROR_CODES.DISPOSED, 'InventoryService is disposed', options.commandId);
    }
    const commandId = isNonEmptyString(options.commandId) ? options.commandId : null;
    if (commandId && this._receipts.has(commandId)) {
      return deepFreeze({ ...this._receipts.get(commandId), idempotentReplay: true });
    }
    if (!isNonEmptyString(actorId)) {
      return this._makeFailure(INVENTORY_ERROR_CODES.INVALID_ITEM, 'actorId is required', commandId);
    }
    if (options.expectedRevision !== undefined && options.expectedRevision !== this._revision) {
      return this._makeFailure(
        INVENTORY_ERROR_CODES.REVISION_CONFLICT,
        `Expected inventory revision ${options.expectedRevision}, current is ${this._revision}`,
        commandId
      );
    }

    const container = this._containers.get(actorId);
    if (!container) {
      return this._makeFailure(
        INVENTORY_ERROR_CODES.INSUFFICIENT_ITEMS,
        `Actor "${actorId}" has no items in inventory`,
        commandId
      );
    }

    const sim = this._simulateRemove(container, items);
    if (!sim.ok) {
      return this._makeFailure(sim.code, sim.reason, commandId);
    }

    container.slots = sim.nextSlots;
    this._revision += 1;

    const itemsRemoved = toItemAmounts(sim.extractedEntries);
    const event = this._makeEvent(
      'inventory.items_removed',
      actorId,
      commandId,
      {
        actorId,
        itemsRemoved,
        usedSlots: container.slots.length,
        maxSlots: container.maxSlots,
      },
      options.sessionId
    );

    const result = deepFreeze({
      ok: true,
      commandId: commandId ?? `inv_rem_${this._revision}`,
      idempotentReplay: false,
      actorId,
      removedEntries: sim.extractedEntries.map((e) => cloneEntry(e)),
      itemsRemoved: clonePlain(itemsRemoved),
      committedRevision: this._revision,
      events: [event],
    });

    if (commandId) {
      this._receipts.set(commandId, result);
    }
    if (options.suppressBusPublish !== true) {
      this._publishEvent(event);
    }
    return result;
  }

  /**
   * Bilateral atomic item transfer from `fromActorId` to `toActorId`.
   * Preserves exact instanceId, durability, and dye/item metadata.
   * Guarantees zero item loss and zero partial mutation if source lacks items or
   * destination lacks slots/weight capacity.
   *
   * @param {object} request
   * @param {string} request.fromActorId
   * @param {string} request.toActorId
   * @param {Array<object>} request.items
   * @param {string} [request.commandId]
   * @param {number} [request.expectedRevision]
   * @param {string} [request.sessionId]
   * @param {object} [options]
   */
  transfer(request, options = {}) {
    if (this._disposed) {
      const cmdId = isPlainObject(request) ? request.commandId : undefined;
      return this._makeFailure(INVENTORY_ERROR_CODES.DISPOSED, 'InventoryService is disposed', cmdId);
    }
    if (!isPlainObject(request)) {
      return this._makeFailure(INVENTORY_ERROR_CODES.INVALID_ITEM, 'Transfer request must be an object');
    }

    const commandId = isNonEmptyString(request.commandId) ? request.commandId : null;
    if (commandId && this._receipts.has(commandId)) {
      return deepFreeze({ ...this._receipts.get(commandId), idempotentReplay: true });
    }

    const { fromActorId, toActorId, items } = request;
    if (!isNonEmptyString(fromActorId) || !isNonEmptyString(toActorId)) {
      return this._makeFailure(
        INVENTORY_ERROR_CODES.INVALID_ITEM,
        'fromActorId and toActorId are required',
        commandId
      );
    }

    if (request.expectedRevision !== undefined && request.expectedRevision !== this._revision) {
      return this._makeFailure(
        INVENTORY_ERROR_CODES.REVISION_CONFLICT,
        `Expected inventory revision ${request.expectedRevision}, current is ${this._revision}`,
        commandId
      );
    }

    const fromContainer = this._containers.get(fromActorId);
    if (!fromContainer) {
      return this._makeFailure(
        INVENTORY_ERROR_CODES.INSUFFICIENT_ITEMS,
        `Source actor "${fromActorId}" has no inventory items`,
        commandId
      );
    }

    const remSim = this._simulateRemove(fromContainer, items);
    if (!remSim.ok) {
      return this._makeFailure(remSim.code, remSim.reason, commandId);
    }

    if (fromActorId === toActorId) {
      // Self-transfer after verifying item ownership leaves items intact without duplication.
      this._revision += 1;
      const itemsTransferred = toItemAmounts(remSim.extractedEntries);
      const event = this._makeEvent(
        'inventory.items_transferred',
        fromActorId,
        commandId,
        {
          fromActorId,
          toActorId,
          itemsTransferred,
        },
        request.sessionId
      );
      const selfResult = deepFreeze({
        ok: true,
        commandId: commandId ?? `inv_xfer_${this._revision}`,
        idempotentReplay: false,
        fromActorId,
        toActorId,
        transferredEntries: remSim.extractedEntries.map((e) => cloneEntry(e)),
        itemsTransferred: clonePlain(itemsTransferred),
        committedRevision: this._revision,
        events: [event],
      });
      if (commandId) this._receipts.set(commandId, selfResult);
      if (options.suppressBusPublish !== true) {
        this._publishEvent(event);
      }
      return selfResult;
    }

    const hadTarget = this._containers.has(toActorId);
    const toContainer = this._ensureContainerRecord(toActorId);
    const addSim = this._simulateAdd(toContainer, remSim.extractedEntries);
    if (!addSim.ok) {
      if (!hadTarget) this._containers.delete(toActorId);
      return this._makeFailure(addSim.code, addSim.reason, commandId);
    }

    // Both sides passed validation: commit atomically.
    fromContainer.slots = remSim.nextSlots;
    toContainer.slots = addSim.nextSlots;
    this._nextInstanceSeq = addSim.nextInstanceSeq;
    this._revision += 1;

    const itemsTransferred = toItemAmounts(remSim.extractedEntries);
    const event = this._makeEvent(
      'inventory.items_transferred',
      fromActorId,
      commandId,
      {
        fromActorId,
        toActorId,
        itemsTransferred,
      },
      request.sessionId
    );

    const result = deepFreeze({
      ok: true,
      commandId: commandId ?? `inv_xfer_${this._revision}`,
      idempotentReplay: false,
      fromActorId,
      toActorId,
      transferredEntries: remSim.extractedEntries.map((e) => cloneEntry(e)),
      itemsTransferred: clonePlain(itemsTransferred),
      committedRevision: this._revision,
      events: [event],
    });

    if (commandId) {
      this._receipts.set(commandId, result);
    }
    if (options.suppressBusPublish !== true) {
      this._publishEvent(event);
    }

    return result;
  }

  /**
   * Atomically adjusts durability on a tool/item inside an actor's inventory.
   */
  adjustItemDurability(actorId, matcher, deltaDurability, options = {}) {
    this._assertNotDisposed();
    if (!isNonEmptyString(actorId)) {
      return { ok: false, code: INVENTORY_ERROR_CODES.INVALID_ITEM, reason: 'actorId is required' };
    }
    if (typeof deltaDurability !== 'number' || !Number.isFinite(deltaDurability)) {
      return { ok: false, code: INVENTORY_ERROR_CODES.INVALID_ITEM, reason: 'deltaDurability must be finite' };
    }
    const container = this._containers.get(actorId);
    if (!container) {
      return { ok: false, code: INVENTORY_ERROR_CODES.INSUFFICIENT_ITEMS, reason: 'Inventory not found' };
    }

    const targetInstanceId = isPlainObject(matcher) && isNonEmptyString(matcher.instanceId)
      ? matcher.instanceId.trim()
      : null;
    const targetId = typeof matcher === 'string'
      ? matcher.trim()
      : isPlainObject(matcher) && isNonEmptyString(matcher.id || matcher.itemId)
        ? (matcher.id || matcher.itemId).trim()
        : null;

    const slot = container.slots.find((entry) => {
      if (targetInstanceId && entry.instanceId !== targetInstanceId) return false;
      if (targetId && entry.id !== targetId) return false;
      return true;
    });

    if (!slot) {
      return { ok: false, code: INVENTORY_ERROR_CODES.INSUFFICIENT_ITEMS, reason: 'Tool item not found' };
    }

    const currentDurability = typeof slot.durability === 'number' ? slot.durability : 100;
    if (deltaDurability < 0 && currentDurability <= 0) {
      return { ok: false, code: 'TOOL_BROKEN', reason: `Tool "${slot.id}" has 0 durability` };
    }

    const nextDurability = Math.max(0, currentDurability + deltaDurability);
    const actualDelta = nextDurability - currentDurability;

    if (slot.quantity > 1) {
      // Split 1 tool instance off the stack before mutating its durability
      if (container.slots.length + 1 > container.maxSlots) {
        return {
          ok: false,
          code: INVENTORY_ERROR_CODES.INVENTORY_FULL,
          reason: 'Cannot unstack tool to update durability because inventory is full',
        };
      }
      slot.quantity -= 1;
      container.slots.push({
        ...cloneEntry(slot),
        quantity: 1,
        instanceId: `inst_${slot.id}_${this._nextInstanceSeq++}`,
        durability: nextDurability,
      });
    } else {
      if (slot.instanceId === undefined) {
        slot.instanceId = `inst_${slot.id}_${this._nextInstanceSeq++}`;
      }
      slot.durability = nextDurability;
    }

    this._revision += 1;
    if (options.suppressBusPublish !== true && this._eventBus && !this._eventBus.disposed) {
      const ev = this._makeEvent('inventory.item_durability_changed', actorId, options.commandId, {
        actorId,
        itemId: slot.id,
        durabilityAfter: nextDurability,
        deltaDurability: actualDelta,
      });
      this._publishEvent(ev);
    }

    return {
      ok: true,
      itemId: slot.id,
      durabilityBefore: currentDurability,
      durabilityAfter: nextDurability,
      actualDelta,
    };
  }

  _publishEvent(event) {
    if (!this._eventBus || this._eventBus.disposed) return;
    const run = () => {
      if (this._eventBus && !this._eventBus.disposed) {
        this._eventBus.publish(event);
      }
    };
    if (this._deferredPublishStack.length > 0) {
      const frame = this._deferredPublishStack[this._deferredPublishStack.length - 1];
      frame.entries.push({
        order: frame.nextOrder ? frame.nextOrder() : frame.entries.length,
        run,
      });
      return;
    }
    run();
  }

  _discardDeferredFrame(frame) {
    if (!frame || frame.released) return;
    const idx = this._deferredPublishStack.indexOf(frame);
    if (idx >= 0) {
      const removed = this._deferredPublishStack.splice(idx);
      for (let i = 0; i < removed.length; i += 1) {
        removed[i].released = true;
      }
    } else {
      frame.released = true;
    }
  }

  _commitDeferredFrame(frame) {
    if (!frame || frame.released) return;
    frame.released = true;
    const idx = this._deferredPublishStack.indexOf(frame);
    if (idx < 0) return;
    this._deferredPublishStack.splice(idx, 1);
    if (this._deferredPublishStack.length > 0) {
      const target = idx > 0 ? this._deferredPublishStack[idx - 1] : this._deferredPublishStack[0];
      if (idx > 0) {
        for (let i = 0; i < frame.entries.length; i += 1) {
          target.entries.push(frame.entries[i]);
        }
      } else if (frame.entries.length > 0) {
        target.entries.unshift(...frame.entries);
      }
      return;
    }
    if (Array.isArray(frame.sink)) {
      for (let i = 0; i < frame.entries.length; i += 1) {
        frame.sink.push(frame.entries[i]);
      }
      return;
    }
    for (let i = 0; i < frame.entries.length; i += 1) {
      try {
        frame.entries[i].run();
      } catch (err) {
        if (typeof frame.onError === 'function') {
          try {
            frame.onError(err);
          } catch {
            // Isolate listener error handler failures after commit
          }
        }
      }
    }
  }

  /**
   * Internal savepoint for two-phase rollback by EquipmentService, ProductionService,
   * TransactionCoordinator, and RegionActions.
   *
   * @param {{ deferPublish?: boolean, sink?: Array<object>, nextOrder?: () => number, onError?: (err: unknown) => void }} [options]
   */
  createSavepoint(options = {}) {
    const clonedContainers = new Map();
    for (const [actorId, rec] of this._containers.entries()) {
      clonedContainers.set(actorId, {
        maxSlots: rec.maxSlots,
        maxWeightKg: rec.maxWeightKg,
        maxStackSize: rec.maxStackSize,
        slots: rec.slots.map((e) => cloneEntry(e)),
      });
    }
    let deferFrame = null;
    if (options && options.deferPublish === true) {
      const outer = this._deferredPublishStack.length > 0 ? this._deferredPublishStack[0] : null;
      deferFrame = {
        entries: [],
        sink: outer ? outer.sink : (Array.isArray(options.sink) ? options.sink : null),
        nextOrder: outer && outer.nextOrder
          ? outer.nextOrder
          : (typeof options.nextOrder === 'function' ? options.nextOrder : null),
        onError: outer && outer.onError
          ? outer.onError
          : (typeof options.onError === 'function' ? options.onError : null),
        released: false,
      };
      this._deferredPublishStack.push(deferFrame);
    }
    return {
      revision: this._revision,
      nextInstanceSeq: this._nextInstanceSeq,
      nextEventSeq: this._nextEventSeq,
      containers: clonedContainers,
      receiptKeys: new Set(this._receipts.keys()),
      ...(deferFrame ? { deferFrame } : {}),
    };
  }

  rollbackToSavepoint(savepoint) {
    if (!savepoint) return;
    if (savepoint.deferFrame) {
      this._discardDeferredFrame(savepoint.deferFrame);
    }
    this._revision = savepoint.revision;
    this._nextInstanceSeq = savepoint.nextInstanceSeq;
    this._nextEventSeq = savepoint.nextEventSeq;
    this._containers = new Map();
    for (const [actorId, rec] of savepoint.containers.entries()) {
      this._containers.set(actorId, {
        maxSlots: rec.maxSlots,
        maxWeightKg: rec.maxWeightKg,
        maxStackSize: rec.maxStackSize,
        slots: rec.slots.map((e) => cloneEntry(e)),
      });
    }
    for (const key of Array.from(this._receipts.keys())) {
      if (!savepoint.receiptKeys.has(key)) {
        this._receipts.delete(key);
      }
    }
  }

  commitSavepoint(savepoint) {
    if (!savepoint || !savepoint.deferFrame) return;
    this._commitDeferredFrame(savepoint.deferFrame);
  }

  /**
   * Serializes all actor inventories, strictly preserving legitimate empty arrays [].
   */
  serialize() {
    const actors = {};
    for (const actorId of Array.from(this._containers.keys()).sort()) {
      const rec = this._containers.get(actorId);
      actors[actorId] = {
        maxSlots: rec.maxSlots,
        maxWeightKg: rec.maxWeightKg,
        maxStackSize: rec.maxStackSize,
        items: rec.slots.map((e) => cloneEntry(e)),
      };
    }

    const snapshot = {
      schemaVersion: 1,
      contractVersion: CONTRACT_VERSION,
      sessionId: this._sessionId,
      revision: this._revision,
      nextInstanceSeq: this._nextInstanceSeq,
      actors,
    };

    const hygiene = validateTextHygiene(snapshot, 'inventorySnapshot');
    if (!hygiene.ok) {
      throw new Error(`InventoryService.serialize hygiene failure: ${hygiene.errors[0].message}`);
    }

    return snapshot;
  }

  /**
   * Restores inventory state from a snapshot.
   * Uses Array.isArray(actorSnap.items) exclusively — never `.length` — so empty
   * inventories ([]) are preserved with 100% fidelity.
   *
   * @param {object} snapshot
   */
  restore(snapshot) {
    this._assertNotDisposed();
    if (!isPlainObject(snapshot)) {
      throw new TypeError('InventoryService.restore requires a snapshot object');
    }
    if (snapshot.revision !== undefined && !isNonNegativeInteger(snapshot.revision)) {
      throw new RangeError('InventoryService.restore requires a non-negative integer revision');
    }

    const nextContainers = new Map();
    if (isPlainObject(snapshot.actors)) {
      for (const [actorId, actorSnap] of Object.entries(snapshot.actors)) {
        if (!isNonEmptyString(actorId) || !isPlainObject(actorSnap)) {
          throw new Error(`Invalid inventory actor snapshot for "${actorId}"`);
        }
        if (!Array.isArray(actorSnap.items)) {
          throw new Error(`Actor "${actorId}" snapshot.items must be an Array`);
        }

        const maxSlots = isNonNegativeInteger(actorSnap.maxSlots)
          ? actorSnap.maxSlots
          : this._defaultMaxSlots;
        const maxWeightKg =
          actorSnap.maxWeightKg === null || actorSnap.maxWeightKg === undefined
            ? this._defaultMaxWeightKg
            : typeof actorSnap.maxWeightKg === 'number' &&
                Number.isFinite(actorSnap.maxWeightKg) &&
                actorSnap.maxWeightKg >= 0
              ? actorSnap.maxWeightKg
              : this._defaultMaxWeightKg;
        const maxStackSize = isPositiveInteger(actorSnap.maxStackSize)
          ? actorSnap.maxStackSize
          : this._defaultMaxStackSize;

        const restoredSlots = [];
        for (let i = 0; i < actorSnap.items.length; i += 1) {
          const rawEntry = actorSnap.items[i];
          if (!isPlainObject(rawEntry) || !isNonEmptyString(rawEntry.id) || !isPositiveInteger(rawEntry.quantity)) {
            throw new Error(`Invalid InventoryEntry at actors["${actorId}"].items[${i}]`);
          }
          restoredSlots.push(cloneEntry(rawEntry));
        }

        if (restoredSlots.length > maxSlots) {
          throw new Error(
            `Restored slot count (${restoredSlots.length}) exceeds maxSlots (${maxSlots}) for "${actorId}"`
          );
        }

        nextContainers.set(actorId, {
          maxSlots,
          maxWeightKg,
          maxStackSize,
          slots: restoredSlots,
        });
      }
    }

    if (isNonEmptyString(snapshot.sessionId)) {
      this._sessionId = snapshot.sessionId;
    }
    this._revision = snapshot.revision !== undefined ? snapshot.revision : 0;
    if (isPositiveInteger(snapshot.nextInstanceSeq)) {
      this._nextInstanceSeq = snapshot.nextInstanceSeq;
    }
    this._containers = nextContainers;
    this._receipts.clear();
  }

  _assertNotDisposed() {
    if (this._disposed) {
      throw new Error('InventoryService has been disposed');
    }
  }

  dispose() {
    this._disposed = true;
    this._deferredPublishStack.length = 0;
    this._eventBus = null;
  }
}

export function createInventoryService(options = {}) {
  return new InventoryService(options);
}
