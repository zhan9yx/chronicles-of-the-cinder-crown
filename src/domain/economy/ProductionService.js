/**
 * @file src/domain/economy/ProductionService.js
 * Unified authoritative production, gathering, and processing service for mining,
 * metallurgy, alchemy, cooking, farming, and crafting, strictly implementing
 * ProductionResult from src/contracts/Economy.d.ts (contractVersion = 1).
 *
 * Critical remediation of Audit 3.5.3.C:
 * - Consumes exact required inputs, applies exact computed outputs (yields/produced),
 *   updates toolDurabilityDelta and stationRevision atomically.
 * - IRONCLAD RULE: When produced.length === 0 (depleted mineral vein, dry strike,
 *   failed recipe batch, or cancelled action), ZERO fallback or placeholder items
 *   are ever fabricated or granted to InventoryService.
 * - Full-bag rollback: if InventoryService cannot hold all produced outputs after
 *   deducting consumed materials, all consumed materials, tool durability, and
 *   station charges roll back atomically with code = 'INVENTORY_FULL'.
 * - Duplicate commandId clicks resolve idempotently without double-consuming or
 *   double-granting items.
 */

import {
  CONTRACT_VERSION,
  validateDomainEvent,
  validateTextHygiene,
} from '../../contracts/validators.js';
import { parseIdentityId } from '../../core/IdentityIds.js';
import { deepClonePlain, deepFreeze, sanitizeHygieneText } from './EconomyLedger.js';

export const PRODUCTION_DOMAINS = Object.freeze([
  'mining',
  'metallurgy',
  'alchemy',
  'cooking',
  'farming',
  'crafting',
]);

export const PRODUCTION_ERROR_CODES = Object.freeze({
  DEPLETED_NODE: 'DEPLETED_NODE',
  MISSING_MATERIALS: 'MISSING_MATERIALS',
  INVALID_STATION: 'INVALID_STATION',
  INVENTORY_FULL: 'INVENTORY_FULL',
  TOOL_BROKEN: 'TOOL_BROKEN',
  CRAFT_FAILED: 'CRAFT_FAILED',
  CANCELLED: 'CANCELLED',
});

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

const MAX_INSTANCE_ID_LENGTH = 256;
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function isPositiveInteger(value) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 1;
}

function isNonNegativeInteger(value) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function readOwnDataProperty(obj, key) {
  if (!Object.prototype.hasOwnProperty.call(obj, key)) {
    return { present: false, invalid: false, value: undefined };
  }
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc || !Object.prototype.hasOwnProperty.call(desc, 'value')) {
    return { present: true, invalid: true, value: undefined };
  }
  return { present: true, invalid: false, value: desc.value };
}

function isValidInstanceId(value) {
  if (typeof value !== 'string' || value.length === 0 || value.length > MAX_INSTANCE_ID_LENGTH) {
    return false;
  }
  if (value.trim() !== value || DANGEROUS_KEYS.has(value)) {
    return false;
  }
  const parsed = parseIdentityId(value);
  return !parsed.valid || parsed.kind === 'instance';
}

function normalizeItemAmountList(rawList, label = 'items') {
  if (rawList === undefined || rawList === null) {
    return { ok: true, items: [] };
  }
  if (!Array.isArray(rawList)) {
    return { ok: false, reason: `${label} must be an array` };
  }
  const normalized = [];
  const seenInstanceIds = new Set();
  for (let i = 0; i < rawList.length; i += 1) {
    const item = rawList[i];
    if (!isPlainObject(item)) {
      return { ok: false, reason: `${label}[${i}] must be an object` };
    }
    const itemIdProp = readOwnDataProperty(item, 'itemId');
    const idProp = readOwnDataProperty(item, 'id');
    const qtyProp = readOwnDataProperty(item, 'quantity');
    const qualityProp = readOwnDataProperty(item, 'quality');
    const instProp = readOwnDataProperty(item, 'instanceId');
    if (
      itemIdProp.invalid ||
      idProp.invalid ||
      qtyProp.invalid ||
      qualityProp.invalid ||
      instProp.invalid
    ) {
      return { ok: false, reason: `${label}[${i}] must use plain data properties` };
    }
    const itemId = isNonEmptyString(itemIdProp.value)
      ? itemIdProp.value.trim()
      : isNonEmptyString(idProp.value)
        ? idProp.value.trim()
        : null;
    if (!itemId) {
      return { ok: false, reason: `${label}[${i}] requires a non-empty itemId` };
    }
    if (!isPositiveInteger(qtyProp.value)) {
      return { ok: false, reason: `${label}[${i}] ("${itemId}") requires a positive integer quantity` };
    }
    const rec = {
      itemId,
      quantity: qtyProp.value,
    };
    if (isNonEmptyString(qualityProp.value)) {
      rec.quality = qualityProp.value.trim();
    }
    if (instProp.present && instProp.value !== undefined) {
      if (!isValidInstanceId(instProp.value)) {
        return { ok: false, reason: `${label}[${i}] ("${itemId}") requires a valid instanceId` };
      }
      if (instProp.value === itemId) {
        return { ok: false, reason: `${label}[${i}] ("${itemId}") instanceId must not equal itemId` };
      }
      if (qtyProp.value !== 1) {
        return {
          ok: false,
          reason: `${label}[${i}] ("${itemId}") with instanceId "${instProp.value}" requires quantity === 1`,
        };
      }
      if (seenInstanceIds.has(instProp.value)) {
        return { ok: false, reason: `${label}[${i}] duplicates instanceId "${instProp.value}"` };
      }
      seenInstanceIds.add(instProp.value);
      rec.instanceId = instProp.value;
    }
    const hygiene = validateTextHygiene(rec, `${label}[${i}]`);
    if (!hygiene.ok) {
      return { ok: false, reason: hygiene.errors[0].message };
    }
    normalized.push(rec);
  }
  return { ok: true, items: normalized };
}

