/**
 * @file src/domain/inventory/EquipmentService.js
 * Authoritative equipment and 7-slot wardrobe fashion manager implementing
 * EquippedSlots and FASHION_SLOTS from src/contracts/Character.d.ts and
 * src/contracts/validators.js (contractVersion = 1).
 *
 * Guarantees:
 * - Manages all 4 combat gear slots (mainHand, offHand, ranged, armor) and all
 *   7 canonical FASHION_SLOTS (headwear_hat, face_accessory, upper_outfit,
 *   lower_outfit, footwear_shoes, cloak_backpiece, waist_ornament).
 * - Mutual exclusion between two-handed mainHand weapons and offHand items:
 *   equipping a two-handed weapon automatically unequips both previous mainHand
 *   and offHand items back into InventoryService; equipping an offHand item while
 *   wielding a two-handed weapon automatically unequips the two-handed weapon.
 * - Full-bag swap protection: if InventoryService lacks slot/weight capacity to
 *   receive all displaced items, the entire equip/unequip operation rolls back
 *   atomically with code = 'INVENTORY_FULL' and zero item loss.
 */

import {
  CONTRACT_VERSION,
  FASHION_SLOTS,
  validateDomainEvent,
  validateTextHygiene,
} from '../../contracts/validators.js';

export { FASHION_SLOTS };

export const COMBAT_EQUIPMENT_SLOTS = Object.freeze([
  'mainHand',
  'offHand',
  'ranged',
  'armor',
]);

export const ALL_EQUIPMENT_SLOTS = Object.freeze([
  ...COMBAT_EQUIPMENT_SLOTS,
  ...FASHION_SLOTS,
]);

