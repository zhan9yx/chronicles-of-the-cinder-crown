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

function isStrictPlainObject(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isSyncFunction(fn) {
  if (typeof fn !== 'function') return false;
  const tag = Object.prototype.toString.call(fn);
  return (
    tag !== '[object AsyncFunction]' &&
    tag !== '[object GeneratorFunction]' &&
    tag !== '[object AsyncGeneratorFunction]'
  );
}

function isExactLookupString(value) {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= 512 &&
    value.trim() === value &&
    !DANGEROUS_KEYS.has(value)
  );
}

function isThenable(value) {
  if (value === null || (typeof value !== 'object' && typeof value !== 'function')) {
    return false;
  }
  let cursor = value;
  while (cursor !== null) {
    const desc = Object.getOwnPropertyDescriptor(cursor, 'then');
    if (desc) {
      if (!Object.prototype.hasOwnProperty.call(desc, 'value')) return true;
      return typeof desc.value === 'function';
    }
    cursor = Object.getPrototypeOf(cursor);
  }
  return false;
}

function sumProducedQuantity(list) {
  if (!Array.isArray(list)) return 0;
  let total = 0;
  for (let i = 0; i < list.length; i += 1) {
    const item = list[i];
    if (item && isPositiveInteger(item.quantity)) {
      total += item.quantity;
    }
  }
  return total;
}

function buildAuthoritativeReceiptRecord({
  commandId = null,
  eventId = null,
  sessionId = 'default',
  actorId = null,
  stationId,
  domain = null,
  recipeId = null,
  stationRevision = 0,
  ok = false,
  code = null,
  consumedOnFailure = false,
  consumed = [],
  produced = [],
  toolDurabilityDelta = 0,
  elapsedGameSeconds = 0,
  sequence = null,
  staged = false,
}) {
  const cleanProduced = Array.isArray(produced) ? produced.map((item) => deepClonePlain(item)) : [];
  const cleanConsumed = Array.isArray(consumed) ? consumed.map((item) => deepClonePlain(item)) : [];
  return deepFreeze({
    version: 1,
    commandId: isNonEmptyString(commandId) ? commandId.trim() : null,
    sourceId: isNonEmptyString(eventId)
      ? eventId.trim()
      : isNonEmptyString(commandId)
        ? commandId.trim()
        : null,
    eventId: isNonEmptyString(eventId) ? eventId.trim() : null,
    sessionId: isNonEmptyString(sessionId) ? sessionId : 'default',
    actorId: isNonEmptyString(actorId) ? actorId : null,
    stationId: isNonEmptyString(stationId) ? stationId.trim() : 'unknown_station',
    domain: isNonEmptyString(domain) ? domain.trim() : null,
    recipeId: isNonEmptyString(recipeId) ? recipeId.trim() : null,
    stationRevision: isNonNegativeInteger(stationRevision) ? stationRevision : 0,
    ok: ok === true,
    code: isNonEmptyString(code) ? code.trim() : null,
    consumedOnFailure: consumedOnFailure === true,
    consumed: cleanConsumed,
    produced: cleanProduced,
    totalProducedQuantity: sumProducedQuantity(cleanProduced),
    toolDurabilityDelta: typeof toolDurabilityDelta === 'number' && Number.isFinite(toolDurabilityDelta)
      ? toolDurabilityDelta
      : 0,
    elapsedGameSeconds: typeof elapsedGameSeconds === 'number' && Number.isFinite(elapsedGameSeconds)
      ? elapsedGameSeconds
      : 0,
    sequence: isNonNegativeInteger(sequence) ? sequence : null,
    committed: staged !== true,
    staged: staged === true,
  });
}