function entryToItemAmount(entry) {
  if (!isPlainObject(entry)) return null;
  const idProp = readOwnDataProperty(entry, 'id');
  const itemIdProp = readOwnDataProperty(entry, 'itemId');
  const qtyProp = readOwnDataProperty(entry, 'quantity');
  const qualityProp = readOwnDataProperty(entry, 'quality');
  const metaProp = readOwnDataProperty(entry, 'metadata');
  const instProp = readOwnDataProperty(entry, 'instanceId');
  if (
    idProp.invalid ||
    itemIdProp.invalid ||
    qtyProp.invalid ||
    qualityProp.invalid ||
    metaProp.invalid ||
    instProp.invalid
  ) {
    return null;
  }
  const itemId = isNonEmptyString(idProp.value)
    ? idProp.value.trim()
    : isNonEmptyString(itemIdProp.value)
      ? itemIdProp.value.trim()
      : null;
  if (!itemId || !isPositiveInteger(qtyProp.value)) return null;
  const rec = { itemId, quantity: qtyProp.value };
  let quality = null;
  if (isNonEmptyString(qualityProp.value)) {
    quality = qualityProp.value.trim();
  } else if (isPlainObject(metaProp.value)) {
    const metaQualityProp = readOwnDataProperty(metaProp.value, 'quality');
    if (metaQualityProp.invalid) return null;
    if (isNonEmptyString(metaQualityProp.value)) {
      quality = metaQualityProp.value.trim();
    }
  }
  if (quality) rec.quality = quality;
  if (instProp.present && instProp.value !== undefined) {
    if (!isValidInstanceId(instProp.value) || instProp.value === itemId || qtyProp.value !== 1) {
      return null;
    }
    rec.instanceId = instProp.value;
  }
  return rec;
}

function buildItemAmountTotals(list) {
  const totals = new Map();
  for (let i = 0; i < list.length; i += 1) {
    const item = list[i];
    const key = JSON.stringify([item.itemId, item.quality ?? '']);
    totals.set(key, (totals.get(key) ?? 0) + item.quantity);
  }
  return totals;
}

function sameTotals(a, b) {
  if (a.size !== b.size) return false;
  for (const [key, qty] of a.entries()) {
    if (b.get(key) !== qty) return false;
  }
  return true;
}

function requestMatchesCachedItems(requestedList, cachedList) {
  if (!Array.isArray(cachedList)) return false;
  if (!sameTotals(buildItemAmountTotals(requestedList), buildItemAmountTotals(cachedList))) {
    return false;
  }
  const cachedByInstance = new Map();
  for (let i = 0; i < cachedList.length; i += 1) {
    const entry = cachedList[i];
    if (entry && entry.instanceId !== undefined) {
      cachedByInstance.set(entry.instanceId, entry);
    }
  }
  for (let i = 0; i < requestedList.length; i += 1) {
    const req = requestedList[i];
    if (req.instanceId !== undefined) {
      const hit = cachedByInstance.get(req.instanceId);
      if (
        !hit ||
        hit.itemId !== req.itemId ||
        hit.quantity !== 1 ||
        (hit.quality ?? undefined) !== (req.quality ?? undefined)
      ) {
        return false;
      }
    }
  }
  return true;
}

function reconcileProducedEntries(producedList, addRes) {
  if (producedList.length === 0) {
    return { ok: true, items: [] };
  }
  const expectsInstance = producedList.some((item) => item.instanceId !== undefined);
  if (!Array.isArray(addRes.addedEntries)) {
    if (expectsInstance) {
      return { ok: false, reason: 'Inventory receipt missing addedEntries for instanced output' };
    }
    return { ok: true, items: producedList };
  }
  const mapped = [];
  const seen = new Set();
  for (let i = 0; i < addRes.addedEntries.length; i += 1) {
    const rec = entryToItemAmount(addRes.addedEntries[i]);
    if (!rec) {
      return { ok: false, reason: `Inventory receipt addedEntries[${i}] is invalid` };
    }
    if (rec.instanceId !== undefined) {
      if (seen.has(rec.instanceId)) {
        return { ok: false, reason: `Inventory receipt duplicates instanceId "${rec.instanceId}"` };
      }
      seen.add(rec.instanceId);
    }
    mapped.push(rec);
  }
  if (!requestMatchesCachedItems(producedList, mapped)) {
    return { ok: false, reason: 'Inventory receipt dropped or altered produced item identity' };
  }
  return { ok: true, items: mapped };
}