const FASHION_SLOT_SET = new Set(FASHION_SLOTS);
const ALL_SLOT_SET = new Set(ALL_EQUIPMENT_SLOTS);

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isNonNegativeInteger(value) {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

function sanitizeText(raw, fallback = 'equipment_operation') {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw
    .replace(/\s\u00b7|\u00b7\s/g, ' - ')
    .replace(/(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/gu, '')
    .trim();
  return cleaned.length > 0 ? cleaned : fallback;
}

function clonePlain(value) {
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map((el) => clonePlain(el));
  const out = {};
  for (const [k, v] of Object.entries(value)) {
    if (v !== undefined) out[k] = clonePlain(v);
  }
  return out;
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

function createEmptySlotMap() {
  const map = {};
  for (const slot of ALL_EQUIPMENT_SLOTS) {
    map[slot] = null;
  }
  return map;
}

export class EquipmentService {
  /**
   * @param {object} [options]
   * @param {import('./InventoryService.js').InventoryService} options.inventoryService
   * @param {string} [options.sessionId='default']
   * @param {import('../../core/EventBus.js').EventBus | null} [options.eventBus=null]
   * @param {Record<string, object> | ((itemId: string) => object | null)} [options.itemCatalog=null]
   * @param {number} [options.initialRevision=0]
   */
  constructor(options = {}) {
    if (!options.inventoryService || typeof options.inventoryService.removeItems !== 'function') {
      throw new TypeError('EquipmentService requires an InventoryService instance');
    }
    this._inventory = options.inventoryService;
    this._sessionId = isNonEmptyString(options.sessionId)
      ? options.sessionId
      : (this._inventory.sessionId ?? 'default');
    this._eventBus = options.eventBus ?? null;
    this._itemCatalog = options.itemCatalog ?? null;
    this._revision = isNonNegativeInteger(options.initialRevision) ? options.initialRevision : 0;

    /**
     * Maps actorId -> Record<SlotName, EquippedEntryDetail | null>
     * EquippedEntryDetail = { id, instanceId?, durability?, metadata?, twoHanded: boolean }
     * @type {Map<string, Record<string, object | null>>}
     */
    this._actorSlots = new Map();
    /** @type {Map<string, Readonly<object>>} */
    this._receipts = new Map();
    this._nextEventSeq = 0;
    this._disposed = false;
  }

  get disposed() {
    return this._disposed;
  }

  getRevision() {
    return this._revision;
  }

  _getItemDef(itemId) {
    if (!this._itemCatalog) return null;
    if (typeof this._itemCatalog === 'function') {
      return this._itemCatalog(itemId) ?? null;
    }
    if (isPlainObject(this._itemCatalog)) {
      return this._itemCatalog[itemId] ?? null;
    }
    return null;
  }

  _ensureActorMap(actorId) {
    let map = this._actorSlots.get(actorId);
    if (!map) {
      map = createEmptySlotMap();
      this._actorSlots.set(actorId, map);
    }
    return map;
  }

  _resolveItemMeta(entry, request = {}) {
    const def = this._getItemDef(entry.id);
    const meta = isPlainObject(entry.metadata) ? entry.metadata : {};

    const inferredSlot =
      (isNonEmptyString(request.slot) ? request.slot.trim() : null) ??
      (isNonEmptyString(meta.slot) ? meta.slot.trim() : null) ??
      (def && isNonEmptyString(def.slot) ? def.slot.trim() : null) ??
      (def && isPlainObject(def.garmentMeta) && isNonEmptyString(def.garmentMeta.slot)
        ? def.garmentMeta.slot.trim()
        : null);

    const allowedSlots =
      def && Array.isArray(def.allowedSlots)
        ? def.allowedSlots
        : def && isNonEmptyString(def.slot)
          ? [def.slot]
          : def && isPlainObject(def.garmentMeta) && isNonEmptyString(def.garmentMeta.slot)
            ? [def.garmentMeta.slot]
            : null;

    const twoHanded = Boolean(
      request.twoHanded === true ||
        meta.twoHanded === true ||
        meta.handedness === 'two_handed' ||
        (def && (def.twoHanded === true || def.handedness === 'two_handed'))
    );

    return {
      slot: inferredSlot,
      allowedSlots,
      twoHanded,
    };
  }

  /**
   * Returns canonical Character.d.ts EquippedSlots ({ [slot]: itemId | null }).
   *
   * @param {string} actorId
   * @returns {Readonly<Record<string, string | null>>}
   */
  getEquippedSlots(actorId) {
    const out = createEmptySlotMap();
    if (!isNonEmptyString(actorId)) return Object.freeze(out);
    const map = this._actorSlots.get(actorId);
    if (!map) return Object.freeze(out);
    for (const slot of ALL_EQUIPMENT_SLOTS) {
      out[slot] = map[slot] ? map[slot].id : null;
    }
    return Object.freeze(out);
  }

  /**
   * Returns full equipped entry details (preserving instanceId, durability, dye metadata).
   *
   * @param {string} actorId
   * @returns {Readonly<Record<string, object | null>>}
   */
  getEquippedDetails(actorId) {
    const out = createEmptySlotMap();
    if (!isNonEmptyString(actorId)) return Object.freeze(out);
    const map = this._actorSlots.get(actorId);
    if (!map) return Object.freeze(out);
    for (const slot of ALL_EQUIPMENT_SLOTS) {
      out[slot] = map[slot] ? clonePlain(map[slot]) : null;
    }
    return deepFreeze(out);
  }

  _nextSequence() {
    if (this._eventBus && typeof this._eventBus.getLastSequence === 'function') {
      this._nextEventSeq = Math.max(this._nextEventSeq, this._eventBus.getLastSequence());
    }
    this._nextEventSeq += 1;
    return this._nextEventSeq;
  }

  _makeFailure(code, reason, commandId) {
    return deepFreeze({
      ok: false,
      code,
      reason: sanitizeText(reason, 'Equipment operation rejected'),
      commandId: isNonEmptyString(commandId) ? commandId : 'equip_op',
      committedRevision: this._revision,
      events: [],
    });
  }

  /**
   * Atomically equip an item from the actor's InventoryService into a target slot.
   * Handles two-handed mainHand <-> offHand mutual exclusion and full-bag rollback.
   *
   * @param {object} request
   * @param {string} request.actorId
   * @param {string} [request.itemId]
   * @param {string} [request.instanceId]
   * @param {string} [request.slot]
   * @param {boolean} [request.twoHanded]
   * @param {string} [request.commandId]
   * @param {number} [request.expectedRevision]
   * @param {string} [request.sessionId]
   * @param {object} [options]
   */
  equip(request, options = {}) {
    if (this._disposed) {
      const cmdId = isPlainObject(request) ? request.commandId : undefined;
      return this._makeFailure('SESSION_DISPOSED', 'EquipmentService is disposed', cmdId);
    }
    if (!isPlainObject(request)) {
      return this._makeFailure('INVALID_SLOT', 'Equip request must be an object');
    }

    const commandId = isNonEmptyString(request.commandId) ? request.commandId : null;
    if (commandId && this._receipts.has(commandId)) {
      return deepFreeze({ ...this._receipts.get(commandId), idempotentReplay: true });
    }

    const { actorId } = request;
    if (!isNonEmptyString(actorId)) {
      return this._makeFailure('INVALID_SLOT', 'actorId is required', commandId);
    }
    if (request.expectedRevision !== undefined && request.expectedRevision !== this._revision) {
      return this._makeFailure(
        'REVISION_CONFLICT',
        `Expected equipment revision ${request.expectedRevision}, current is ${this._revision}`,
        commandId
      );
    }

    const itemId = isNonEmptyString(request.itemId)
      ? request.itemId.trim()
      : isNonEmptyString(request.id)
        ? request.id.trim()
        : null;
    const instanceId = isNonEmptyString(request.instanceId) ? request.instanceId.trim() : null;

    if (!itemId && !instanceId) {
      return this._makeFailure('INVALID_ITEM', 'equip() requires itemId or instanceId', commandId);
    }

    // Take full savepoints before pulling item out of InventoryService
    const invSavepoint = this._inventory.createSavepoint();
    const equipSavepoint = this.createSavepoint();

    const remResult = this._inventory.removeItems(
      actorId,
      [{ id: itemId ?? undefined, instanceId: instanceId ?? undefined, quantity: 1 }],
      { suppressBusPublish: true }
    );
    if (!remResult.ok) {
      this._inventory.rollbackToSavepoint(invSavepoint);
      return this._makeFailure(remResult.code, remResult.reason, commandId);
    }

    const pulledEntry = remResult.removedEntries[0];
    const resolvedMeta = this._resolveItemMeta(pulledEntry, request);
    const targetSlot = resolvedMeta.slot;

    if (!targetSlot || !ALL_SLOT_SET.has(targetSlot)) {
      this._inventory.rollbackToSavepoint(invSavepoint);
      return this._makeFailure(
        'INVALID_SLOT',
        `Unsupported or missing equipment slot "${String(targetSlot)}"`,
        commandId
      );
    }

    if (resolvedMeta.allowedSlots && !resolvedMeta.allowedSlots.includes(targetSlot)) {
      this._inventory.rollbackToSavepoint(invSavepoint);
      return this._makeFailure(
        'INVALID_SLOT',
        `Item "${pulledEntry.id}" cannot be equipped in slot "${targetSlot}"`,
        commandId
      );
    }

    if (resolvedMeta.twoHanded && targetSlot !== 'mainHand') {
      this._inventory.rollbackToSavepoint(invSavepoint);
      return this._makeFailure(
        'INVALID_SLOT',
        `Two-handed weapon "${pulledEntry.id}" can only be equipped in mainHand`,
        commandId
      );
    }

    const slotMap = this._ensureActorMap(actorId);
    const displacedEntries = [];
    const clearedSlots = [];

    if (slotMap[targetSlot] !== null) {
      displacedEntries.push(this._toInventoryReturnEntry(slotMap[targetSlot]));
      clearedSlots.push(targetSlot);
    }

    // Mutual exclusion A: equipping two-handed weapon in mainHand displaces offHand
    if (targetSlot === 'mainHand' && resolvedMeta.twoHanded && slotMap.offHand !== null) {
      displacedEntries.push(this._toInventoryReturnEntry(slotMap.offHand));
      clearedSlots.push('offHand');
    }

    // Mutual exclusion B: equipping offHand while wielding two-handed weapon in mainHand displaces mainHand
    if (targetSlot === 'offHand' && slotMap.mainHand !== null && slotMap.mainHand.twoHanded === true) {
      displacedEntries.push(this._toInventoryReturnEntry(slotMap.mainHand));
      clearedSlots.push('mainHand');
    }

    if (displacedEntries.length > 0) {
      const returnRes = this._inventory.addItems(actorId, displacedEntries, {
        suppressBusPublish: true,
      });
      if (!returnRes.ok) {
        this._inventory.rollbackToSavepoint(invSavepoint);
        this.rollbackToSavepoint(equipSavepoint);
        return this._makeFailure(
          returnRes.code,
          `Cannot unequip displaced gear into inventory: ${returnRes.reason}`,
          commandId
        );
      }
    }

    // Commit slot mutations
    for (const s of clearedSlots) {
      slotMap[s] = null;
    }
    const equippedRecord = {
      id: pulledEntry.id,
      twoHanded: resolvedMeta.twoHanded,
    };
    if (pulledEntry.instanceId !== undefined) equippedRecord.instanceId = pulledEntry.instanceId;
    if (pulledEntry.durability !== undefined) equippedRecord.durability = pulledEntry.durability;
    if (pulledEntry.metadata !== undefined) equippedRecord.metadata = clonePlain(pulledEntry.metadata);
    slotMap[targetSlot] = equippedRecord;

    this._revision += 1;
    const sequence = this._nextSequence();
    const category = FASHION_SLOT_SET.has(targetSlot) ? 'wardrobe' : 'inventory';
    const equippedSlotsSnapshot = this.getEquippedSlots(actorId);

    const domainEvent = deepFreeze({
      eventId: `evt_eq_${this._revision}_${sequence}`,
      type: 'equipment.slot_updated',
      category,
      sessionId: isNonEmptyString(request.sessionId) ? request.sessionId : this._sessionId,
      sequence,
      revision: this._revision,
      timestampMs: Date.now(),
      causedByCommandId: commandId,
      actorId,
      payload: {
        actorId,
        slot: targetSlot,
        equippedItemId: pulledEntry.id,
        twoHanded: resolvedMeta.twoHanded,
        unequippedItemIds: displacedEntries.map((d) => d.id),
        equipped: equippedSlotsSnapshot,
      },
    });

    const check = validateDomainEvent(domainEvent);
    if (!check.ok) {
      throw new Error(`EquipmentService constructed invalid DomainEvent: ${check.errors[0].message}`);
    }

    const result = deepFreeze({
      ok: true,
      commandId: commandId ?? `eq_${this._revision}`,
      idempotentReplay: false,
      actorId,
      slot: targetSlot,
      equippedItemId: pulledEntry.id,
      unequippedEntries: displacedEntries,
      equipped: equippedSlotsSnapshot,
      committedRevision: this._revision,
      events: [domainEvent],
    });

    if (commandId) {
      this._receipts.set(commandId, result);
    }
    if (options.suppressBusPublish !== true && this._eventBus && !this._eventBus.disposed) {
      this._eventBus.publish(domainEvent);
    }

    return result;
  }

  /**
   * Atomically unequip an item from `slot` back into `InventoryService`.
   * Rejects with code = 'INVENTORY_FULL' if the actor's bag cannot accept the item.
   */
  unequip(request, options = {}) {
    if (this._disposed) {
      const cmdId = isPlainObject(request) ? request.commandId : undefined;
      return this._makeFailure('SESSION_DISPOSED', 'EquipmentService is disposed', cmdId);
    }
    if (!isPlainObject(request)) {
      return this._makeFailure('INVALID_SLOT', 'Unequip request must be an object');
    }

    const commandId = isNonEmptyString(request.commandId) ? request.commandId : null;
    if (commandId && this._receipts.has(commandId)) {
      return deepFreeze({ ...this._receipts.get(commandId), idempotentReplay: true });
    }

    const { actorId, slot } = request;
    if (!isNonEmptyString(actorId)) {
      return this._makeFailure('INVALID_SLOT', 'actorId is required', commandId);
    }
    if (!isNonEmptyString(slot) || !ALL_SLOT_SET.has(slot.trim())) {
      return this._makeFailure('INVALID_SLOT', `Invalid equipment slot "${String(slot)}"`, commandId);
    }
    if (request.expectedRevision !== undefined && request.expectedRevision !== this._revision) {
      return this._makeFailure(
        'REVISION_CONFLICT',
        `Expected equipment revision ${request.expectedRevision}, current is ${this._revision}`,
        commandId
      );
    }

    const targetSlot = slot.trim();
    const slotMap = this._actorSlots.get(actorId);
    const current = slotMap ? slotMap[targetSlot] : null;

    if (!current) {
      return this._makeFailure('SLOT_EMPTY', `Slot "${targetSlot}" is already empty`, commandId);
    }

    const invSavepoint = this._inventory.createSavepoint();
    const returnEntry = this._toInventoryReturnEntry(current);
    const addRes = this._inventory.addItems(actorId, [returnEntry], { suppressBusPublish: true });
    if (!addRes.ok) {
      this._inventory.rollbackToSavepoint(invSavepoint);
      return this._makeFailure(addRes.code, addRes.reason, commandId);
    }

    slotMap[targetSlot] = null;
    this._revision += 1;

    const sequence = this._nextSequence();
    const category = FASHION_SLOT_SET.has(targetSlot) ? 'wardrobe' : 'inventory';
    const equippedSlotsSnapshot = this.getEquippedSlots(actorId);

    const domainEvent = deepFreeze({
      eventId: `evt_eq_${this._revision}_${sequence}`,
      type: 'equipment.slot_updated',
      category,
      sessionId: isNonEmptyString(request.sessionId) ? request.sessionId : this._sessionId,
      sequence,
      revision: this._revision,
      timestampMs: Date.now(),
      causedByCommandId: commandId,
      actorId,
      payload: {
        actorId,
        slot: targetSlot,
        equippedItemId: null,
        unequippedItemIds: [returnEntry.id],
        equipped: equippedSlotsSnapshot,
      },
    });

    const result = deepFreeze({
      ok: true,
      commandId: commandId ?? `uneq_${this._revision}`,
      idempotentReplay: false,
      actorId,
      slot: targetSlot,
      unequippedEntry: returnEntry,
      equipped: equippedSlotsSnapshot,
      committedRevision: this._revision,
      events: [domainEvent],
    });

    if (commandId) {
      this._receipts.set(commandId, result);
    }
    if (options.suppressBusPublish !== true && this._eventBus && !this._eventBus.disposed) {
      this._eventBus.publish(domainEvent);
    }

    return result;
  }

  /**
   * Adjusts durability on an equipped item (e.g., pickaxe/hammer equipped in mainHand).
   */
  adjustEquippedDurability(actorId, slot, deltaDurability) {
    this._assertNotDisposed();
    if (!isNonEmptyString(actorId) || !ALL_SLOT_SET.has(slot)) {
      return { ok: false, code: 'INVALID_SLOT', reason: 'Invalid actorId or slot' };
    }
    const slotMap = this._actorSlots.get(actorId);
    const equipped = slotMap ? slotMap[slot] : null;
    if (!equipped) {
      return { ok: false, code: 'SLOT_EMPTY', reason: `No tool equipped in "${slot}"` };
    }
    const currentDurability = typeof equipped.durability === 'number' ? equipped.durability : 100;
    if (deltaDurability < 0 && currentDurability <= 0) {
      return { ok: false, code: 'TOOL_BROKEN', reason: `Equipped tool "${equipped.id}" is broken` };
    }
    const nextDurability = Math.max(0, currentDurability + deltaDurability);
    const actualDelta = nextDurability - currentDurability;
    equipped.durability = nextDurability;
    this._revision += 1;

    return {
      ok: true,
      itemId: equipped.id,
      durabilityBefore: currentDurability,
      durabilityAfter: nextDurability,
      actualDelta,
    };
  }

  _toInventoryReturnEntry(equippedDetail) {
    const entry = {
      id: equippedDetail.id,
      quantity: 1,
    };
    if (equippedDetail.instanceId !== undefined) entry.instanceId = equippedDetail.instanceId;
    if (equippedDetail.durability !== undefined) entry.durability = equippedDetail.durability;
    if (equippedDetail.metadata !== undefined) entry.metadata = clonePlain(equippedDetail.metadata);
    return entry;
  }

  createSavepoint() {
    const clonedActors = new Map();
    for (const [actorId, map] of this._actorSlots.entries()) {
      clonedActors.set(actorId, clonePlain(map));
    }
    return {
      revision: this._revision,
      nextEventSeq: this._nextEventSeq,
      actorSlots: clonedActors,
      receiptKeys: new Set(this._receipts.keys()),
    };
  }

  rollbackToSavepoint(savepoint) {
    if (!savepoint) return;
    this._revision = savepoint.revision;
    this._nextEventSeq = savepoint.nextEventSeq;
    this._actorSlots = new Map();
    for (const [actorId, map] of savepoint.actorSlots.entries()) {
      this._actorSlots.set(actorId, clonePlain(map));
    }
    for (const key of Array.from(this._receipts.keys())) {
      if (!savepoint.receiptKeys.has(key)) {
        this._receipts.delete(key);
      }
    }
  }

  serialize() {
    const actors = {};
    for (const actorId of Array.from(this._actorSlots.keys()).sort()) {
      const map = this._actorSlots.get(actorId);
      actors[actorId] = {
        equipped: { ...this.getEquippedSlots(actorId) },
        details: clonePlain(map),
      };
    }

    const snapshot = {
      schemaVersion: 1,
      contractVersion: CONTRACT_VERSION,
      sessionId: this._sessionId,
      revision: this._revision,
      actors,
    };

    const hygiene = validateTextHygiene(snapshot, 'equipmentSnapshot');
    if (!hygiene.ok) {
      throw new Error(`EquipmentService.serialize hygiene failure: ${hygiene.errors[0].message}`);
    }
    return snapshot;
  }

  restore(snapshot) {
    this._assertNotDisposed();
    if (!isPlainObject(snapshot)) {
      throw new TypeError('EquipmentService.restore requires a snapshot object');
    }
    if (snapshot.revision !== undefined && !isNonNegativeInteger(snapshot.revision)) {
      throw new RangeError('EquipmentService.restore requires a non-negative integer revision');
    }

    const nextActors = new Map();
    if (isPlainObject(snapshot.actors)) {
      for (const [actorId, rec] of Object.entries(snapshot.actors)) {
        if (!isNonEmptyString(actorId) || !isPlainObject(rec)) {
          throw new Error(`Invalid equipment actor snapshot for "${actorId}"`);
        }
        const slotMap = createEmptySlotMap();
        const detailsSource = isPlainObject(rec.details) ? rec.details : null;
        const simpleSource = isPlainObject(rec.equipped) ? rec.equipped : rec;

        for (const slot of ALL_EQUIPMENT_SLOTS) {
          if (detailsSource && isPlainObject(detailsSource[slot]) && isNonEmptyString(detailsSource[slot].id)) {
            slotMap[slot] = clonePlain(detailsSource[slot]);
          } else if (isNonEmptyString(simpleSource[slot])) {
            slotMap[slot] = {
              id: simpleSource[slot].trim(),
              twoHanded: false,
            };
          } else {
            slotMap[slot] = null;
          }
        }
        nextActors.set(actorId, slotMap);
      }
    }

    if (isNonEmptyString(snapshot.sessionId)) {
      this._sessionId = snapshot.sessionId;
    }
    this._revision = snapshot.revision !== undefined ? snapshot.revision : 0;
    this._actorSlots = nextActors;
    this._receipts.clear();
  }

  _assertNotDisposed() {
    if (this._disposed) {
      throw new Error('EquipmentService has been disposed');
    }
  }

  dispose() {
    this._disposed = true;
    this._eventBus = null;
  }
}

export function createEquipmentService(options = {}) {
  return new EquipmentService(options);
}