function rebuildReceiptMetaFromResult(commandId, result, stations) {
  const firstEvent = Array.isArray(result.events) && isPlainObject(result.events[0]) ? result.events[0] : null;
  const payload = firstEvent && isPlainObject(firstEvent.payload) ? firstEvent.payload : null;
  const stationId = isNonEmptyString(result.stationId) ? result.stationId.trim() : 'unknown_station';
  const station = stations.get(stationId) ?? null;
  const ok = result.ok === true;
  return buildAuthoritativeReceiptRecord({
    commandId,
    eventId: firstEvent && isNonEmptyString(firstEvent.eventId) ? firstEvent.eventId.trim() : null,
    sessionId: firstEvent && isNonEmptyString(firstEvent.sessionId) ? firstEvent.sessionId : 'default',
    actorId: firstEvent && isNonEmptyString(firstEvent.actorId) ? firstEvent.actorId : null,
    stationId,
    domain:
      payload && isNonEmptyString(payload.domain)
        ? payload.domain.trim()
        : station
          ? station.domain
          : null,
    recipeId: isNonEmptyString(result.recipeId) ? result.recipeId.trim() : null,
    stationRevision: isNonNegativeInteger(result.stationRevision) ? result.stationRevision : 0,
    ok,
    code: isNonEmptyString(result.code) ? result.code.trim() : null,
    consumedOnFailure: !ok,
    consumed: Array.isArray(result.consumed) ? result.consumed : [],
    produced: ok && Array.isArray(result.produced) ? result.produced : [],
    toolDurabilityDelta: result.toolDurabilityDelta,
    elapsedGameSeconds: result.elapsedGameSeconds,
    sequence: firstEvent && isNonNegativeInteger(firstEvent.sequence) ? firstEvent.sequence : null,
    staged: false,
  });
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

function matchesCachedReceipt(cached, request, meta = null) {
  if (
    request.stationId !== undefined &&
    (!isNonEmptyString(request.stationId) || request.stationId.trim() !== cached.stationId)
  ) {
    return false;
  }
  const cachedActorId =
    meta && isNonEmptyString(meta.actorId)
      ? meta.actorId
      : Array.isArray(cached.events) && cached.events[0]
        ? cached.events[0].actorId
        : null;
  if (cachedActorId && request.actorId !== undefined && request.actorId !== cachedActorId) {
    return false;
  }
  if (
    meta &&
    isNonEmptyString(meta.domain) &&
    request.domain !== undefined &&
    (!isNonEmptyString(request.domain) || request.domain.trim() !== meta.domain)
  ) {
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
    /** @type {Map<string, Readonly<object>>} */
    this._receiptMeta = new Map();
    /** @type {Map<string, Readonly<object>>} */
    this._receiptMetaByEventId = new Map();
    this._deferredPublishStack = [];
    /** @type {Array<object>} */
    this._activeSavepoints = [];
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

  /**
   * Read-only authoritative receipt lookup for downstream consumers (e.g. ProfessionProgress).
   * Returns `null` while staged inside an uncommitted deferred savepoint unless
   * `lookup.includeStaged === true`. Never returns mutable state.
   */
  getAuthoritativeReceipt(lookup) {
    let record = null;
    let includeStaged = false;

    if (typeof lookup === 'string') {
      if (!isExactLookupString(lookup)) return null;
      record = this._receiptMeta.get(lookup) ?? this._receiptMetaByEventId.get(lookup) ?? null;
    } else if (isStrictPlainObject(lookup)) {
      const allowed = new Set(['commandId', 'sourceId', 'eventId', 'includeStaged']);
      const keys = Reflect.ownKeys(lookup);
      for (let i = 0; i < keys.length; i += 1) {
        const key = keys[i];
        if (typeof key !== 'string' || DANGEROUS_KEYS.has(key) || !allowed.has(key)) {
          return null;
        }
        const desc = Object.getOwnPropertyDescriptor(lookup, key);
        if (!desc || !desc.enumerable || !Object.prototype.hasOwnProperty.call(desc, 'value')) {
          return null;
        }
      }
      if (lookup.includeStaged !== undefined) {
        if (typeof lookup.includeStaged !== 'boolean') return null;
        includeStaged = lookup.includeStaged;
      }
      const hasCmd = lookup.commandId !== undefined && lookup.commandId !== null;
      const hasSrc = lookup.sourceId !== undefined && lookup.sourceId !== null;
      const hasEvt = lookup.eventId !== undefined && lookup.eventId !== null;
      if (!hasCmd && !hasSrc && !hasEvt) return null;
      if (hasCmd && !isExactLookupString(lookup.commandId)) return null;
      if (hasSrc && !isExactLookupString(lookup.sourceId)) return null;
      if (hasEvt && !isExactLookupString(lookup.eventId)) return null;

      if (hasCmd) {
        const byCmd = this._receiptMeta.get(lookup.commandId) ?? null;
        if (!byCmd) return null;
        if (
          hasSrc &&
          byCmd.eventId !== lookup.sourceId &&
          byCmd.commandId !== lookup.sourceId &&
          byCmd.sourceId !== lookup.sourceId
        ) {
          return null;
        }
        if (hasEvt && byCmd.eventId !== lookup.eventId) {
          return null;
        }
        record = byCmd;
      } else if (hasEvt) {
        const byEvt = this._receiptMetaByEventId.get(lookup.eventId) ?? null;
        if (!byEvt) return null;
        if (
          hasSrc &&
          byEvt.eventId !== lookup.sourceId &&
          byEvt.commandId !== lookup.sourceId &&
          byEvt.sourceId !== lookup.sourceId
        ) {
          return null;
        }
        record = byEvt;
      } else if (hasSrc) {
        record =
          this._receiptMetaByEventId.get(lookup.sourceId) ??
          this._receiptMeta.get(lookup.sourceId) ??
          null;
      }
    } else {
      return null;
    }

    if (!record) return null;
    if (record.staged === true && !includeStaged) return null;
    return record;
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
    const opts = options === undefined || options === null ? {} : options;
    if (!isPlainObject(opts)) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.CANCELLED,
        stationId: request.stationId,
        reason: 'Production options must be a plain object',
      });
    }
    const onCommittedProp = readOwnDataProperty(opts, 'onCommitted');
    const onErrorProp = readOwnDataProperty(opts, 'onError');
    if (
      onCommittedProp.invalid ||
      onErrorProp.invalid ||
      (onCommittedProp.value !== undefined && !isSyncFunction(onCommittedProp.value)) ||
      (onErrorProp.value !== undefined && !isSyncFunction(onErrorProp.value))
    ) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.CANCELLED,
        stationId: request.stationId,
        reason: 'Production callbacks must be synchronous functions',
      });
    }
    const onCommitted = onCommittedProp.value ?? null;
    const onError = onErrorProp.value ?? null;

    const commandId = isNonEmptyString(request.commandId) ? request.commandId.trim() : null;
    if (commandId && this._receipts.has(commandId)) {
      const cached = this._receipts.get(commandId);
      const cachedMeta = this._receiptMeta.get(commandId) ?? null;
      if (!matchesCachedReceipt(cached, request, cachedMeta)) {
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
          const isDeferredFail = this._deferredPublishStack.length > 0;
          const failSessionId = isNonEmptyString(request.sessionId) ? request.sessionId : this._sessionId;
          const failedMeta = buildAuthoritativeReceiptRecord({
            commandId,
            eventId: null,
            sessionId: failSessionId,
            actorId,
            stationId: station.stationId,
            domain: station.domain,
            recipeId,
            stationRevision: station.revision,
            ok: false,
            code: PRODUCTION_ERROR_CODES.CRAFT_FAILED,
            consumedOnFailure: true,
            consumed: consumedList,
            produced: [],
            toolDurabilityDelta,
            elapsedGameSeconds,
            sequence: null,
            staged: isDeferredFail,
          });
          this._receipts.set(commandId, failedCommitted);
          this._receiptMeta.set(commandId, failedMeta);
          if (isDeferredFail) {
            this._deferredPublishStack[this._deferredPublishStack.length - 1].stagedReceipts.push({
              commandKey: commandId,
              eventId: null,
            });
          }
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
    const isDeferred = this._deferredPublishStack.length > 0;
    const authMeta = buildAuthoritativeReceiptRecord({
      commandId,
      eventId: domainEvent.eventId,
      sessionId: domainEvent.sessionId,
      actorId,
      stationId: station.stationId,
      domain: station.domain,
      recipeId,
      stationRevision: station.revision,
      ok: true,
      code: null,
      consumedOnFailure: false,
      consumed: consumedList,
      produced: frozenResult.produced,
      toolDurabilityDelta: frozenResult.toolDurabilityDelta,
      elapsedGameSeconds,
      sequence: domainEvent.sequence,
      staged: isDeferred,
    });
    if (commandId) {
      this._receipts.set(commandId, frozenResult);
      this._receiptMeta.set(commandId, authMeta);
    }
    this._receiptMetaByEventId.set(domainEvent.eventId, authMeta);
    if (isDeferred) {
      this._deferredPublishStack[this._deferredPublishStack.length - 1].stagedReceipts.push({
        commandKey: commandId,
        eventId: domainEvent.eventId,
      });
    }

    if (opts.suppressBusPublish !== true) {
      this._enqueueOrPublish(() => {
        if (!this._disposed && this._eventBus && !this._eventBus.disposed) {
          this._eventBus.publish(domainEvent);
        }
      });
    }

    if (onCommitted) {
      let callbackFired = false;
      const targetCmdId = commandId;
      const targetEventId = domainEvent.eventId;
      const reportCallbackError = (err) => {
        if (onError) {
          try {
            onError(err);
          } catch {
            // Isolate callback error handler failures after commit
          }
          return;
        }
        if (isDeferred) {
          throw err;
        }
      };
      this._enqueueOrPublish(() => {
        if (callbackFired || this._disposed) return;
        callbackFired = true;
        const finalized =
          (targetCmdId ? this._receiptMeta.get(targetCmdId) : null) ??
          this._receiptMetaByEventId.get(targetEventId) ??
          null;
        if (!finalized || finalized.staged === true || finalized.ok !== true) return;
        try {
          const out = onCommitted(finalized);
          if (isThenable(out)) {
            reportCallbackError(new Error('ProductionService onCommitted returned a Promise/thenable'));
          }
        } catch (err) {
          reportCallbackError(err);
        }
      });
    }

    return frozenResult;
  }

  _enqueueOrPublish(run) {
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

  _promoteStagedReceipts(stagedReceipts) {
    for (let i = 0; i < stagedReceipts.length; i += 1) {
      const ref = stagedReceipts[i];
      const existing =
        (ref.commandKey ? this._receiptMeta.get(ref.commandKey) : null) ??
        (ref.eventId ? this._receiptMetaByEventId.get(ref.eventId) : null) ??
        null;
      if (!existing || existing.staged !== true) continue;
      const promoted = deepFreeze({
        ...existing,
        committed: true,
        staged: false,
      });
      if (ref.commandKey) {
        this._receiptMeta.set(ref.commandKey, promoted);
      }
      if (ref.eventId) {
        this._receiptMetaByEventId.set(ref.eventId, promoted);
      }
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
      for (let i = 0; i < frame.stagedReceipts.length; i += 1) {
        target.stagedReceipts.push(frame.stagedReceipts[i]);
      }
      return;
    }
    this._promoteStagedReceipts(frame.stagedReceipts);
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
   * Captures a lossless in-memory savepoint for two-phase rollback and optional
   * deferred publication (compatible with RegionActions and outer coordinators).
   *
   * @param {{ deferPublish?: boolean, includeDependencies?: boolean, sink?: Array<object>, nextOrder?: () => number, onError?: (err: unknown) => void }} [options]
   */
  createSavepoint(options = {}) {
    const opts = isPlainObject(options) ? options : {};
    const includeDependencies = opts.includeDependencies !== false;
    const deferPublish = opts.deferPublish === true;
    const outer = this._deferredPublishStack.length > 0 ? this._deferredPublishStack[0] : null;
    const onError = outer && outer.onError
      ? outer.onError
      : (typeof opts.onError === 'function' ? opts.onError : null);

    let ownedSink = null;
    let sink = outer ? outer.sink : (Array.isArray(opts.sink) ? opts.sink : null);
    let nextOrder = outer && outer.nextOrder
      ? outer.nextOrder
      : (typeof opts.nextOrder === 'function' ? opts.nextOrder : null);
    if (deferPublish && includeDependencies && !outer && !sink) {
      ownedSink = [];
      sink = ownedSink;
      if (!nextOrder) {
        let seq = 0;
        nextOrder = () => {
          seq += 1;
          return seq;
        };
      }
    }

    let deferFrame = null;
    if (deferPublish) {
      deferFrame = {
        entries: [],
        stagedReceipts: [],
        sink,
        nextOrder,
        onError,
        released: false,
      };
      this._deferredPublishStack.push(deferFrame);
    }

    const childOpts = deferPublish
      ? {
          deferPublish: true,
          ...(sink ? { sink } : {}),
          ...(nextOrder ? { nextOrder } : {}),
          ...(onError ? { onError } : {}),
        }
      : {};

    const stations = new Map();
    for (const [k, v] of this._stations.entries()) {
      stations.set(k, deepClonePlain(v));
    }
    const recipes = new Map();
    for (const [k, v] of this._recipes.entries()) {
      recipes.set(k, deepClonePlain(v));
    }

    const inventorySp =
      includeDependencies && this._inventory && typeof this._inventory.createSavepoint === 'function'
        ? this._inventory.createSavepoint(childOpts)
        : null;
    const equipmentSp =
      includeDependencies && this._equipment && typeof this._equipment.createSavepoint === 'function'
        ? this._equipment.createSavepoint(childOpts)
        : null;

    const savepoint = {
      owner: this,
      nextEventSeq: this._nextEventSeq,
      stations,
      recipes,
      receipts: new Map(this._receipts),
      receiptMeta: new Map(this._receiptMeta),
      receiptMetaByEventId: new Map(this._receiptMetaByEventId),
      inventory: inventorySp,
      equipment: equipmentSp,
      released: false,
      committed: false,
      ...(deferFrame ? { deferFrame } : {}),
      ...(ownedSink ? { ownedSink, onError, ownedSinkFlushed: false } : {}),
    };
    this._activeSavepoints.push(savepoint);
    return savepoint;
  }

  rollbackToSavepoint(savepoint) {
    if (!savepoint || typeof savepoint !== 'object' || savepoint.owner !== this || savepoint.committed) {
      return;
    }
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
    if (savepoint.deferFrame) {
      this._discardDeferredFrame(savepoint.deferFrame);
    }
    if (savepoint.ownedSink) {
      savepoint.ownedSink.length = 0;
      savepoint.ownedSinkFlushed = true;
    }
    if (savepoint.equipment && this._equipment && typeof this._equipment.rollbackToSavepoint === 'function') {
      this._equipment.rollbackToSavepoint(savepoint.equipment);
    }
    if (savepoint.inventory && this._inventory && typeof this._inventory.rollbackToSavepoint === 'function') {
      this._inventory.rollbackToSavepoint(savepoint.inventory);
    }
    this._nextEventSeq = savepoint.nextEventSeq;
    this._stations = new Map();
    for (const [k, v] of savepoint.stations.entries()) {
      this._stations.set(k, deepClonePlain(v));
    }
    this._recipes = new Map();
    for (const [k, v] of savepoint.recipes.entries()) {
      this._recipes.set(k, deepClonePlain(v));
    }
    this._receipts = new Map(savepoint.receipts);
    this._receiptMeta = new Map(savepoint.receiptMeta);
    this._receiptMetaByEventId = new Map(savepoint.receiptMetaByEventId);
  }

  commitSavepoint(savepoint) {
    if (!savepoint || typeof savepoint !== 'object' || savepoint.owner !== this || savepoint.released) {
      return;
    }
    savepoint.released = true;
    savepoint.committed = true;
    const idx = this._activeSavepoints.indexOf(savepoint);
    if (idx >= 0) {
      this._activeSavepoints.splice(idx, 1);
    }
    if (savepoint.inventory && this._inventory && typeof this._inventory.commitSavepoint === 'function') {
      this._inventory.commitSavepoint(savepoint.inventory);
    }
    if (savepoint.equipment && this._equipment && typeof this._equipment.commitSavepoint === 'function') {
      this._equipment.commitSavepoint(savepoint.equipment);
    }
    if (savepoint.deferFrame) {
      this._commitDeferredFrame(savepoint.deferFrame);
    }
    if (savepoint.ownedSink && !savepoint.ownedSinkFlushed) {
      savepoint.ownedSinkFlushed = true;
      const queued = savepoint.ownedSink.slice().sort((a, b) => a.order - b.order);
      savepoint.ownedSink.length = 0;
      for (let i = 0; i < queued.length; i += 1) {
        try {
          queued[i].run();
        } catch (err) {
          if (typeof savepoint.onError === 'function') {
            try {
              savepoint.onError(err);
            } catch {
              // Isolate listener error handler failures after commit
            }
          }
        }
      }
    }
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
    const nextReceiptMeta = new Map();
    const nextReceiptMetaByEventId = new Map();
    if (Array.isArray(snapshot.receipts)) {
      for (const rec of snapshot.receipts) {
        if (isPlainObject(rec) && isNonEmptyString(rec.commandId) && isPlainObject(rec.result)) {
          const cmdKey = rec.commandId.trim();
          const frozen = deepFreeze(deepClonePlain(rec.result));
          nextReceipts.set(cmdKey, frozen);
          const meta = rebuildReceiptMetaFromResult(cmdKey, frozen, nextStations);
          nextReceiptMeta.set(cmdKey, meta);
          if (meta.eventId) {
            nextReceiptMetaByEventId.set(meta.eventId, meta);
          }
        }
      }
    }

    for (let i = 0; i < this._deferredPublishStack.length; i += 1) {
      this._deferredPublishStack[i].released = true;
    }
    this._deferredPublishStack = [];
    for (let i = 0; i < this._activeSavepoints.length; i += 1) {
      this._activeSavepoints[i].released = true;
    }
    this._activeSavepoints = [];

    if (isNonEmptyString(snapshot.sessionId)) {
      this._sessionId = snapshot.sessionId;
    }
    this._stations = nextStations;
    this._receipts = nextReceipts;
    this._receiptMeta = nextReceiptMeta;
    this._receiptMetaByEventId = nextReceiptMetaByEventId;
  }

  _assertNotDisposed() {
    if (this._disposed) {
      throw new Error('ProductionService has been disposed');
    }
  }

  dispose() {
    for (let i = 0; i < this._deferredPublishStack.length; i += 1) {
      this._deferredPublishStack[i].released = true;
    }
    this._deferredPublishStack = [];
    for (let i = 0; i < this._activeSavepoints.length; i += 1) {
      this._activeSavepoints[i].released = true;
    }
    this._activeSavepoints = [];
    this._disposed = true;
    this._eventBus = null;
  }
}

export function createProductionService(options = {}) {
  return new ProductionService(options);
}