function verifyRemovedInstances(consumedList, remRes) {
  const expected = consumedList.filter((item) => item.instanceId !== undefined);
  if (expected.length === 0) return { ok: true };
  if (!Array.isArray(remRes.removedEntries)) {
    return { ok: false, reason: 'Inventory receipt missing removedEntries for instanced input' };
  }
  const removedByInstance = new Map();
  for (let i = 0; i < remRes.removedEntries.length; i += 1) {
    const rec = entryToItemAmount(remRes.removedEntries[i]);
    if (rec && rec.instanceId !== undefined) {
      if (removedByInstance.has(rec.instanceId)) {
        return { ok: false, reason: `Inventory receipt duplicates removed instanceId "${rec.instanceId}"` };
      }
      removedByInstance.set(rec.instanceId, rec);
    }
  }
  for (let i = 0; i < expected.length; i += 1) {
    const req = expected[i];
    const hit = removedByInstance.get(req.instanceId);
    if (
      !hit ||
      hit.itemId !== req.itemId ||
      hit.quantity !== 1 ||
      (req.quality !== undefined && hit.quality !== req.quality)
    ) {
      return { ok: false, reason: `Inventory receipt did not remove instanceId "${req.instanceId}"` };
    }
  }
  return { ok: true };
}

function matchesCachedReceipt(cached, request) {
  if (
    request.stationId !== undefined &&
    (!isNonEmptyString(request.stationId) || request.stationId.trim() !== cached.stationId)
  ) {
    return false;
  }
  const cachedActorId = Array.isArray(cached.events) && cached.events[0] ? cached.events[0].actorId : null;
  if (cachedActorId && request.actorId !== undefined && request.actorId !== cachedActorId) {
    return false;
  }
  if (request.recipeId !== undefined) {
    if (request.recipeId === null) {
      if ((cached.recipeId ?? null) !== null) return false;
    } else if (!isNonEmptyString(request.recipeId) || request.recipeId.trim() !== cached.recipeId) {
      return false;
    }
  }
  if (request.consumed !== undefined) {
    const parsed = normalizeItemAmountList(request.consumed, 'consumed');
    if (!parsed.ok || !requestMatchesCachedItems(parsed.items, cached.consumed)) {
      return false;
    }
  }
  if (cached.ok === false) {
    return request.craftSucceeded === false;
  }
  if (request.craftSucceeded === false) {
    return false;
  }
  if (request.produced !== undefined || request.yields !== undefined) {
    const raw = request.produced !== undefined ? request.produced : request.yields;
    const parsed = normalizeItemAmountList(raw, 'produced');
    if (!parsed.ok || !requestMatchesCachedItems(parsed.items, cached.produced)) {
      return false;
    }
  }
  return true;
}

function scaleItemAmounts(items, multiplier) {
  if (multiplier === 1) {
    return items.map((i) => ({ ...i }));
  }
  return items.map((i) => ({
    ...i,
    quantity: i.quantity * multiplier,
  }));
}

export class ProductionService {
  /**
   * @param {object} options
   * @param {import('../inventory/InventoryService.js').InventoryService} options.inventoryService
   * @param {import('../inventory/EquipmentService.js').EquipmentService | null} [options.equipmentService=null]
   * @param {import('../../core/EventBus.js').EventBus | null} [options.eventBus=null]
   * @param {string} [options.sessionId='default']
   * @param {boolean} [options.strictStations=true]
   */
  constructor(options = {}) {
    if (!options.inventoryService || typeof options.inventoryService.addItems !== 'function') {
      throw new TypeError('ProductionService requires an InventoryService instance');
    }
    this._inventory = options.inventoryService;
    this._equipment = options.equipmentService ?? null;
    this._eventBus = options.eventBus ?? null;
    this._sessionId = isNonEmptyString(options.sessionId)
      ? options.sessionId
      : (this._inventory.sessionId ?? 'default');
    this._strictStations = options.strictStations !== false;

    /**
     * @type {Map<string, {
     *   stationId: string,
     *   domain: string,
     *   revision: number,
     *   remainingCharges: number | null,
     *   sceneId: string | null,
     *   allowedRecipes: string[] | null,
     *   defaultToolCost: number,
     *   defaultElapsedSeconds: number,
     *   metadata: Record<string, unknown>
     * }>}
     */
    this._stations = new Map();

    /**
     * @type {Map<string, {
     *   recipeId: string,
     *   domain: string,
     *   inputs: Array<object>,
     *   outputs: Array<object>,
     *   toolDurabilityCost: number,
     *   elapsedGameSeconds: number,
     *   consumeOnFailure: boolean,
     *   requiredStationParam?: Record<string, unknown>
     * }>}
     */
    this._recipes = new Map();

    /** @type {Map<string, Readonly<object>>} */
    this._receipts = new Map();
    this._nextEventSeq = 0;
    this._disposed = false;
  }

  get disposed() {
    return this._disposed;
  }

  /**
   * Register a gathering node (mineral vein, crop plot) or crafting station (furnace,
   * anvil, alchemy bench, cooking hearth).
   */
  registerStation(stationId, config = {}) {
    this._assertNotDisposed();
    if (!isNonEmptyString(stationId)) {
      throw new TypeError('ProductionService.registerStation requires a non-empty stationId');
    }
    const domain = isNonEmptyString(config.domain) && PRODUCTION_DOMAINS.includes(config.domain)
      ? config.domain
      : 'crafting';
    const remainingCharges =
      config.remainingCharges === null || config.remainingCharges === undefined
        ? null
        : isNonNegativeInteger(config.remainingCharges)
          ? config.remainingCharges
          : null;

    const record = {
      stationId: stationId.trim(),
      domain,
      revision: isNonNegativeInteger(config.revision) ? config.revision : 0,
      remainingCharges,
      sceneId: isNonEmptyString(config.sceneId) ? config.sceneId.trim() : null,
      allowedRecipes: Array.isArray(config.allowedRecipes)
        ? config.allowedRecipes.filter(isNonEmptyString).map((r) => r.trim())
        : null,
      defaultToolCost: isNonNegativeInteger(config.defaultToolCost) ? config.defaultToolCost : 0,
      defaultElapsedSeconds:
        typeof config.defaultElapsedSeconds === 'number' &&
        Number.isFinite(config.defaultElapsedSeconds) &&
        config.defaultElapsedSeconds >= 0
          ? config.defaultElapsedSeconds
          : 0,
      metadata: isPlainObject(config.metadata) ? deepClonePlain(config.metadata) : {},
    };

    this._stations.set(record.stationId, record);
    return deepFreeze(deepClonePlain(record));
  }

  getStation(stationId) {
    if (!isNonEmptyString(stationId)) return null;
    const st = this._stations.get(stationId.trim());
    return st ? deepFreeze(deepClonePlain(st)) : null;
  }

  getStationRevision(stationId) {
    if (!isNonEmptyString(stationId)) return 0;
    const st = this._stations.get(stationId.trim());
    return st ? st.revision : 0;
  }

  /**
   * Register a deterministic crafting/smelting/alchemy/cooking/farming recipe.
   */
  registerRecipe(recipeId, config = {}) {
    this._assertNotDisposed();
    if (!isNonEmptyString(recipeId)) {
      throw new TypeError('ProductionService.registerRecipe requires a non-empty recipeId');
    }
    const domain = isNonEmptyString(config.domain) && PRODUCTION_DOMAINS.includes(config.domain)
      ? config.domain
      : 'crafting';

    const inRes = normalizeItemAmountList(config.inputs ?? config.consumed ?? [], 'recipe.inputs');
    if (!inRes.ok) {
      throw new Error(`Invalid recipe inputs for "${recipeId}": ${inRes.reason}`);
    }
    const outRes = normalizeItemAmountList(config.outputs ?? config.produced ?? [], 'recipe.outputs');
    if (!outRes.ok) {
      throw new Error(`Invalid recipe outputs for "${recipeId}": ${outRes.reason}`);
    }

    const recipe = {
      recipeId: recipeId.trim(),
      domain,
      inputs: inRes.items,
      outputs: outRes.items,
      toolDurabilityCost: isNonNegativeInteger(config.toolDurabilityCost) ? config.toolDurabilityCost : 0,
      elapsedGameSeconds:
        typeof config.elapsedGameSeconds === 'number' &&
        Number.isFinite(config.elapsedGameSeconds) &&
        config.elapsedGameSeconds >= 0
          ? config.elapsedGameSeconds
          : 1,
      consumeOnFailure: config.consumeOnFailure === true,
      requiredStationParams: isPlainObject(config.requiredStationParams)
        ? deepClonePlain(config.requiredStationParams)
        : null,
    };

    this._recipes.set(recipe.recipeId, recipe);
    return deepFreeze(deepClonePlain(recipe));
  }

  getRecipe(recipeId) {
    if (!isNonEmptyString(recipeId)) return null;
    const r = this._recipes.get(recipeId.trim());
    return r ? deepFreeze(deepClonePlain(r)) : null;
  }

  getReceipt(commandId) {
    if (!isNonEmptyString(commandId)) return null;
    return this._receipts.get(commandId.trim()) ?? null;
  }

  _nextSequence() {
    if (this._eventBus && typeof this._eventBus.getLastSequence === 'function') {
      this._nextEventSeq = Math.max(this._nextEventSeq, this._eventBus.getLastSequence());
    }
    this._nextEventSeq += 1;
    return this._nextEventSeq;
  }

  _makeFailure({
    code,
    stationId,
    recipeId = null,
    stationRevision = 0,
    reason,
    consumed = [],
    toolDurabilityDelta = 0,
    elapsedGameSeconds = 0,
  }) {
    return deepFreeze({
      ok: false,
      code,
      stationId: isNonEmptyString(stationId) ? stationId.trim() : 'unknown_station',
      recipeId: isNonEmptyString(recipeId) ? recipeId.trim() : null,
      consumed,
      produced: [],
      toolDurabilityDelta,
      stationRevision,
      elapsedGameSeconds,
      reason: sanitizeHygieneText(reason, 'Production cancelled or rejected'),
      events: [],
    });
  }

  _applyToolDurabilityCost(actorId, toolSpec, cost) {
    if (!cost || cost <= 0) {
      return { ok: true, actualDelta: 0 };
    }
    const slot = isPlainObject(toolSpec) && isNonEmptyString(toolSpec.slot)
      ? toolSpec.slot.trim()
      : 'mainHand';
    const instanceId = isPlainObject(toolSpec) && isNonEmptyString(toolSpec.instanceId)
      ? toolSpec.instanceId.trim()
      : null;
    const itemId = isPlainObject(toolSpec) && isNonEmptyString(toolSpec.itemId || toolSpec.id)
      ? (toolSpec.itemId || toolSpec.id).trim()
      : typeof toolSpec === 'string' && isNonEmptyString(toolSpec)
        ? toolSpec.trim()
        : null;

    // 1. Check EquipmentService first when equipped tool matches or no inventory instanceId forced
    if (this._equipment && !instanceId) {
      const equippedDetails = this._equipment.getEquippedDetails(actorId);
      const equippedInSlot = equippedDetails[slot];
      if (equippedInSlot && (!itemId || equippedInSlot.id === itemId)) {
        const eqRes = this._equipment.adjustEquippedDurability(actorId, slot, -cost);
        if (!eqRes.ok) {
          return { ok: false, code: PRODUCTION_ERROR_CODES.TOOL_BROKEN, reason: eqRes.reason };
        }
        return { ok: true, actualDelta: eqRes.actualDelta };
      }
    }

    // 2. Otherwise check InventoryService
    if (instanceId || itemId) {
      const invRes = this._inventory.adjustItemDurability(
        actorId,
        { instanceId: instanceId ?? undefined, id: itemId ?? undefined },
        -cost,
        { suppressBusPublish: true }
      );
      if (!invRes.ok) {
        const code = invRes.code === 'INVENTORY_FULL'
          ? PRODUCTION_ERROR_CODES.INVENTORY_FULL
          : PRODUCTION_ERROR_CODES.TOOL_BROKEN;
        return { ok: false, code, reason: invRes.reason };
      }
      return { ok: true, actualDelta: invRes.actualDelta };
    }

    return {
      ok: false,
      code: PRODUCTION_ERROR_CODES.TOOL_BROKEN,
      reason: `Required tool is missing or broken for actor "${actorId}"`,
    };
  }

  /**
   * Commit a gathering, smelting, alchemy, cooking, farming, or crafting action.
   *
   * @param {object} request
   * @param {string} [request.commandId]
   * @param {string} request.actorId
   * @param {string} request.stationId
   * @param {string | null} [request.recipeId]
   * @param {number} [request.quantity=1]
   * @param {Array<object>} [request.consumed]
   * @param {Array<object>} [request.produced]
   * @param {Array<object>} [request.yields]
   * @param {object | string} [request.tool]
   * @param {number} [request.toolDurabilityCost]
   * @param {number} [request.elapsedGameSeconds]
   * @param {number} [request.expectedStationRevision]
   * @param {boolean} [request.craftSucceeded=true]
   * @param {boolean} [request.consumeOnFailure]
   * @param {boolean} [request.cancelled=false]
   * @param {{ aborted?: boolean }} [request.signal]
   * @param {string} [request.activeSceneId]
   * @param {string} [request.sessionId]
   * @param {object} [options]
   * @returns {Readonly<object>} ProductionResult
   */
  commit(request, options = {}) {
    if (this._disposed) {
      const stId = isPlainObject(request) ? request.stationId : 'disposed_station';
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.CANCELLED,
        stationId: stId,
        reason: 'ProductionService is disposed',
      });
    }
    if (!isPlainObject(request)) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.INVALID_STATION,
        stationId: 'invalid_station',
        reason: 'Production request must be an object',
      });
    }

    const commandId = isNonEmptyString(request.commandId) ? request.commandId.trim() : null;
    if (commandId && this._receipts.has(commandId)) {
      const cached = this._receipts.get(commandId);
      if (!matchesCachedReceipt(cached, request)) {
        return this._makeFailure({
          code: PRODUCTION_ERROR_CODES.CRAFT_FAILED,
          stationId: cached.stationId,
          recipeId: cached.recipeId ?? null,
          stationRevision: cached.stationRevision ?? 0,
          reason: `command_conflict: commandId "${commandId}" was already committed with a different request`,
        });
      }
      return deepFreeze({
        ...cached,
        idempotentReplay: true,
      });
    }

    const { actorId, stationId } = request;
    const recipeId = isNonEmptyString(request.recipeId) ? request.recipeId.trim() : null;

    if (!isNonEmptyString(stationId)) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.INVALID_STATION,
        stationId: 'missing_station',
        recipeId,
        reason: 'stationId is required',
      });
    }

    let station = this._stations.get(stationId.trim());
    if (!station) {
      if (!this._strictStations || request.autoRegisterStation === true) {
        this.registerStation(stationId.trim(), {
          domain: isNonEmptyString(request.domain) ? request.domain : 'crafting',
        });
        station = this._stations.get(stationId.trim());
      } else {
        return this._makeFailure({
          code: PRODUCTION_ERROR_CODES.INVALID_STATION,
          stationId,
          recipeId,
          stationRevision: 0,
          reason: `Unknown production station "${stationId}"`,
        });
      }
    }

    if (!isNonEmptyString(actorId)) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.INVALID_STATION,
        stationId: station.stationId,
        recipeId,
        stationRevision: station.revision,
        reason: 'actorId is required',
      });
    }

    // Cancellation / UI panel closed / scene transition mid-craft check
    if (
      request.cancelled === true ||
      (request.signal && request.signal.aborted === true) ||
      (isNonEmptyString(request.activeSceneId) &&
        station.sceneId !== null &&
        request.activeSceneId.trim() !== station.sceneId)
    ) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.CANCELLED,
        stationId: station.stationId,
        recipeId,
        stationRevision: station.revision,
        reason: 'Production cancelled due to UI close, abort signal, or scene transition',
      });
    }

    if (
      request.expectedStationRevision !== undefined &&
      request.expectedStationRevision !== station.revision
    ) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.INVALID_STATION,
        stationId: station.stationId,
        recipeId,
        stationRevision: station.revision,
        reason: `Station revision conflict: expected ${request.expectedStationRevision}, current ${station.revision}`,
      });
    }

    const batchQty = request.quantity !== undefined ? request.quantity : 1;
    if (!isPositiveInteger(batchQty)) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.INVALID_STATION,
        stationId: station.stationId,
        recipeId,
        stationRevision: station.revision,
        reason: 'Production batch quantity must be a positive integer',
      });
    }

    // Depleted node check (e.g., exhausted mineral vein or harvested crop)
    if (station.remainingCharges !== null && station.remainingCharges <= 0) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.DEPLETED_NODE,
        stationId: station.stationId,
        recipeId,
        stationRevision: station.revision,
        reason: `Node "${station.stationId}" is depleted (0 charges remaining)`,
      });
    }
    if (station.remainingCharges !== null && station.remainingCharges < batchQty) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.DEPLETED_NODE,
        stationId: station.stationId,
        recipeId,
        stationRevision: station.revision,
        reason: `Node "${station.stationId}" only has ${station.remainingCharges} charge(s) left`,
      });
    }

    let recipe = null;
    if (recipeId !== null) {
      if (station.allowedRecipes !== null && !station.allowedRecipes.includes(recipeId)) {
        return this._makeFailure({
          code: PRODUCTION_ERROR_CODES.INVALID_STATION,
          stationId: station.stationId,
          recipeId,
          stationRevision: station.revision,
          reason: `Recipe "${recipeId}" is not supported at station "${station.stationId}"`,
        });
      }
      recipe = this._recipes.get(recipeId) ?? null;
      if (!recipe && request.consumed === undefined && request.produced === undefined && request.yields === undefined) {
        return this._makeFailure({
          code: PRODUCTION_ERROR_CODES.INVALID_STATION,
          stationId: station.stationId,
          recipeId,
          stationRevision: station.revision,
          reason: `Unknown recipe "${recipeId}"`,
        });
      }
    }

    // Check station parameters required by recipe (e.g., metallurgy furnace temperature)
    if (recipe && recipe.requiredStationParams) {
      for (const [paramKey, requiredVal] of Object.entries(recipe.requiredStationParams)) {
        const actualVal =
          isPlainObject(request.stationParams) && paramKey in request.stationParams
            ? request.stationParams[paramKey]
            : station.metadata[paramKey];
        if (typeof requiredVal === 'number') {
          if (typeof actualVal !== 'number' || actualVal < requiredVal) {
            return this._makeFailure({
              code: PRODUCTION_ERROR_CODES.INVALID_STATION,
              stationId: station.stationId,
              recipeId,
              stationRevision: station.revision,
              reason: `Station "${station.stationId}" parameter "${paramKey}" (${String(actualVal)}) below required ${requiredVal}`,
            });
          }
        } else if (actualVal !== requiredVal) {
          return this._makeFailure({
            code: PRODUCTION_ERROR_CODES.INVALID_STATION,
            stationId: station.stationId,
            recipeId,
            stationRevision: station.revision,
            reason: `Station "${station.stationId}" parameter "${paramKey}" mismatch`,
          });
        }
      }
    }

    // Resolve consumed inputs
    let consumedList;
    if (request.consumed !== undefined) {
      const parsedIn = normalizeItemAmountList(request.consumed, 'consumed');
      if (!parsedIn.ok) {
        return this._makeFailure({
          code: PRODUCTION_ERROR_CODES.MISSING_MATERIALS,
          stationId: station.stationId,
          recipeId,
          stationRevision: station.revision,
          reason: parsedIn.reason,
        });
      }
      consumedList = parsedIn.items;
    } else if (recipe) {
      const parsedScaledIn = normalizeItemAmountList(scaleItemAmounts(recipe.inputs, batchQty), 'consumed');
      if (!parsedScaledIn.ok) {
        return this._makeFailure({
          code: PRODUCTION_ERROR_CODES.MISSING_MATERIALS,
          stationId: station.stationId,
          recipeId,
          stationRevision: station.revision,
          reason: parsedScaledIn.reason,
        });
      }
      consumedList = parsedScaledIn.items;
    } else {
      consumedList = [];
    }

    // Resolve produced outputs — NEVER invent fallback items when yields/produced is []!
    const rawProducedSource =
      request.produced !== undefined
        ? request.produced
        : request.yields !== undefined
          ? request.yields
          : recipe
            ? scaleItemAmounts(recipe.outputs, batchQty)
            : [];

    const parsedOut = normalizeItemAmountList(rawProducedSource, 'produced');
    if (!parsedOut.ok) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.CRAFT_FAILED,
        stationId: station.stationId,
        recipeId,
        stationRevision: station.revision,
        reason: parsedOut.reason,
      });
    }

    const craftSucceeded = request.craftSucceeded !== false;
    // When craft fails, produced MUST be strictly empty [].
    const producedList = craftSucceeded ? parsedOut.items : [];

    const toolDurabilityCost =
      request.toolDurabilityCost !== undefined
        ? request.toolDurabilityCost
        : recipe
          ? recipe.toolDurabilityCost * batchQty
          : station.defaultToolCost * batchQty;

    if (
      typeof toolDurabilityCost !== 'number' ||
      !Number.isFinite(toolDurabilityCost) ||
      toolDurabilityCost < 0
    ) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.TOOL_BROKEN,
        stationId: station.stationId,
        recipeId,
        stationRevision: station.revision,
        reason: 'toolDurabilityCost must be a finite number >= 0',
      });
    }

    const elapsedGameSeconds =
      typeof request.elapsedGameSeconds === 'number' &&
      Number.isFinite(request.elapsedGameSeconds) &&
      request.elapsedGameSeconds >= 0
        ? request.elapsedGameSeconds
        : recipe
          ? recipe.elapsedGameSeconds * batchQty
          : station.defaultElapsedSeconds * batchQty;

    // Two-phase atomic savepoints across InventoryService, EquipmentService, and Station
    const invSavepoint = this._inventory.createSavepoint();
    const eqSavepoint = this._equipment ? this._equipment.createSavepoint() : null;
    const prevStationRevision = station.revision;
    const prevStationCharges = station.remainingCharges;
    const prevNextEventSeq = this._nextEventSeq;

    const rollbackAll = () => {
      this._inventory.rollbackToSavepoint(invSavepoint);
      if (this._equipment && eqSavepoint) {
        this._equipment.rollbackToSavepoint(eqSavepoint);
      }
      station.revision = prevStationRevision;
      station.remainingCharges = prevStationCharges;
      this._nextEventSeq = prevNextEventSeq;
    };

    let domainEvent;
    let frozenResult;
    try {
      // Step 1: Tool check & durability deduction
      let toolDurabilityDelta = 0;
      if (toolDurabilityCost > 0 || request.tool !== undefined) {
        const costToApply = toolDurabilityCost > 0
          ? toolDurabilityCost
          : isPlainObject(request.tool) && isPositiveInteger(request.tool.durabilityCost)
            ? request.tool.durabilityCost
            : 1;
        const toolRes = this._applyToolDurabilityCost(actorId, request.tool, costToApply);
        if (!toolRes.ok) {
          rollbackAll();
          return this._makeFailure({
            code: toolRes.code,
            stationId: station.stationId,
            recipeId,
            stationRevision: station.revision,
            reason: toolRes.reason,
          });
        }
        toolDurabilityDelta = toolRes.actualDelta;
      }

      // Step 2: Deduct consumed materials
      if (consumedList.length > 0) {
        const remRes = this._inventory.removeItems(actorId, consumedList, { suppressBusPublish: true });
        if (!remRes.ok) {
          rollbackAll();
          return this._makeFailure({
            code: PRODUCTION_ERROR_CODES.MISSING_MATERIALS,
            stationId: station.stationId,
            recipeId,
            stationRevision: station.revision,
            reason: remRes.reason,
          });
        }
        const remCheck = verifyRemovedInstances(consumedList, remRes);
        if (!remCheck.ok) {
          rollbackAll();
          return this._makeFailure({
            code: PRODUCTION_ERROR_CODES.MISSING_MATERIALS,
            stationId: station.stationId,
            recipeId,
            stationRevision: station.revision,
            reason: remCheck.reason,
          });
        }
      }

      // Handle explicit recipe failure (craftSucceeded === false)
      if (!craftSucceeded) {
        const consumeOnFailure =
          request.consumeOnFailure !== undefined
            ? request.consumeOnFailure === true
            : Boolean(recipe && recipe.consumeOnFailure);

        if (!consumeOnFailure) {
          rollbackAll();
          return this._makeFailure({
            code: PRODUCTION_ERROR_CODES.CRAFT_FAILED,
            stationId: station.stationId,
            recipeId,
            stationRevision: station.revision,
            reason: request.reason ?? 'Crafting failed; materials preserved',
          });
        }

        // Materials consumed on failed batch, STRICTLY zero items produced!
        if (station.remainingCharges !== null) {
          station.remainingCharges = Math.max(0, station.remainingCharges - batchQty);
        }
        station.revision += 1;

        const failedCommitted = this._makeFailure({
          code: PRODUCTION_ERROR_CODES.CRAFT_FAILED,
          stationId: station.stationId,
          recipeId,
          stationRevision: station.revision,
          consumed: consumedList,
          toolDurabilityDelta,
          elapsedGameSeconds,
          reason: request.reason ?? 'Crafting batch failed; zero output produced',
        });
        if (commandId) {
          this._receipts.set(commandId, failedCommitted);
        }
        return failedCommitted;
      }

      // Step 3: Add exact produced outputs ONLY when producedList.length > 0.
      // STRICT REDLINE: When producedList.length === 0, add NOTHING — zero fallback items!
      let committedProduced = [];
      if (producedList.length > 0) {
        const addRes = this._inventory.addItems(actorId, producedList, { suppressBusPublish: true });
        if (!addRes.ok) {
          rollbackAll();
          return this._makeFailure({
            code: addRes.code === 'INVENTORY_FULL'
              ? PRODUCTION_ERROR_CODES.INVENTORY_FULL
              : PRODUCTION_ERROR_CODES.CRAFT_FAILED,
            stationId: station.stationId,
            recipeId,
            stationRevision: station.revision,
            reason: addRes.reason,
          });
        }
        const reconciled = reconcileProducedEntries(producedList, addRes);
        if (!reconciled.ok) {
          rollbackAll();
          return this._makeFailure({
            code: PRODUCTION_ERROR_CODES.CRAFT_FAILED,
            stationId: station.stationId,
            recipeId,
            stationRevision: station.revision,
            reason: reconciled.reason,
          });
        }
        committedProduced = reconciled.items;
      }

      // Step 4: Advance station charges & stationRevision
      if (station.remainingCharges !== null) {
        station.remainingCharges = Math.max(0, station.remainingCharges - batchQty);
      }
      station.revision += 1;

      const sequence = this._nextSequence();
      const sessionId = isNonEmptyString(request.sessionId) ? request.sessionId : this._sessionId;
      domainEvent = deepFreeze({
        eventId: `evt_prod_${station.stationId}_${station.revision}_${sequence}`,
        type: 'economy.production_committed',
        category: 'inventory',
        sessionId,
        sequence,
        revision: station.revision,
        timestampMs: Date.now(),
        causedByCommandId: commandId,
        actorId,
        payload: {
          actorId,
          stationId: station.stationId,
          domain: station.domain,
          recipeId,
          consumed: consumedList,
          produced: committedProduced,
          toolDurabilityDelta,
          stationRevision: station.revision,
          remainingCharges: station.remainingCharges,
          elapsedGameSeconds,
        },
      });

      const eventCheck = validateDomainEvent(domainEvent);
      if (!eventCheck.ok) {
        throw new Error(`ProductionService constructed invalid DomainEvent: ${eventCheck.errors[0].message}`);
      }

      const resultObj = {
        ok: true,
        stationId: station.stationId,
        recipeId,
        consumed: consumedList,
        produced: committedProduced,
        toolDurabilityDelta,
        stationRevision: station.revision,
        elapsedGameSeconds,
        events: [domainEvent],
      };
      if (isNonEmptyString(request.reason)) {
        resultObj.reason = sanitizeHygieneText(request.reason, 'Production committed');
      }
      if (commandId) {
        resultObj.commandId = commandId;
        resultObj.idempotentReplay = false;
      }

      frozenResult = deepFreeze(resultObj);
    } catch (err) {
      rollbackAll();
      throw err;
    }
    if (commandId) {
      this._receipts.set(commandId, frozenResult);
    }

    if (options.suppressBusPublish !== true && this._eventBus && !this._eventBus.disposed) {
      this._eventBus.publish(domainEvent);
    }

    return frozenResult;
  }

  serialize() {
    const stations = Array.from(this._stations.values())
      .sort((a, b) => a.stationId.localeCompare(b.stationId))
      .map((s) => deepClonePlain(s));

    const snapshot = {
      schemaVersion: 1,
      contractVersion: CONTRACT_VERSION,
      sessionId: this._sessionId,
      stations,
      receipts: Array.from(this._receipts.entries()).map(([commandId, res]) => ({
        commandId,
        result: deepClonePlain(res),
      })),
    };

    const hygiene = validateTextHygiene(snapshot, 'productionSnapshot');
    if (!hygiene.ok) {
      throw new Error(`ProductionService.serialize hygiene failure: ${hygiene.errors[0].message}`);
    }
    return snapshot;
  }

  restore(snapshot) {
    this._assertNotDisposed();
    if (!isPlainObject(snapshot)) {
      throw new TypeError('ProductionService.restore requires a snapshot object');
    }

    const nextStations = new Map();
    if (Array.isArray(snapshot.stations)) {
      for (let i = 0; i < snapshot.stations.length; i += 1) {
        const st = snapshot.stations[i];
        if (!isPlainObject(st) || !isNonEmptyString(st.stationId)) {
          throw new Error(`Invalid station entry at stations[${i}]`);
        }
        nextStations.set(st.stationId, {
          stationId: st.stationId,
          domain: PRODUCTION_DOMAINS.includes(st.domain) ? st.domain : 'crafting',
          revision: isNonNegativeInteger(st.revision) ? st.revision : 0,
          remainingCharges:
            st.remainingCharges === null || st.remainingCharges === undefined
              ? null
              : isNonNegativeInteger(st.remainingCharges)
                ? st.remainingCharges
                : null,
          sceneId: isNonEmptyString(st.sceneId) ? st.sceneId : null,
          allowedRecipes: Array.isArray(st.allowedRecipes) ? st.allowedRecipes.slice() : null,
          defaultToolCost: isNonNegativeInteger(st.defaultToolCost) ? st.defaultToolCost : 0,
          defaultElapsedSeconds:
            typeof st.defaultElapsedSeconds === 'number' && st.defaultElapsedSeconds >= 0
              ? st.defaultElapsedSeconds
              : 0,
          metadata: isPlainObject(st.metadata) ? deepClonePlain(st.metadata) : {},
        });
      }
    }

    const nextReceipts = new Map();
    if (Array.isArray(snapshot.receipts)) {
      for (const rec of snapshot.receipts) {
        if (isPlainObject(rec) && isNonEmptyString(rec.commandId) && isPlainObject(rec.result)) {
          nextReceipts.set(rec.commandId.trim(), deepFreeze(deepClonePlain(rec.result)));
        }
      }
    }

    if (isNonEmptyString(snapshot.sessionId)) {
      this._sessionId = snapshot.sessionId;
    }
    this._stations = nextStations;
    this._receipts = nextReceipts;
  }

  _assertNotDisposed() {
    if (this._disposed) {
      throw new Error('ProductionService has been disposed');
    }
  }

  dispose() {
    this._disposed = true;
    this._eventBus = null;
  }
}

export function createProductionService(options = {}) {
  return new ProductionService(options);
}
