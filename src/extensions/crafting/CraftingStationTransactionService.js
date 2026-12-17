/**
 * @file src/extensions/crafting/CraftingStationTransactionService.js
 * Single-writer atomic transaction coordinator for mining extraction, blast-furnace
 * metallurgy smelting (instant & timed), blacksmith anvil forging, and alchemy
 * distillation / 36-garment-dye brewing.
 *
 * Enforces V19 Blueprint Redlines (Section 3.5.3.C & WP-05-04):
 * - STRICTLY ZERO fallback mineral/item fabrication when yields/produced is empty [].
 * - Two-phase savepoint atomicity across EconomyLedger (craft_fee in integer cp),
 *   InventoryService (inputs, outputs, tool durability), EquipmentService, and
 *   station-local state (vein depletion stage, furnace crucible/smelt timer, bench tray).
 * - Full-bag protection: INVENTORY_FULL rolls back 100% of deducted rare ores, fees,
 *   tool durability, and station charges; in-place stack consumption freeing a slot
 *   for output succeeds atomically.
 * - 100% commandId idempotency preventing UI modal + 3D callback double-settlement.
 * - WorldClock game-second advancement & deterministic serialize() / hydrate() round-trip.
 */

import {
  CONTRACT_VERSION,
  validateDomainEvent,
  validateTextHygiene,
} from '../../contracts/validators.js';
import {
  PRODUCTION_ERROR_CODES,
  ProductionService,
  gpToCp,
  cpToGp,
} from '../../domain/economy/index.js';
import { InventoryService } from '../../domain/inventory/index.js';
import { SECONDS_PER_DAY } from '../../time/index.js';
import {
  MAX_MINING_STRIKE_DISTANCE_M,
  MAX_FACILITY_INTERACTION_DISTANCE_M,
  VEIN_DEPLETION_STAGES,
  PICKAXE_TIERS,
  MINERAL_VEINS_BY_ID,
  METALLURGY_FACILITY_TYPES,
  FURNACE_THERMAL_ZONES,
  METALLURGY_CASTINGS_BY_ID,
  ALCHEMY_FACILITY_TYPES,
  ALCHEMY_BASE_SOLVENTS,
  ALCHEMY_RECIPES_BY_ID,
  CRAFTABLE_GARMENT_DYES_36,
} from '../../systems/MiningMetallurgyAndAlchemy3D.js';

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isNonNegativeInteger(value) {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

function readOwnCraftProp(obj, key) {
  if (!isPlainObject(obj)) return { present: false, invalid: false, value: undefined };
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return { present: false, invalid: false, value: undefined };
  if (!Object.prototype.hasOwnProperty.call(desc, 'value')) {
    return { present: true, invalid: true, value: undefined };
  }
  return { present: true, invalid: false, value: desc.value };
}

function aggregateItemAmounts(list) {
  if (!Array.isArray(list)) return null;
  const totals = new Map();
  const instances = new Map();
  for (let i = 0; i < list.length; i += 1) {
    const raw = list[i];
    if (!isPlainObject(raw)) return null;
    const itemIdProp = readOwnCraftProp(raw, 'itemId');
    const idProp = readOwnCraftProp(raw, 'id');
    const qtyProp = readOwnCraftProp(raw, 'quantity');
    const qualityProp = readOwnCraftProp(raw, 'quality');
    const metaProp = readOwnCraftProp(raw, 'metadata');
    const instProp = readOwnCraftProp(raw, 'instanceId');
    if (
      itemIdProp.invalid ||
      idProp.invalid ||
      qtyProp.invalid ||
      qualityProp.invalid ||
      metaProp.invalid ||
      instProp.invalid
    ) {
      return null;
    }
    const itemId = isNonEmptyString(itemIdProp.value)
      ? itemIdProp.value.trim()
      : isNonEmptyString(idProp.value)
        ? idProp.value.trim()
        : null;
    const qty = qtyProp.value;
    if (!itemId || !Number.isInteger(qty) || qty <= 0) return null;
    let quality = '';
    if (isNonEmptyString(qualityProp.value)) {
      quality = qualityProp.value.trim();
    } else if (isPlainObject(metaProp.value)) {
      const mq = readOwnCraftProp(metaProp.value, 'quality');
      if (mq.invalid) return null;
      if (isNonEmptyString(mq.value)) quality = mq.value.trim();
    }
    const key = JSON.stringify([itemId, quality]);
    totals.set(key, (totals.get(key) || 0) + qty);
    if (instProp.present && instProp.value !== undefined) {
      if (!isNonEmptyString(instProp.value) || qty !== 1 || instances.has(instProp.value)) {
        return null;
      }
      instances.set(instProp.value, { itemId, quality });
    }
  }
  return { totals, instances };
}

function sameItemAmountAggregates(a, b) {
  if (!a || !b) return false;
  if (a.totals.size !== b.totals.size || a.instances.size !== b.instances.size) return false;
  for (const [key, qty] of a.totals.entries()) {
    if (b.totals.get(key) !== qty) return false;
  }
  for (const [instId, info] of a.instances.entries()) {
    const other = b.instances.get(instId);
    if (!other || other.itemId !== info.itemId || other.quality !== info.quality) return false;
  }
  return true;
}

function captureInventoryCountsForAggregate(inventory, actorId, aggregate) {
  if (!inventory || typeof inventory.getItemCount !== 'function' || !aggregate || aggregate.totals.size === 0) {
    return null;
  }
  const counts = new Map();
  for (const key of aggregate.totals.keys()) {
    const [itemId, quality] = JSON.parse(key);
    const matcher = quality ? { itemId, quality } : itemId;
    counts.set(key, inventory.getItemCount(actorId, matcher));
  }
  return counts;
}

function inventoryMatchesConsumedAggregate(inventory, actorId, prevCounts, aggregate) {
  if (!aggregate || aggregate.totals.size === 0) return true;
  if (!inventory || typeof inventory.getItemCount !== 'function' || !prevCounts) return false;
  for (const [key, expectedQty] of aggregate.totals.entries()) {
    const [itemId, quality] = JSON.parse(key);
    const matcher = quality ? { itemId, quality } : itemId;
    const after = inventory.getItemCount(actorId, matcher);
    const before = prevCounts.get(key) ?? 0;
    if (before - after !== expectedQty) return false;
  }
  for (const instId of aggregate.instances.keys()) {
    if (typeof inventory.getEntryByInstanceId === 'function' && inventory.getEntryByInstanceId(actorId, instId) !== null) {
      return false;
    }
  }
  return true;
}

function sanitizeText(raw, fallback = 'Crafting transaction rejected') {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw.replace(/\s\u00b7|\u00b7\s/g, ' - ').trim();
  return cleaned.length > 0 ? cleaned : fallback;
}

function deepClonePlain(value) {
  if (value === null || typeof value !== 'object') {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => deepClonePlain(item));
  }
  const out = {};
  for (const key of Object.keys(value)) {
    out[key] = deepClonePlain(value[key]);
  }
  return out;
}

function deepFreeze(value, seen = new WeakSet()) {
  if (value === null || typeof value !== 'object') {
    return value;
  }
  if (seen.has(value)) {
    return value;
  }
  seen.add(value);
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      deepFreeze(value[i], seen);
    }
    return Object.freeze(value);
  }
  for (const key of Object.keys(value)) {
    deepFreeze(value[key], seen);
  }
  return Object.freeze(value);
}

function dist3D(a, b) {
  if (!a || !b) return 0;
  const dx = (Number(a.x) || 0) - (Number(b.x) || 0);
  const dy = (Number(a.y) || 0) - (Number(b.y) || 0);
  const dz = (Number(a.z) || 0) - (Number(b.z) || 0);
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

function resolveDyeOrAlchemyRecipe(recipeIdOrAlias) {
  if (!isNonEmptyString(recipeIdOrAlias)) return null;
  const trimmed = recipeIdOrAlias.trim();
  if (ALCHEMY_RECIPES_BY_ID[trimmed]) {
    return ALCHEMY_RECIPES_BY_ID[trimmed];
  }
  const lower = trimmed.toLowerCase();
  for (const dye of CRAFTABLE_GARMENT_DYES_36) {
    if (
      dye.id.toLowerCase() === lower ||
      dye.nameZh === trimmed ||
      (dye.colorHex && dye.colorHex.toLowerCase() === lower) ||
      (Array.isArray(dye.wardrobeAliases) &&
        dye.wardrobeAliases.some((alias) => String(alias).toLowerCase() === lower))
    ) {
      return dye;
    }
  }
  return null;
}

/**
 * Canonical Blacksmith Anvil Forging Catalog (16 Metallurgy Ingots/Blanks -> Weapons, Tools & Hardware).
 */
export const ANVIL_FORGING_RECIPES_CATALOG = Object.freeze([
  Object.freeze({
    id: 'anvil_cold_iron_longsword',
    nameZh: '寒铁制式长剑',
    inputs: Object.freeze([
      Object.freeze({ itemId: 'ingot_folded_fine_steel', quantity: 2 }),
      Object.freeze({ itemId: 'ingot_naval_brass', quantity: 1 }),
    ]),
    outputs: Object.freeze([
      Object.freeze({ itemId: 'wpn_cold_iron_longsword', quantity: 1 }),
    ]),
    craftFeeCp: 500,
    toolItemId: 'blacksmith_hammer',
    toolDurabilityCost: 2,
    elapsedGameSeconds: 180,
  }),
  Object.freeze({
    id: 'anvil_steel_pickaxe',
    nameZh: '百炼钢十字矿镐',
    inputs: Object.freeze([
      Object.freeze({ itemId: 'ingot_folded_fine_steel', quantity: 2 }),
      Object.freeze({ itemId: 'ingot_cast_pig_iron', quantity: 1 }),
    ]),
    outputs: Object.freeze([
      Object.freeze({ itemId: 'steel_pickaxe', quantity: 1 }),
    ]),
    craftFeeCp: 350,
    toolItemId: 'blacksmith_hammer',
    toolDurabilityCost: 2,
    elapsedGameSeconds: 150,
  }),
  Object.freeze({
    id: 'anvil_mithril_rapier',
    nameZh: '深井秘银细剑',
    inputs: Object.freeze([
      Object.freeze({ itemId: 'ingot_deepwell_mithril_alloy', quantity: 2 }),
      Object.freeze({ itemId: 'gem_amethyst_crystal', quantity: 1 }),
    ]),
    outputs: Object.freeze([
      Object.freeze({ itemId: 'wpn_deepwell_mithril_rapier', quantity: 1 }),
    ]),
    craftFeeCp: 2500,
    toolItemId: 'blacksmith_hammer',
    toolDurabilityCost: 3,
    elapsedGameSeconds: 300,
  }),
  Object.freeze({
    id: 'anvil_orichalcum_warhammer',
    nameZh: '神代山铜破甲战锤',
    inputs: Object.freeze([
      Object.freeze({ itemId: 'ingot_mantle_orichalcum', quantity: 2 }),
      Object.freeze({ itemId: 'ingot_damascus_pattern_steel', quantity: 1 }),
    ]),
    outputs: Object.freeze([
      Object.freeze({ itemId: 'wpn_orichalcum_warhammer', quantity: 1 }),
    ]),
    craftFeeCp: 4000,
    toolItemId: 'blacksmith_hammer',
    toolDurabilityCost: 4,
    elapsedGameSeconds: 360,
  }),
  Object.freeze({
    id: 'anvil_damascus_greatsword',
    nameZh: '大马士革花纹钢大剑',
    inputs: Object.freeze([
      Object.freeze({ itemId: 'blank_fine_steel_sword', quantity: 1 }),
      Object.freeze({ itemId: 'ingot_damascus_pattern_steel', quantity: 1 }),
    ]),
    outputs: Object.freeze([
      Object.freeze({ itemId: 'wpn_damascus_greatsword', quantity: 1 }),
    ]),
    craftFeeCp: 1800,
    toolItemId: 'blacksmith_hammer',
    toolDurabilityCost: 3,
    elapsedGameSeconds: 240,
  }),
  Object.freeze({
    id: 'anvil_horseshoe_kit',
    nameZh: '整套防滑钉蹄铁具',
    inputs: Object.freeze([
      Object.freeze({ itemId: 'hardware_forged_horseshoes', quantity: 1 }),
      Object.freeze({ itemId: 'hardware_bronze_ship_rivets', quantity: 1 }),
    ]),
    outputs: Object.freeze([
      Object.freeze({ itemId: 'kit_farrier_shod_hooves', quantity: 1 }),
    ]),
    craftFeeCp: 150,
    toolItemId: 'blacksmith_hammer',
    toolDurabilityCost: 1,
    elapsedGameSeconds: 90,
  }),
]);

export const ANVIL_RECIPES_BY_ID = Object.freeze(
  Object.fromEntries(ANVIL_FORGING_RECIPES_CATALOG.map((r) => [r.id, r]))
);

export class CraftingStationTransactionService {
  /**
   * @param {object} [options]
   * @param {import('../../domain/inventory/InventoryService.js').InventoryService} [options.inventoryService]
   * @param {import('../../domain/economy/ProductionService.js').ProductionService} [options.productionService]
   * @param {import('../../domain/economy/EconomyLedger.js').EconomyLedger | null} [options.economyLedger]
   * @param {object | null} [options.equipmentService]
   * @param {object | null} [options.worldClock]
   * @param {object | null} [options.eventBus]
   * @param {string} [options.sessionId='default_session']
   */
  constructor(options = {}) {
    this._sessionId = isNonEmptyString(options.sessionId) ? options.sessionId.trim() : 'default_session';
    this._eventBus = options.eventBus ?? null;
    this._equipment = options.equipmentService ?? null;
    this._inventory =
      options.inventoryService ||
      new InventoryService({
        eventBus: this._eventBus,
        sessionId: this._sessionId,
      });
    this._production =
      options.productionService ||
      new ProductionService({
        inventoryService: this._inventory,
        equipmentService: this._equipment,
        eventBus: this._eventBus,
        sessionId: this._sessionId,
        strictStations: false,
      });
    this._ledger = options.economyLedger ?? null;
    this._clock = null;
    this._clockUnsubscribe = null;
    this._totalClockSeconds = 0;

    /** @type {Map<string, object>} nodeId -> vein state */
    this._veins = new Map();
    /** @type {Map<string, object>} facilityId -> furnace state */
    this._furnaces = new Map();
    /** @type {Map<string, object>} stationId -> anvil state */
    this._anvils = new Map();
    /** @type {Map<string, object>} benchId -> alchemy bench state */
    this._alchemyBenches = new Map();
    /** @type {Map<string, object>} recipeId -> custom/builtin anvil recipe */
    this._anvilRecipes = new Map(Object.entries(ANVIL_RECIPES_BY_ID));
    /** @type {Map<string, Readonly<object>>} commandId -> ProductionResult */
    this._receipts = new Map();

    this._internalCmdSeq = 1;
    this._eventSeq = 0;
    this._disposed = false;

    if (options.worldClock) {
      this.bindWorldClock(options.worldClock);
    }
  }

  get inventoryService() {
    return this._inventory;
  }

  get productionService() {
    return this._production;
  }

  get economyLedger() {
    return this._ledger;
  }

  get disposed() {
    return this._disposed;
  }

  bindWorldClock(worldClock) {
    this._assertNotDisposed();
    if (this._clockUnsubscribe) {
      this._clockUnsubscribe();
      this._clockUnsubscribe = null;
    }
    this._clock = worldClock ?? null;
    if (!this._clock) return;

    if (typeof this._clock.getTotalGameSeconds === 'function') {
      this._totalClockSeconds = Number(this._clock.getTotalGameSeconds()) || 0;
    }
    if (typeof this._clock.subscribe === 'function') {
      this._clockUnsubscribe = this._clock.subscribe({
        onTimeAdvanced: (interval) => {
          this.advanceGameTime(interval);
        },
      });
    }
  }

  _currentGameSeconds() {
    if (this._clock && typeof this._clock.getTotalGameSeconds === 'function') {
      return Number(this._clock.getTotalGameSeconds()) || 0;
    }
    return this._totalClockSeconds;
  }

  _nextEventSequence() {
    if (this._eventBus && typeof this._eventBus.getLastSequence === 'function') {
      this._eventSeq = Math.max(this._eventSeq, this._eventBus.getLastSequence());
    }
    this._eventSeq += 1;
    return this._eventSeq;
  }

  _nextInternalCommandId(prefix) {
    const id = `${prefix}_auto_${this._internalCmdSeq}`;
    this._internalCmdSeq += 1;
    return id;
  }

  _getStationRevision(stationId) {
    if (!isNonEmptyString(stationId)) return 0;
    return this._production.getStationRevision(stationId.trim());
  }

  _bumpStationRevision(stationId, domain = 'crafting') {
    const st = this._production.getStation(stationId);
    const nextRev = (st ? st.revision : 0) + 1;
    this._production.registerStation(stationId, {
      domain: st ? st.domain : domain,
      revision: nextRev,
      remainingCharges: st ? st.remainingCharges : null,
      sceneId: st ? st.sceneId : null,
      allowedRecipes: st ? st.allowedRecipes : null,
      defaultToolCost: st ? st.defaultToolCost : 0,
      defaultElapsedSeconds: st ? st.defaultElapsedSeconds : 0,
      metadata: st ? st.metadata : {},
    });
    return nextRev;
  }

  _makeFailure({
    code,
    stationId,
    recipeId = null,
    stationRevision,
    consumed = [],
    toolDurabilityDelta = 0,
    elapsedGameSeconds = 0,
    reason = 'Production transaction rejected',
    extra = {},
  }) {
    const safeStationId = isNonEmptyString(stationId) ? stationId.trim() : 'invalid_station';
    const rev =
      isNonNegativeInteger(stationRevision)
        ? stationRevision
        : this._getStationRevision(safeStationId);
    return deepFreeze({
      ok: false,
      code,
      stationId: safeStationId,
      recipeId: isNonEmptyString(recipeId) ? recipeId.trim() : null,
      consumed,
      produced: [],
      toolDurabilityDelta,
      stationRevision: rev,
      elapsedGameSeconds,
      reason: sanitizeText(reason),
      events: [],
      ...extra,
    });
  }

  _checkReplay(rawCommandId) {
    if (!isNonEmptyString(rawCommandId)) return null;
    const cmdId = rawCommandId.trim();
    if (!this._receipts.has(cmdId)) return null;
    return deepFreeze({
      ...this._receipts.get(cmdId),
      idempotentReplay: true,
    });
  }

  _resolveCraftFeeCp(request = {}, defaultFeeCp = 0) {
    if (request.craftFeeCp !== undefined) {
      if (
        typeof request.craftFeeCp !== 'number' ||
        !Number.isInteger(request.craftFeeCp) ||
        request.craftFeeCp < 0
      ) {
        return { ok: false, reason: 'craftFeeCp must be a non-negative integer' };
      }
      return { ok: true, feeCp: request.craftFeeCp };
    }
    if (request.craftFeeGp !== undefined) {
      const converted = gpToCp(request.craftFeeGp);
      if (converted === null || converted < 0) {
        return { ok: false, reason: 'craftFeeGp must be a finite non-negative amount with 0.01 gp precision' };
      }
      return { ok: true, feeCp: converted };
    }
    return { ok: true, feeCp: Math.max(0, defaultFeeCp | 0) };
  }

  /**
   * Two-phase atomic execution across EconomyLedger (optional fee in cp),
   * ProductionService (InventoryService + EquipmentService + station revision),
   * and local station state mutations.
   *
   * NEVER fabricates default items when produced is [].
   */
  _commitCoordinated({
    commandId,
    actorId,
    stationId,
    domain = 'crafting',
    recipeId = null,
    consumed = [],
    produced = [],
    tool,
    toolDurabilityCost = 0,
    craftFeeCp = 0,
    elapsedGameSeconds = 0,
    expectedStationRevision,
    craftSucceeded = true,
    consumeOnFailure = false,
    cancelled = false,
    signal,
    activeSceneId,
    reason,
    extraResultFields = {},
    onBeforeFreezeSuccess = null,
    onBeforeFreezeConsumedFailure = null,
    suppressBusPublish = false,
  }) {
    const normalizedCmdId = isNonEmptyString(commandId) ? commandId.trim() : null;
    if (normalizedCmdId) {
      const replayed = this._checkReplay(normalizedCmdId);
      if (replayed) return replayed;
    }

    if (!this._production.getStation(stationId)) {
      this._production.registerStation(stationId, { domain, revision: 0 });
    }

    if (cancelled === true || (signal && signal.aborted === true)) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.CANCELLED,
        stationId,
        recipeId,
        reason: reason || 'Crafting interaction cancelled; zero items granted',
      });
    }

    if (craftFeeCp > 0 && !this._ledger) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.MISSING_MATERIALS,
        stationId,
        recipeId,
        reason: 'EconomyLedger is required to settle crafting fee',
      });
    }

    const prevInternalCmdSeq = this._internalCmdSeq;
    const effectiveCmdId = normalizedCmdId || this._nextInternalCommandId(`tx_${domain}`);
    const prodCmdId = `${effectiveCmdId}:prod`;
    const prevStationRevision = this._getStationRevision(stationId);
    const prevProdReceipt =
      typeof this._production.getReceipt === 'function' ? this._production.getReceipt(prodCmdId) : null;
    const expectedAggregate = aggregateItemAmounts(consumed);
    const prevInvRevision =
      this._inventory && typeof this._inventory.getRevision === 'function' ? this._inventory.getRevision() : null;
    const prevInvCounts =
      expectedAggregate && isNonEmptyString(actorId)
        ? captureInventoryCountsForAggregate(this._inventory, actorId, expectedAggregate)
        : null;
    const ledgerSavepoint = craftFeeCp > 0 && this._ledger ? this._ledger.createSavepoint() : null;
    let feeResult = null;

    if (craftFeeCp > 0 && this._ledger) {
      feeResult = this._ledger.transact(
        {
          commandId: `${effectiveCmdId}:craft_fee`,
          actorId,
          counterpartyId: stationId,
          kind: 'craft_fee',
          amountCp: craftFeeCp,
          direction: 'debit',
          reason: sanitizeText(reason || `Crafting fee at ${stationId}`, 'Crafting fee'),
          gameSeconds: this._currentGameSeconds(),
        },
        { suppressBusPublish: true }
      );

      if (!feeResult.ok) {
        this._ledger.rollbackToSavepoint(ledgerSavepoint);
        this._internalCmdSeq = prevInternalCmdSeq;
        return this._makeFailure({
          code: PRODUCTION_ERROR_CODES.MISSING_MATERIALS,
          stationId,
          recipeId,
          reason: `Insufficient funds for crafting fee: ${feeResult.reason}`,
          extra: {
            feeCode: feeResult.code,
            feeDebitedCp: 0,
            feeDebitedGp: 0,
          },
        });
      }
    }

    let prodResult;
    try {
      prodResult = this._production.commit(
        {
          commandId: prodCmdId,
          actorId,
          stationId,
          domain,
          recipeId,
          consumed,
          produced,
          tool,
          toolDurabilityCost,
          elapsedGameSeconds,
          expectedStationRevision,
          craftSucceeded,
          consumeOnFailure,
          cancelled,
          signal,
          activeSceneId,
          sessionId: this._sessionId,
          reason,
        },
        { suppressBusPublish: true }
      );
    } catch (err) {
      if (ledgerSavepoint && this._ledger) {
        this._ledger.rollbackToSavepoint(ledgerSavepoint);
      }
      this._internalCmdSeq = prevInternalCmdSeq;
      throw err;
    }

    const effectiveToolCostApplied = toolDurabilityCost > 0 || tool !== undefined;
    const currentStationRevision = this._getStationRevision(stationId);

    if (!prodResult || !prodResult.ok) {
      let committedFailure = false;
      let isProdReplay = false;
      const committedReceipt =
        typeof this._production.getReceipt === 'function' ? this._production.getReceipt(prodCmdId) : null;
      const normalizedRecipeId = isNonEmptyString(recipeId) ? recipeId.trim() : null;
      if (
        prodResult &&
        prodResult.code === PRODUCTION_ERROR_CODES.CRAFT_FAILED &&
        craftSucceeded === false &&
        consumeOnFailure === true &&
        Array.isArray(prodResult.produced) &&
        prodResult.produced.length === 0 &&
        committedReceipt &&
        committedReceipt.ok === false &&
        committedReceipt.code === PRODUCTION_ERROR_CODES.CRAFT_FAILED &&
        committedReceipt.stationId === prodResult.stationId &&
        (committedReceipt.recipeId ?? null) === normalizedRecipeId &&
        committedReceipt.stationRevision === prodResult.stationRevision &&
        Array.isArray(committedReceipt.produced) &&
        committedReceipt.produced.length === 0 &&
        prodResult.toolDurabilityDelta === committedReceipt.toolDurabilityDelta &&
        (effectiveToolCostApplied
          ? committedReceipt.toolDurabilityDelta < 0
          : committedReceipt.toolDurabilityDelta === 0)
      ) {
        const receiptAgg = aggregateItemAmounts(committedReceipt.consumed);
        const resultAgg = aggregateItemAmounts(prodResult.consumed);
        const consumedMatches =
          sameItemAmountAggregates(receiptAgg, resultAgg) &&
          sameItemAmountAggregates(receiptAgg, expectedAggregate);
        if (consumedMatches) {
          if (prodResult.idempotentReplay === true) {
            if (prevProdReceipt !== null && committedReceipt === prevProdReceipt) {
              committedFailure = true;
              isProdReplay = true;
            }
          } else if (
            prevProdReceipt === null &&
            currentStationRevision === prevStationRevision + 1 &&
            prodResult.stationRevision === currentStationRevision
          ) {
            const afterInvRevision =
              this._inventory && typeof this._inventory.getRevision === 'function'
                ? this._inventory.getRevision()
                : null;
            if (expectedAggregate.totals.size > 0) {
              committedFailure =
                prevInvRevision !== null &&
                afterInvRevision > prevInvRevision &&
                inventoryMatchesConsumedAggregate(this._inventory, actorId, prevInvCounts, expectedAggregate);
            } else {
              committedFailure =
                effectiveToolCostApplied ||
                prevInvRevision === null ||
                afterInvRevision === prevInvRevision;
            }
          }
        }
      }

      if (!committedFailure) {
        if (ledgerSavepoint && this._ledger) {
          this._ledger.rollbackToSavepoint(ledgerSavepoint);
        }
        this._internalCmdSeq = prevInternalCmdSeq;
        return this._makeFailure({
          code: prodResult?.code || PRODUCTION_ERROR_CODES.CRAFT_FAILED,
          stationId: prodResult?.stationId || stationId,
          recipeId: prodResult?.recipeId ?? recipeId,
          stationRevision: currentStationRevision,
          reason: prodResult?.reason || 'Production transaction rejected',
          extra: {
            feeDebitedCp: 0,
            feeDebitedGp: 0,
          },
        });
      }

      if (isProdReplay) {
        const feeWasReplayed = Boolean(feeResult && feeResult.idempotentReplay === true);
        if (craftFeeCp > 0 && !feeWasReplayed && ledgerSavepoint && this._ledger) {
          this._ledger.rollbackToSavepoint(ledgerSavepoint);
        }
        const effectiveFeeCp = feeWasReplayed ? craftFeeCp : 0;
        const baseReplayObj = {
          ok: false,
          code: prodResult.code,
          stationId: prodResult.stationId,
          recipeId: prodResult.recipeId,
          consumed: prodResult.consumed,
          produced: [],
          toolDurabilityDelta: prodResult.toolDurabilityDelta,
          stationRevision: prodResult.stationRevision,
          elapsedGameSeconds: prodResult.elapsedGameSeconds,
          reason: prodResult.reason,
          events: [],
          feeDebitedCp: effectiveFeeCp,
          feeDebitedGp: cpToGp(effectiveFeeCp),
          ...(normalizedCmdId ? { commandId: normalizedCmdId } : {}),
          ...extraResultFields,
        };
        if (normalizedCmdId) {
          this._receipts.set(normalizedCmdId, deepFreeze({ ...baseReplayObj, idempotentReplay: false }));
        }
        return deepFreeze({ ...baseReplayObj, idempotentReplay: true });
      }

      if (typeof onBeforeFreezeConsumedFailure === 'function') {
        onBeforeFreezeConsumedFailure(prodResult);
      }

      const failEvents = [...(feeResult?.events || []), ...(prodResult.events || [])];
      if (!suppressBusPublish && this._eventBus && !this._eventBus.disposed && failEvents.length > 0) {
        for (const ev of failEvents) {
          this._eventBus.publish(ev);
        }
      }

      const failedCommittedObj = deepFreeze({
        ok: false,
        code: prodResult.code,
        stationId: prodResult.stationId,
        recipeId: prodResult.recipeId,
        consumed: prodResult.consumed,
        produced: [],
        toolDurabilityDelta: prodResult.toolDurabilityDelta,
        stationRevision: prodResult.stationRevision,
        elapsedGameSeconds: prodResult.elapsedGameSeconds,
        reason: prodResult.reason,
        events: failEvents,
        feeDebitedCp: craftFeeCp,
        feeDebitedGp: cpToGp(craftFeeCp),
        ...(normalizedCmdId ? { commandId: normalizedCmdId, idempotentReplay: false } : {}),
        ...extraResultFields,
      });

      if (normalizedCmdId) {
        this._receipts.set(normalizedCmdId, failedCommittedObj);
      }
      return failedCommittedObj;
    }

    if (prodResult.idempotentReplay === true && prevProdReceipt !== null) {
      const feeWasReplayed = Boolean(feeResult && feeResult.idempotentReplay === true);
      if (craftFeeCp > 0 && !feeWasReplayed && ledgerSavepoint && this._ledger) {
        this._ledger.rollbackToSavepoint(ledgerSavepoint);
      }
      const effectiveFeeCp = feeWasReplayed ? craftFeeCp : 0;
      const baseReplaySuccess = {
        ok: true,
        stationId: prodResult.stationId,
        recipeId: prodResult.recipeId,
        consumed: prodResult.consumed,
        produced: prodResult.produced,
        toolDurabilityDelta: prodResult.toolDurabilityDelta,
        stationRevision: prodResult.stationRevision,
        elapsedGameSeconds: prodResult.elapsedGameSeconds,
        events: [],
        feeDebitedCp: effectiveFeeCp,
        feeDebitedGp: cpToGp(effectiveFeeCp),
        ...extraResultFields,
        ...(prodResult.reason ? { reason: prodResult.reason } : {}),
        ...(normalizedCmdId ? { commandId: normalizedCmdId } : {}),
      };
      if (normalizedCmdId) {
        this._receipts.set(normalizedCmdId, deepFreeze({ ...baseReplaySuccess, idempotentReplay: false }));
      }
      return deepFreeze({ ...baseReplaySuccess, idempotentReplay: true });
    }

    const extraAfterCommit =
      typeof onBeforeFreezeSuccess === 'function' ? onBeforeFreezeSuccess(prodResult) || {} : {};

    const combinedEvents = [...(feeResult?.events || []), ...(prodResult.events || [])];
    if (!suppressBusPublish && this._eventBus && !this._eventBus.disposed && combinedEvents.length > 0) {
      for (const ev of combinedEvents) {
        this._eventBus.publish(ev);
      }
    }

    const unified = {
      ok: true,
      stationId: prodResult.stationId,
      recipeId: prodResult.recipeId,
      consumed: prodResult.consumed,
      produced: prodResult.produced,
      toolDurabilityDelta: prodResult.toolDurabilityDelta,
      stationRevision: prodResult.stationRevision,
      elapsedGameSeconds: prodResult.elapsedGameSeconds,
      events: combinedEvents,
      feeDebitedCp: craftFeeCp,
      feeDebitedGp: cpToGp(craftFeeCp),
      ...extraResultFields,
      ...extraAfterCommit,
    };
    if (prodResult.reason) {
      unified.reason = prodResult.reason;
    }
    if (normalizedCmdId) {
      unified.commandId = normalizedCmdId;
      unified.idempotentReplay = false;
    }

    const frozen = deepFreeze(unified);
    if (normalizedCmdId) {
      this._receipts.set(normalizedCmdId, frozen);
    }
    return frozen;
  }

  /* ==========================================================================
   * 1. Mineral Vein Registration, Pickaxe Extraction & Regeneration
   * ======================================================================== */

  registerMineralVein(nodeId, veinId, options = {}) {
    this._assertNotDisposed();
    if (!isNonEmptyString(nodeId)) {
      throw new TypeError('registerMineralVein requires a non-empty nodeId');
    }
    const spec = MINERAL_VEINS_BY_ID[veinId];
    if (!spec) {
      throw new Error(`Unknown mineral veinId: ${String(veinId)}`);
    }
    const cleanNodeId = nodeId.trim();
    const stage =
      options.stage === VEIN_DEPLETION_STAGES.CRACKED_HALF ||
      options.stage === VEIN_DEPLETION_STAGES.DEPLETED_BEDROCK
        ? options.stage
        : VEIN_DEPLETION_STAGES.INTACT_FULL;
    const regenTargetDays =
      typeof options.regenTargetDays === 'number' && options.regenTargetDays > 0
        ? options.regenTargetDays
        : (spec.regenDaysMin + spec.regenDaysMax) * 0.5;
    const regenTargetSeconds = Math.round(regenTargetDays * SECONDS_PER_DAY);
    const regenRemainingSeconds =
      typeof options.regenRemainingSeconds === 'number' && options.regenRemainingSeconds >= 0
        ? Math.round(options.regenRemainingSeconds)
        : stage === VEIN_DEPLETION_STAGES.DEPLETED_BEDROCK
          ? regenTargetSeconds
          : 0;

    const entry = {
      nodeId: cleanNodeId,
      veinId: spec.id,
      position: options.position
        ? {
            x: Number(options.position.x) || 0,
            y: Number(options.position.y) || 0,
            z: Number(options.position.z) || 0,
          }
        : null,
      stage,
      strikeProgress: isNonNegativeInteger(options.strikeProgress) ? options.strikeProgress : 0,
      regenTargetDays,
      regenTargetSeconds,
      regenRemainingSeconds,
      sceneId: isNonEmptyString(options.sceneId) ? options.sceneId.trim() : null,
    };

    this._veins.set(cleanNodeId, entry);
    const existingSt = this._production.getStation(cleanNodeId);
    this._production.registerStation(cleanNodeId, {
      domain: 'mining',
      revision: isNonNegativeInteger(options.revision)
        ? options.revision
        : existingSt
          ? existingSt.revision
          : 0,
      sceneId: entry.sceneId,
    });
    return this.getVeinState(cleanNodeId);
  }

  getVeinState(nodeId) {
    const v = this._veins.get(nodeId);
    if (!v) return null;
    return deepFreeze({
      ...deepClonePlain(v),
      regenRemainingDays: Number((v.regenRemainingSeconds / SECONDS_PER_DAY).toFixed(4)),
      stationRevision: this._getStationRevision(v.nodeId),
    });
  }

  /**
   * Execute an atomic pickaxe strike on a mineral vein.
   * - Miss / out-of-range / cancelled / depleted / soft-pickaxe / broken-pickaxe: produced: [] (0 fallback ore!)
   * - Chipping strike (strikeProgress < strikesPerStage): ok: true, produced: [], yields: [] (0 fallback ore!)
   * - Stage harvest strike: deducts pickaxe durability & adds exact ore yields atomically; rolls back
   *   vein stage, strikeProgress, and durability on INVENTORY_FULL.
   */
  mineMineralVein(request = {}, options = {}) {
    this._assertNotDisposed();
    const {
      commandId,
      actorId = 'player',
      nodeId,
      stationId,
      actorPos,
      equippedPickaxeId,
      tool,
      toolDurabilityCost,
      deterministicRoll,
      missedStrike = false,
      cancelled = false,
      signal,
      activeSceneId,
      expectedStationRevision,
    } = request;

    const targetId = isNonEmptyString(nodeId) ? nodeId.trim() : isNonEmptyString(stationId) ? stationId.trim() : '';
    const replayed = this._checkReplay(commandId);
    if (replayed) return replayed;

    const vein = this._veins.get(targetId);
    if (!vein) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.INVALID_STATION,
        stationId: targetId || 'missing_vein',
        reason: `Mineral vein "${targetId}" is not registered`,
        extra: { reasonCode: 'VEIN_NOT_FOUND', yields: [] },
      });
    }

    if (cancelled === true || (signal && signal.aborted === true)) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.CANCELLED,
        stationId: vein.nodeId,
        reason: 'Mining strike cancelled; zero ore granted',
        extra: { reasonCode: 'CANCELLED', yields: [] },
      });
    }

    // Dry / air-miss swing: STRICTLY 0 fallback ore!
    if (missedStrike === true) {
      return this._commitCoordinated({
        commandId,
        actorId,
        stationId: vein.nodeId,
        domain: 'mining',
        recipeId: vein.veinId,
        consumed: [],
        produced: [],
        toolDurabilityCost: 0,
        elapsedGameSeconds: 2,
        expectedStationRevision,
        activeSceneId,
        reason: 'Pickaxe swing missed rock face; zero mineral yielded',
        extraResultFields: {
          reasonCode: 'MISSED_STRIKE',
          transitionedStage: false,
          stage: vein.stage,
          yields: [],
        },
        suppressBusPublish: options.suppressBusPublish === true,
      });
    }

    if (vein.position && actorPos) {
      const distanceM = dist3D(actorPos, vein.position);
      if (distanceM > MAX_MINING_STRIKE_DISTANCE_M) {
        return this._makeFailure({
          code: PRODUCTION_ERROR_CODES.INVALID_STATION,
          stationId: vein.nodeId,
          reason: `Actor is ${distanceM.toFixed(2)}m away from vein (max ${MAX_MINING_STRIKE_DISTANCE_M}m)`,
          extra: {
            reasonCode: 'OUT_OF_RANGE',
            distanceM: Number(distanceM.toFixed(2)),
            yields: [],
          },
        });
      }
    }

    if (vein.stage === VEIN_DEPLETION_STAGES.DEPLETED_BEDROCK) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.DEPLETED_NODE,
        stationId: vein.nodeId,
        recipeId: vein.veinId,
        reason: `Vein "${vein.nodeId}" is depleted bedrock (${vein.regenRemainingSeconds}s remaining)`,
        extra: {
          reasonCode: 'ALREADY_DEPLETED',
          stage: vein.stage,
          regenRemainingSeconds: vein.regenRemainingSeconds,
          regenRemainingDays: Number((vein.regenRemainingSeconds / SECONDS_PER_DAY).toFixed(2)),
          yields: [],
        },
      });
    }

    const spec = MINERAL_VEINS_BY_ID[vein.veinId];
    const resolvedPickaxeId =
      isNonEmptyString(equippedPickaxeId)
        ? equippedPickaxeId.trim()
        : isPlainObject(tool) && isNonEmptyString(tool.itemId)
          ? tool.itemId.trim()
          : typeof tool === 'string' && isNonEmptyString(tool)
            ? tool.trim()
            : request.hasEquippedPickaxe
              ? 'iron_pickaxe'
              : null;

    const pickaxeSpec = resolvedPickaxeId
      ? PICKAXE_TIERS[resolvedPickaxeId] || PICKAXE_TIERS.iron_pickaxe
      : null;

    if (!pickaxeSpec) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.TOOL_BROKEN,
        stationId: vein.nodeId,
        recipeId: vein.veinId,
        reason: 'Equipped pickaxe is required to mine mineral veins',
        extra: { reasonCode: 'MISSING_PICKAXE', yields: [] },
      });
    }

    if (pickaxeSpec.hardnessRank < spec.minPickaxeRank) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.TOOL_BROKEN,
        stationId: vein.nodeId,
        recipeId: vein.veinId,
        reason: `Pickaxe "${pickaxeSpec.id}" rank ${pickaxeSpec.hardnessRank} < required rank ${spec.minPickaxeRank}`,
        extra: { reasonCode: 'PICKAXE_TOO_SOFT', yields: [] },
      });
    }

    const toolSpec =
      tool !== undefined
        ? tool
        : this._inventory.hasItem(actorId, resolvedPickaxeId, 1) ||
            (this._equipment && typeof this._equipment.getEquipped === 'function')
          ? { itemId: resolvedPickaxeId }
          : undefined;
    const effectiveToolCost =
      toolDurabilityCost !== undefined
        ? toolDurabilityCost
        : toolSpec !== undefined
          ? 1
          : 0;

    const nextProgress = vein.strikeProgress + 1;
    if (nextProgress < pickaxeSpec.strikesPerStage) {
      // Intermediate chipping strike: produces STRICTLY 0 items!
      return this._commitCoordinated({
        commandId,
        actorId,
        stationId: vein.nodeId,
        domain: 'mining',
        recipeId: vein.veinId,
        consumed: [],
        produced: [],
        tool: toolSpec,
        toolDurabilityCost: effectiveToolCost,
        elapsedGameSeconds: 3,
        expectedStationRevision,
        activeSceneId,
        reason: `Chipping strike ${nextProgress}/${pickaxeSpec.strikesPerStage} on ${vein.veinId}`,
        onBeforeFreezeSuccess: () => {
          vein.strikeProgress = nextProgress;
          return {
            transitionedStage: false,
            stage: vein.stage,
            strikeProgress: vein.strikeProgress,
            yields: [],
          };
        },
        suppressBusPublish: options.suppressBusPublish === true,
      });
    }

    // Stage-transition harvest strike: calculate exact yields (never fallback on empty)
    const producedItems = [{ itemId: spec.primaryItemId, quantity: 2 }];
    const pos = vein.position || { x: 0, y: 0, z: 0 };
    const roll = Number.isFinite(deterministicRoll)
      ? deterministicRoll
      : ((pos.x * 13 + pos.z * 7 + (vein.stage === VEIN_DEPLETION_STAGES.INTACT_FULL ? 1 : 2)) & 7) / 8;
    if (spec.companionItemId && roll <= spec.companionChance) {
      producedItems.push({ itemId: spec.companionItemId, quantity: 1 });
    }

    const legacyYields = producedItems.map((it) => ({
      itemId: it.itemId,
      qty: it.quantity,
      quantity: it.quantity,
    }));

    return this._commitCoordinated({
      commandId,
      actorId,
      stationId: vein.nodeId,
      domain: 'mining',
      recipeId: vein.veinId,
      consumed: [],
      produced: producedItems,
      tool: toolSpec,
      toolDurabilityCost: effectiveToolCost,
      elapsedGameSeconds: 5,
      expectedStationRevision,
      activeSceneId,
      reason: `Mined ${spec.id} at ${vein.nodeId}`,
      onBeforeFreezeSuccess: () => {
        vein.strikeProgress = 0;
        if (vein.stage === VEIN_DEPLETION_STAGES.INTACT_FULL) {
          vein.stage = VEIN_DEPLETION_STAGES.CRACKED_HALF;
        } else {
          vein.stage = VEIN_DEPLETION_STAGES.DEPLETED_BEDROCK;
          vein.regenRemainingSeconds = vein.regenTargetSeconds;
        }
        return {
          transitionedStage: true,
          stage: vein.stage,
          strikeProgress: 0,
          regenRemainingSeconds: vein.regenRemainingSeconds,
          regenRemainingDays: Number((vein.regenRemainingSeconds / SECONDS_PER_DAY).toFixed(2)),
          yields: legacyYields,
        };
      },
      suppressBusPublish: options.suppressBusPublish === true,
    });
  }

  /* ==========================================================================
   * 2. Blast-Furnace Metallurgy (4-Step Interactive, One-Shot & Timed Smelt)
   * ======================================================================== */

  registerSmeltingFurnace(facilityId, facilityType = 'town_blacksmith_blast_furnace', options = {}) {
    this._assertNotDisposed();
    if (!isNonEmptyString(facilityId)) {
      throw new TypeError('registerSmeltingFurnace requires a non-empty facilityId');
    }
    const typeSpec = METALLURGY_FACILITY_TYPES[facilityType];
    if (!typeSpec) {
      throw new Error(`Unknown metallurgy facilityType: ${String(facilityType)}`);
    }
    const cleanId = facilityId.trim();
    const furnace = {
      facilityId: cleanId,
      facilityType: typeSpec.id,
      maxTempC: Number(options.maxTempC) || typeSpec.maxTempC,
      position: options.position
        ? {
            x: Number(options.position.x) || 0,
            y: Number(options.position.y) || 0,
            z: Number(options.position.z) || 0,
          }
        : null,
      currentTempC: typeof options.currentTempC === 'number' ? options.currentTempC : 25,
      chargedFuelId: options.chargedFuelId ?? null,
      chargedFluxId: options.chargedFluxId ?? null,
      chargedConcentrates: isPlainObject(options.chargedConcentrates)
        ? deepClonePlain(options.chargedConcentrates)
        : {},
      activeSmeltJob: isPlainObject(options.activeSmeltJob)
        ? deepClonePlain(options.activeSmeltJob)
        : null,
      sceneId: isNonEmptyString(options.sceneId) ? options.sceneId.trim() : null,
    };
    this._furnaces.set(cleanId, furnace);
    const existingSt = this._production.getStation(cleanId);
    this._production.registerStation(cleanId, {
      domain: 'metallurgy',
      revision: isNonNegativeInteger(options.revision)
        ? options.revision
        : existingSt
          ? existingSt.revision
          : 0,
      sceneId: furnace.sceneId,
    });
    return this.getFurnaceState(cleanId);
  }

  getFurnaceState(facilityId) {
    const f = this._furnaces.get(facilityId);
    if (!f) return null;
    return deepFreeze({
      ...deepClonePlain(f),
      stationRevision: this._getStationRevision(f.facilityId),
    });
  }

  _checkFurnaceProximity(furnace, actorPos) {
    if (!furnace.position || !actorPos) return null;
    const d = dist3D(actorPos, furnace.position);
    if (d > MAX_FACILITY_INTERACTION_DISTANCE_M) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.INVALID_STATION,
        stationId: furnace.facilityId,
        reason: `Actor is ${d.toFixed(2)}m from furnace (max ${MAX_FACILITY_INTERACTION_DISTANCE_M}m)`,
        extra: { reasonCode: 'NOT_AT_FURNACE', distanceM: Number(d.toFixed(2)) },
      });
    }
    return null;
  }

  crushOre(request = {}, options = {}) {
    this._assertNotDisposed();
    const {
      commandId,
      actorId = 'player',
      facilityId,
      stationId,
      actorPos,
      rawOreItemId,
      quantity = 1,
      tool,
      toolDurabilityCost = 0,
      expectedStationRevision,
    } = request;

    const targetId = isNonEmptyString(facilityId)
      ? facilityId.trim()
      : isNonEmptyString(stationId)
        ? stationId.trim()
        : '';
    const replayed = this._checkReplay(commandId);
    if (replayed) return replayed;

    const furnace = this._furnaces.get(targetId);
    if (!furnace) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.INVALID_STATION,
        stationId: targetId || 'missing_furnace',
        reason: `Smelting furnace "${targetId}" is not registered`,
        extra: { reasonCode: 'FACILITY_NOT_FOUND' },
      });
    }
    const rangeErr = this._checkFurnaceProximity(furnace, actorPos);
    if (rangeErr) return rangeErr;

    const resolvedRawOre =
      MINERAL_VEINS_BY_ID[rawOreItemId]?.primaryItemId ||
      (isNonEmptyString(rawOreItemId) ? rawOreItemId.trim() : '');
    if (!resolvedRawOre) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.MISSING_MATERIALS,
        stationId: furnace.facilityId,
        reason: 'rawOreItemId is required for ore beneficiation',
      });
    }
    const count = Math.max(1, quantity | 0);
    const concentrateId = resolvedRawOre.startsWith('concentrated_')
      ? resolvedRawOre
      : `concentrated_${resolvedRawOre}`;

    return this._commitCoordinated({
      commandId,
      actorId,
      stationId: furnace.facilityId,
      domain: 'metallurgy',
      recipeId: `crush:${resolvedRawOre}`,
      consumed: [{ itemId: resolvedRawOre, quantity: count }],
      produced: [{ itemId: concentrateId, quantity: count }],
      tool,
      toolDurabilityCost,
      elapsedGameSeconds: 15 * count,
      expectedStationRevision,
      reason: `Crushed and beneficiated ${resolvedRawOre} x${count}`,
      extraResultFields: {
        concentrateItemId: concentrateId,
        outputQty: count,
      },
      suppressBusPublish: options.suppressBusPublish === true,
    });
  }

  chargeFurnace(request = {}, options = {}) {
    this._assertNotDisposed();
    const {
      commandId,
      actorId = 'player',
      facilityId,
      stationId,
      actorPos,
      fuelItemId,
      fluxItemId,
      concentrates = {},
      expectedStationRevision,
    } = request;

    const targetId = isNonEmptyString(facilityId)
      ? facilityId.trim()
      : isNonEmptyString(stationId)
        ? stationId.trim()
        : '';
    const replayed = this._checkReplay(commandId);
    if (replayed) return replayed;

    const furnace = this._furnaces.get(targetId);
    if (!furnace) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.INVALID_STATION,
        stationId: targetId || 'missing_furnace',
        reason: `Smelting furnace "${targetId}" is not registered`,
        extra: { reasonCode: 'FACILITY_NOT_FOUND' },
      });
    }
    const rangeErr = this._checkFurnaceProximity(furnace, actorPos);
    if (rangeErr) return rangeErr;

    if (!isNonEmptyString(fuelItemId) || !isNonEmptyString(fluxItemId)) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.MISSING_MATERIALS,
        stationId: furnace.facilityId,
        reason: 'Both fuelItemId and fluxItemId are required to charge furnace',
      });
    }

    const consumed = [
      { itemId: fuelItemId.trim(), quantity: 1 },
      { itemId: fluxItemId.trim(), quantity: 1 },
    ];
    const concentrateDelta = {};
    for (const [cId, rawQty] of Object.entries(concentrates || {})) {
      const q = Math.max(1, rawQty | 0);
      consumed.push({ itemId: cId, quantity: q });
      concentrateDelta[cId] = (concentrateDelta[cId] || 0) + q;
    }

    return this._commitCoordinated({
      commandId,
      actorId,
      stationId: furnace.facilityId,
      domain: 'metallurgy',
      recipeId: 'furnace_charge',
      consumed,
      produced: [],
      elapsedGameSeconds: 20,
      expectedStationRevision,
      reason: `Charged furnace ${furnace.facilityId} with fuel, flux, and concentrates`,
      onBeforeFreezeSuccess: () => {
        furnace.chargedFuelId = fuelItemId.trim();
        furnace.chargedFluxId = fluxItemId.trim();
        for (const [cId, q] of Object.entries(concentrateDelta)) {
          furnace.chargedConcentrates[cId] = (furnace.chargedConcentrates[cId] || 0) + q;
        }
        return {
          chargedFuelId: furnace.chargedFuelId,
          chargedFluxId: furnace.chargedFluxId,
          chargedConcentrates: deepClonePlain(furnace.chargedConcentrates),
        };
      },
      suppressBusPublish: options.suppressBusPublish === true,
    });
  }

  pumpBellows(request = {}, options = {}) {
    this._assertNotDisposed();
    const {
      commandId,
      actorId = 'player',
      facilityId,
      stationId,
      actorPos,
      targetTempC,
      deltaTempC,
      expectedStationRevision,
    } = request;

    const targetId = isNonEmptyString(facilityId)
      ? facilityId.trim()
      : isNonEmptyString(stationId)
        ? stationId.trim()
        : '';
    const replayed = this._checkReplay(commandId);
    if (replayed) return replayed;

    const furnace = this._furnaces.get(targetId);
    if (!furnace) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.INVALID_STATION,
        stationId: targetId || 'missing_furnace',
        reason: `Smelting furnace "${targetId}" is not registered`,
      });
    }
    const rangeErr = this._checkFurnaceProximity(furnace, actorPos);
    if (rangeErr) return rangeErr;

    if (!furnace.chargedFuelId) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.MISSING_MATERIALS,
        stationId: furnace.facilityId,
        reason: 'Furnace has no charged fuel',
        extra: { reasonCode: 'NO_FUEL_CHARGED' },
      });
    }

    const desired =
      typeof deltaTempC === 'number' && Number.isFinite(deltaTempC)
        ? Math.max(25, furnace.currentTempC + deltaTempC)
        : Number(targetTempC) || 1080;

    if (desired > furnace.maxTempC) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.INVALID_STATION,
        stationId: furnace.facilityId,
        reason: `Target temperature ${desired}C exceeds furnace maxTempC ${furnace.maxTempC}C`,
        extra: { reasonCode: 'EXCEEDS_FURNACE_MAX_TEMP' },
      });
    }
    if (desired > 1400 && furnace.chargedFuelId === 'fuel_charcoal') {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.CRAFT_FAILED,
        stationId: furnace.facilityId,
        reason: 'Charcoal cannot sustain extreme heat above 1400C',
        extra: { reasonCode: 'FUEL_CALORIFIC_LIMIT' },
      });
    }

    return this._commitCoordinated({
      commandId,
      actorId,
      stationId: furnace.facilityId,
      domain: 'metallurgy',
      recipeId: 'furnace_bellows',
      consumed: [],
      produced: [],
      elapsedGameSeconds: 15,
      expectedStationRevision,
      reason: `Pumped bellows on ${furnace.facilityId} to ${desired}C`,
      onBeforeFreezeSuccess: () => {
        furnace.currentTempC = desired;
        return { currentTempC: furnace.currentTempC };
      },
      suppressBusPublish: options.suppressBusPublish === true,
    });
  }

  pourCrucible(request = {}, options = {}) {
    this._assertNotDisposed();
    const {
      commandId,
      actorId = 'player',
      facilityId,
      stationId,
      actorPos,
      castingRecipeId,
      recipeId,
      consumeOnFailure = false,
      cancelled = false,
      signal,
      expectedStationRevision,
    } = request;

    const targetId = isNonEmptyString(facilityId)
      ? facilityId.trim()
      : isNonEmptyString(stationId)
        ? stationId.trim()
        : '';
    const replayed = this._checkReplay(commandId);
    if (replayed) return replayed;

    const furnace = this._furnaces.get(targetId);
    if (!furnace) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.INVALID_STATION,
        stationId: targetId || 'missing_furnace',
        reason: `Smelting furnace "${targetId}" is not registered`,
      });
    }
    if (cancelled === true || (signal && signal.aborted === true)) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.CANCELLED,
        stationId: furnace.facilityId,
        reason: 'Crucible pour cancelled; zero ingots granted',
      });
    }
    const rangeErr = this._checkFurnaceProximity(furnace, actorPos);
    if (rangeErr) return rangeErr;

    const targetRecipeId = isNonEmptyString(castingRecipeId)
      ? castingRecipeId.trim()
      : isNonEmptyString(recipeId)
        ? recipeId.trim()
        : '';
    const recipe = METALLURGY_CASTINGS_BY_ID[targetRecipeId];
    if (!recipe) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.INVALID_STATION,
        stationId: furnace.facilityId,
        recipeId: targetRecipeId || null,
        reason: `Unknown metallurgy casting recipe "${targetRecipeId}"`,
        extra: { reasonCode: 'UNKNOWN_CASTING_RECIPE' },
      });
    }

    for (const [reqConc, reqQty] of Object.entries(recipe.requiredConcentrates)) {
      if ((furnace.chargedConcentrates[reqConc] || 0) < reqQty) {
        return this._makeFailure({
          code: PRODUCTION_ERROR_CODES.MISSING_MATERIALS,
          stationId: furnace.facilityId,
          recipeId: recipe.id,
          reason: `Crucible missing concentrate ${reqConc} (requires ${reqQty})`,
          extra: { reasonCode: 'INSUFFICIENT_CHARGED_CONCENTRATE' },
        });
      }
    }

    const zone = FURNACE_THERMAL_ZONES[recipe.thermalZoneId];
    const thermalMatch =
      furnace.currentTempC >= zone.minTempC && furnace.currentTempC <= zone.maxTempC;
    const fluxMatch = furnace.chargedFluxId === recipe.requiredFluxId;

    if (!thermalMatch || !fluxMatch) {
      // Thermal / flux failure: STRICTLY 0 fallback ingots!
      return this._commitCoordinated({
        commandId,
        actorId,
        stationId: furnace.facilityId,
        domain: 'metallurgy',
        recipeId: recipe.id,
        consumed: [],
        produced: [],
        craftSucceeded: false,
        consumeOnFailure,
        elapsedGameSeconds: 20,
        expectedStationRevision,
        reason: !thermalMatch
          ? `Thermal mismatch (${furnace.currentTempC}C outside ${zone.minTempC}C-${zone.maxTempC}C); zero ingots produced`
          : `Flux mismatch (${String(furnace.chargedFluxId)} !== ${recipe.requiredFluxId}); zero ingots produced`,
        extraResultFields: {
          reasonCode: !thermalMatch ? 'WRONG_THERMAL_ZONE' : 'FLUX_MISMATCH',
        },
        onBeforeFreezeConsumedFailure: () => {
          for (const [reqConc, reqQty] of Object.entries(recipe.requiredConcentrates)) {
            furnace.chargedConcentrates[reqConc] -= reqQty;
            if (furnace.chargedConcentrates[reqConc] <= 0) {
              delete furnace.chargedConcentrates[reqConc];
            }
          }
          furnace.chargedFuelId = null;
          furnace.chargedFluxId = null;
          furnace.currentTempC = 320;
        },
        suppressBusPublish: options.suppressBusPublish === true,
      });
    }

    // Atomic pour: if INVENTORY_FULL occurs, ProductionService rejects BEFORE onBeforeFreezeSuccess,
    // so crucible concentrates, fuel, flux, and furnace temperature remain 100% untouched!
    return this._commitCoordinated({
      commandId,
      actorId,
      stationId: furnace.facilityId,
      domain: 'metallurgy',
      recipeId: recipe.id,
      consumed: [],
      produced: [{ itemId: recipe.outputItemId, quantity: recipe.outputQty }],
      elapsedGameSeconds: 30,
      expectedStationRevision,
      reason: `Cast ${recipe.id} x${recipe.outputQty}`,
      onBeforeFreezeSuccess: () => {
        for (const [reqConc, reqQty] of Object.entries(recipe.requiredConcentrates)) {
          furnace.chargedConcentrates[reqConc] -= reqQty;
          if (furnace.chargedConcentrates[reqConc] <= 0) {
            delete furnace.chargedConcentrates[reqConc];
          }
        }
        furnace.chargedFuelId = null;
        furnace.chargedFluxId = null;
        furnace.currentTempC = 320;
        return {
          castingId: recipe.id,
          outputItemId: recipe.outputItemId,
          outputQty: recipe.outputQty,
        };
      },
      suppressBusPublish: options.suppressBusPublish === true,
    });
  }

  /**
   * Direct one-shot atomic blast-furnace smelt & cast from actor inventory (concentrates or raw ores + fuel + flux + optional fee).
   * Guarantees atomic rollback on MISSING_MATERIALS, INSUFFICIENT_FUNDS, or INVENTORY_FULL,
   * and zero fallback output on thermal failure (craftSucceeded === false).
   */
  smeltAtFurnace(request = {}, options = {}) {
    this._assertNotDisposed();
    const {
      commandId,
      actorId = 'player',
      facilityId,
      stationId,
      actorPos,
      castingRecipeId,
      recipeId,
      fuelItemId,
      fluxItemId,
      temperatureC,
      useRawOres = false,
      tool,
      toolDurabilityCost = 0,
      consumeOnFailure = false,
      cancelled = false,
      signal,
      expectedStationRevision,
    } = request;

    const targetId = isNonEmptyString(facilityId)
      ? facilityId.trim()
      : isNonEmptyString(stationId)
        ? stationId.trim()
        : '';
    const replayed = this._checkReplay(commandId);
    if (replayed) return replayed;

    const furnace = this._furnaces.get(targetId);
    if (!furnace) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.INVALID_STATION,
        stationId: targetId || 'missing_furnace',
        reason: `Smelting furnace "${targetId}" is not registered`,
      });
    }
    if (cancelled === true || (signal && signal.aborted === true)) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.CANCELLED,
        stationId: furnace.facilityId,
        reason: 'Smelting cancelled; zero ingots granted',
      });
    }
    const rangeErr = this._checkFurnaceProximity(furnace, actorPos);
    if (rangeErr) return rangeErr;

    const targetRecipeId = isNonEmptyString(castingRecipeId)
      ? castingRecipeId.trim()
      : isNonEmptyString(recipeId)
        ? recipeId.trim()
        : '';
    const recipe = METALLURGY_CASTINGS_BY_ID[targetRecipeId];
    if (!recipe) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.INVALID_STATION,
        stationId: furnace.facilityId,
        recipeId: targetRecipeId || null,
        reason: `Unknown metallurgy casting recipe "${targetRecipeId}"`,
      });
    }

    const feeParsed = this._resolveCraftFeeCp(request, 0);
    if (!feeParsed.ok) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.INVALID_STATION,
        stationId: furnace.facilityId,
        recipeId: recipe.id,
        reason: feeParsed.reason,
      });
    }

    const zone = FURNACE_THERMAL_ZONES[recipe.thermalZoneId];
    const effectiveTempC =
      typeof temperatureC === 'number' && Number.isFinite(temperatureC)
        ? temperatureC
        : zone.targetTempC;
    if (effectiveTempC > furnace.maxTempC) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.INVALID_STATION,
        stationId: furnace.facilityId,
        recipeId: recipe.id,
        reason: `Required temperature ${effectiveTempC}C exceeds furnace maxTempC ${furnace.maxTempC}C`,
      });
    }

    const chosenFuel = isNonEmptyString(fuelItemId)
      ? fuelItemId.trim()
      : recipe.requiredFuelIds[0];
    const chosenFlux = isNonEmptyString(fluxItemId)
      ? fluxItemId.trim()
      : recipe.requiredFluxId;

    const consumed = [
      { itemId: chosenFuel, quantity: 1 },
      { itemId: chosenFlux, quantity: 1 },
    ];
    for (const [concId, reqQty] of Object.entries(recipe.requiredConcentrates)) {
      const rawId = concId.replace(/^concentrated_/, '');
      const inputId =
        useRawOres || (!this._inventory.hasItem(actorId, concId, reqQty) && this._inventory.hasItem(actorId, rawId, reqQty))
          ? rawId
          : concId;
      consumed.push({ itemId: inputId, quantity: reqQty });
    }

    const thermalOk =
      effectiveTempC >= zone.minTempC &&
      effectiveTempC <= zone.maxTempC &&
      recipe.requiredFuelIds.includes(chosenFuel) &&
      chosenFlux === recipe.requiredFluxId &&
      request.craftSucceeded !== false;

    return this._commitCoordinated({
      commandId,
      actorId,
      stationId: furnace.facilityId,
      domain: 'metallurgy',
      recipeId: recipe.id,
      consumed,
      produced: thermalOk ? [{ itemId: recipe.outputItemId, quantity: recipe.outputQty }] : [],
      tool,
      toolDurabilityCost,
      craftFeeCp: feeParsed.feeCp,
      elapsedGameSeconds: 90,
      expectedStationRevision,
      craftSucceeded: thermalOk,
      consumeOnFailure,
      reason: thermalOk
        ? `Smelted and cast ${recipe.id} x${recipe.outputQty}`
        : `Smelting failed due to thermal or flux mismatch; zero output produced`,
      onBeforeFreezeSuccess: () => {
        furnace.currentTempC = 320;
        return {
          castingId: recipe.id,
          outputItemId: recipe.outputItemId,
          outputQty: recipe.outputQty,
        };
      },
      suppressBusPublish: options.suppressBusPublish === true,
    });
  }

  /**
   * Start a WorldClock-driven timed blast-furnace smelting job.
   * Atomically deducts ore/concentrates + fuel + flux + optional fee up front and records
   * an active job whose remainingSeconds ticks down via WorldClock.subscribe().
   */
  startSmeltJob(request = {}, options = {}) {
    this._assertNotDisposed();
    const {
      commandId,
      actorId = 'player',
      facilityId,
      stationId,
      actorPos,
      castingRecipeId,
      recipeId,
      fuelItemId,
      fluxItemId,
      durationSeconds = 120,
      useRawOres = false,
      expectedStationRevision,
    } = request;

    const targetId = isNonEmptyString(facilityId)
      ? facilityId.trim()
      : isNonEmptyString(stationId)
        ? stationId.trim()
        : '';
    const replayed = this._checkReplay(commandId);
    if (replayed) return replayed;

    const furnace = this._furnaces.get(targetId);
    if (!furnace) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.INVALID_STATION,
        stationId: targetId || 'missing_furnace',
        reason: `Smelting furnace "${targetId}" is not registered`,
      });
    }
    const rangeErr = this._checkFurnaceProximity(furnace, actorPos);
    if (rangeErr) return rangeErr;

    if (furnace.activeSmeltJob) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.INVALID_STATION,
        stationId: furnace.facilityId,
        reason: `Furnace "${furnace.facilityId}" already has an active smelt job (${furnace.activeSmeltJob.status})`,
        extra: { reasonCode: 'FURNACE_BUSY' },
      });
    }

    const targetRecipeId = isNonEmptyString(castingRecipeId)
      ? castingRecipeId.trim()
      : isNonEmptyString(recipeId)
        ? recipeId.trim()
        : '';
    const recipe = METALLURGY_CASTINGS_BY_ID[targetRecipeId];
    if (!recipe) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.INVALID_STATION,
        stationId: furnace.facilityId,
        recipeId: targetRecipeId || null,
        reason: `Unknown metallurgy casting recipe "${targetRecipeId}"`,
      });
    }

    const zone = FURNACE_THERMAL_ZONES[recipe.thermalZoneId];
    if (zone.targetTempC > furnace.maxTempC) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.INVALID_STATION,
        stationId: furnace.facilityId,
        recipeId: recipe.id,
        reason: `Recipe requires ${zone.targetTempC}C, exceeding furnace maxTempC ${furnace.maxTempC}C`,
      });
    }

    const feeParsed = this._resolveCraftFeeCp(request, 0);
    if (!feeParsed.ok) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.INVALID_STATION,
        stationId: furnace.facilityId,
        recipeId: recipe.id,
        reason: feeParsed.reason,
      });
    }

    const chosenFuel = isNonEmptyString(fuelItemId) ? fuelItemId.trim() : recipe.requiredFuelIds[0];
    const chosenFlux = isNonEmptyString(fluxItemId) ? fluxItemId.trim() : recipe.requiredFluxId;
    if (!recipe.requiredFuelIds.includes(chosenFuel) || chosenFlux !== recipe.requiredFluxId) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.INVALID_STATION,
        stationId: furnace.facilityId,
        recipeId: recipe.id,
        reason: 'Fuel or flux incompatible with casting recipe',
      });
    }

    const consumed = [
      { itemId: chosenFuel, quantity: 1 },
      { itemId: chosenFlux, quantity: 1 },
    ];
    for (const [concId, reqQty] of Object.entries(recipe.requiredConcentrates)) {
      const rawId = concId.replace(/^concentrated_/, '');
      const inputId =
        useRawOres || (!this._inventory.hasItem(actorId, concId, reqQty) && this._inventory.hasItem(actorId, rawId, reqQty))
          ? rawId
          : concId;
      consumed.push({ itemId: inputId, quantity: reqQty });
    }

    const totalSec = Math.max(1, Math.round(Number(durationSeconds) || 120));
    const startedAtSec = this._currentGameSeconds();

    return this._commitCoordinated({
      commandId,
      actorId,
      stationId: furnace.facilityId,
      domain: 'metallurgy',
      recipeId: recipe.id,
      consumed,
      produced: [],
      craftFeeCp: feeParsed.feeCp,
      elapsedGameSeconds: 0,
      expectedStationRevision,
      reason: `Started timed smelt job for ${recipe.id} (${totalSec}s)`,
      onBeforeFreezeSuccess: () => {
        furnace.currentTempC = zone.targetTempC;
        furnace.activeSmeltJob = {
          jobId: `smelt_${furnace.facilityId}_${startedAtSec}_${recipe.id}`,
          recipeId: recipe.id,
          actorId,
          outputItemId: recipe.outputItemId,
          outputQty: recipe.outputQty,
          startedAtGameSec: startedAtSec,
          totalDurationSec: totalSec,
          elapsedSec: 0,
          remainingSec: totalSec,
          status: 'smelting',
        };
        return {
          smeltJob: deepClonePlain(furnace.activeSmeltJob),
        };
      },
      suppressBusPublish: options.suppressBusPublish === true,
    });
  }

  /**
   * Collect finished ingots/vials from a completed timed smelt job.
   * If the actor's inventory is full (`INVENTORY_FULL`), the finished ingots remain
   * safely inside `furnace.activeSmeltJob` (`status: 'ready_to_collect'`) with 0 asset loss!
   */
  collectSmeltJob(request = {}, options = {}) {
    this._assertNotDisposed();
    const {
      commandId,
      actorId = 'player',
      facilityId,
      stationId,
      actorPos,
      expectedStationRevision,
    } = request;

    const targetId = isNonEmptyString(facilityId)
      ? facilityId.trim()
      : isNonEmptyString(stationId)
        ? stationId.trim()
        : '';
    const replayed = this._checkReplay(commandId);
    if (replayed) return replayed;

    const furnace = this._furnaces.get(targetId);
    if (!furnace || !furnace.activeSmeltJob) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.INVALID_STATION,
        stationId: targetId || 'missing_furnace',
        reason: `No active smelt job on furnace "${targetId}"`,
      });
    }
    const rangeErr = this._checkFurnaceProximity(furnace, actorPos);
    if (rangeErr) return rangeErr;

    const job = furnace.activeSmeltJob;
    if (job.status !== 'ready_to_collect' || job.remainingSec > 0) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.INVALID_STATION,
        stationId: furnace.facilityId,
        recipeId: job.recipeId,
        reason: `Smelt job is still in progress (${job.remainingSec}s remaining)`,
        extra: {
          reasonCode: 'SMELT_NOT_READY',
          remainingSec: job.remainingSec,
        },
      });
    }

    return this._commitCoordinated({
      commandId,
      actorId,
      stationId: furnace.facilityId,
      domain: 'metallurgy',
      recipeId: job.recipeId,
      consumed: [],
      produced: [{ itemId: job.outputItemId, quantity: job.outputQty }],
      elapsedGameSeconds: job.totalDurationSec,
      expectedStationRevision,
      reason: `Collected smelted ${job.outputItemId} x${job.outputQty}`,
      onBeforeFreezeSuccess: () => {
        const collectedJobId = job.jobId;
        furnace.activeSmeltJob = null;
        furnace.currentTempC = 320;
        return {
          collectedJobId,
        };
      },
      suppressBusPublish: options.suppressBusPublish === true,
    });
  }

  /* ==========================================================================
   * 3. Blacksmith Anvil Forging (Ingots + Fee + Hammer Durability -> Gear)
   * ======================================================================== */

  registerAnvilStation(stationId, options = {}) {
    this._assertNotDisposed();
    if (!isNonEmptyString(stationId)) {
      throw new TypeError('registerAnvilStation requires a non-empty stationId');
    }
    const cleanId = stationId.trim();
    const anvil = {
      stationId: cleanId,
      position: options.position
        ? {
            x: Number(options.position.x) || 0,
            y: Number(options.position.y) || 0,
            z: Number(options.position.z) || 0,
          }
        : null,
      sceneId: isNonEmptyString(options.sceneId) ? options.sceneId.trim() : null,
    };
    this._anvils.set(cleanId, anvil);
    const existingSt = this._production.getStation(cleanId);
    this._production.registerStation(cleanId, {
      domain: 'crafting',
      revision: isNonNegativeInteger(options.revision)
        ? options.revision
        : existingSt
          ? existingSt.revision
          : 0,
      sceneId: anvil.sceneId,
    });
    return deepFreeze({
      ...deepClonePlain(anvil),
      stationRevision: this._getStationRevision(cleanId),
    });
  }

  registerAnvilRecipe(recipeSpec) {
    this._assertNotDisposed();
    if (!isPlainObject(recipeSpec) || !isNonEmptyString(recipeSpec.id)) {
      throw new TypeError('registerAnvilRecipe requires a recipe object with non-empty id');
    }
    const frozen = deepFreeze(deepClonePlain(recipeSpec));
    this._anvilRecipes.set(recipeSpec.id.trim(), frozen);
    return frozen;
  }

  forgeAtAnvil(request = {}, options = {}) {
    this._assertNotDisposed();
    const {
      commandId,
      actorId = 'player',
      stationId = 'anvil_default',
      actorPos,
      recipeId,
      quantity = 1,
      consumed,
      produced,
      tool,
      toolDurabilityCost,
      craftSucceeded = true,
      consumeOnFailure = false,
      cancelled = false,
      signal,
      activeSceneId,
      expectedStationRevision,
    } = request;

    const cleanStationId = isNonEmptyString(stationId) ? stationId.trim() : 'anvil_default';
    const replayed = this._checkReplay(commandId);
    if (replayed) return replayed;

    let anvil = this._anvils.get(cleanStationId);
    if (!anvil) {
      this.registerAnvilStation(cleanStationId);
      anvil = this._anvils.get(cleanStationId);
    }

    if (cancelled === true || (signal && signal.aborted === true)) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.CANCELLED,
        stationId: cleanStationId,
        recipeId,
        reason: 'Anvil forging cancelled; zero items granted',
      });
    }

    if (anvil.position && actorPos) {
      const d = dist3D(actorPos, anvil.position);
      if (d > MAX_FACILITY_INTERACTION_DISTANCE_M) {
        return this._makeFailure({
          code: PRODUCTION_ERROR_CODES.INVALID_STATION,
          stationId: cleanStationId,
          recipeId,
          reason: `Actor is ${d.toFixed(2)}m from anvil (max ${MAX_FACILITY_INTERACTION_DISTANCE_M}m)`,
          extra: { reasonCode: 'NOT_AT_ANVIL' },
        });
      }
    }

    const batchQty = Math.max(1, quantity | 0);
    const recipe = isNonEmptyString(recipeId) ? this._anvilRecipes.get(recipeId.trim()) ?? null : null;
    if (isNonEmptyString(recipeId) && !recipe && consumed === undefined && produced === undefined) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.INVALID_STATION,
        stationId: cleanStationId,
        recipeId,
        reason: `Unknown anvil forging recipe "${recipeId}"`,
      });
    }

    const defaultFeeCp = recipe ? (recipe.craftFeeCp || 0) * batchQty : 0;
    const feeParsed = this._resolveCraftFeeCp(request, defaultFeeCp);
    if (!feeParsed.ok) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.INVALID_STATION,
        stationId: cleanStationId,
        recipeId,
        reason: feeParsed.reason,
      });
    }

    const effectiveConsumed =
      consumed !== undefined
        ? consumed
        : recipe
          ? recipe.inputs.map((it) => ({ itemId: it.itemId, quantity: it.quantity * batchQty }))
          : [];
    const effectiveProduced =
      produced !== undefined
        ? produced
        : recipe
          ? recipe.outputs.map((it) => ({ itemId: it.itemId, quantity: it.quantity * batchQty }))
          : [];

    const effectiveTool =
      tool !== undefined
        ? tool
        : recipe && recipe.toolItemId
          ? { itemId: recipe.toolItemId }
          : undefined;
    const effectiveToolCost =
      toolDurabilityCost !== undefined
        ? toolDurabilityCost
        : recipe
          ? (recipe.toolDurabilityCost || 0) * batchQty
          : 0;
    const elapsedSec =
      typeof request.elapsedGameSeconds === 'number'
        ? request.elapsedGameSeconds
        : recipe
          ? (recipe.elapsedGameSeconds || 120) * batchQty
          : 120 * batchQty;

    return this._commitCoordinated({
      commandId,
      actorId,
      stationId: cleanStationId,
      domain: 'crafting',
      recipeId: recipe ? recipe.id : recipeId || null,
      consumed: effectiveConsumed,
      produced: craftSucceeded !== false ? effectiveProduced : [],
      tool: effectiveTool,
      toolDurabilityCost: effectiveToolCost,
      craftFeeCp: feeParsed.feeCp,
      elapsedGameSeconds: elapsedSec,
      expectedStationRevision,
      craftSucceeded: craftSucceeded !== false,
      consumeOnFailure,
      activeSceneId,
      reason:
        craftSucceeded !== false
          ? `Forged ${recipe ? recipe.id : recipeId || 'custom_anvil_work'} at ${cleanStationId}`
          : 'Anvil quench failed; zero items produced',
      suppressBusPublish: options.suppressBusPublish === true,
    });
  }

  /* ==========================================================================
   * 4. Alchemy Crucible / Retort Brewing & 36 Garment Dyes
   * ======================================================================== */

  registerAlchemyBench(benchId, facilityType = 'city_apothecary_shop', options = {}) {
    this._assertNotDisposed();
    if (!isNonEmptyString(benchId)) {
      throw new TypeError('registerAlchemyBench requires a non-empty benchId');
    }
    const typeSpec = ALCHEMY_FACILITY_TYPES[facilityType];
    if (!typeSpec) {
      throw new Error(`Unknown alchemy facilityType: ${String(facilityType)}`);
    }
    const cleanId = benchId.trim();
    const bench = {
      benchId: cleanId,
      facilityType: typeSpec.id,
      position: options.position
        ? {
            x: Number(options.position.x) || 0,
            y: Number(options.position.y) || 0,
            z: Number(options.position.z) || 0,
          }
        : null,
      sortedTray: isPlainObject(options.sortedTray) ? deepClonePlain(options.sortedTray) : {},
      processedPowders: isPlainObject(options.processedPowders)
        ? deepClonePlain(options.processedPowders)
        : {},
      sceneId: isNonEmptyString(options.sceneId) ? options.sceneId.trim() : null,
    };
    this._alchemyBenches.set(cleanId, bench);
    const existingSt = this._production.getStation(cleanId);
    this._production.registerStation(cleanId, {
      domain: 'alchemy',
      revision: isNonNegativeInteger(options.revision)
        ? options.revision
        : existingSt
          ? existingSt.revision
          : 0,
      sceneId: bench.sceneId,
    });
    return this.getAlchemyBenchState(cleanId);
  }

  getAlchemyBenchState(benchId) {
    const b = this._alchemyBenches.get(benchId);
    if (!b) return null;
    return deepFreeze({
      ...deepClonePlain(b),
      stationRevision: this._getStationRevision(b.benchId),
    });
  }

  _checkBenchProximity(bench, actorPos) {
    if (!bench.position || !actorPos) return null;
    const d = dist3D(actorPos, bench.position);
    if (d > MAX_FACILITY_INTERACTION_DISTANCE_M) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.INVALID_STATION,
        stationId: bench.benchId,
        reason: `Actor is ${d.toFixed(2)}m from alchemy bench (max ${MAX_FACILITY_INTERACTION_DISTANCE_M}m)`,
        extra: { reasonCode: 'NOT_AT_ALCHEMY_BENCH', distanceM: Number(d.toFixed(2)) },
      });
    }
    return null;
  }

  sortReagentsOntoBench(request = {}, options = {}) {
    this._assertNotDisposed();
    const {
      commandId,
      actorId = 'player',
      benchId,
      stationId,
      actorPos,
      reagentCounts = {},
      expectedStationRevision,
    } = request;

    const targetId = isNonEmptyString(benchId)
      ? benchId.trim()
      : isNonEmptyString(stationId)
        ? stationId.trim()
        : '';
    const replayed = this._checkReplay(commandId);
    if (replayed) return replayed;

    const bench = this._alchemyBenches.get(targetId);
    if (!bench) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.INVALID_STATION,
        stationId: targetId || 'missing_bench',
        reason: `Alchemy bench "${targetId}" is not registered`,
      });
    }
    const rangeErr = this._checkBenchProximity(bench, actorPos);
    if (rangeErr) return rangeErr;

    const consumed = [];
    const delta = {};
    for (const [rId, rawQty] of Object.entries(reagentCounts || {})) {
      const q = Math.max(1, rawQty | 0);
      consumed.push({ itemId: rId, quantity: q });
      delta[rId] = (delta[rId] || 0) + q;
    }

    return this._commitCoordinated({
      commandId,
      actorId,
      stationId: bench.benchId,
      domain: 'alchemy',
      recipeId: 'alchemy_sort_tray',
      consumed,
      produced: [],
      elapsedGameSeconds: 10,
      expectedStationRevision,
      reason: `Sorted raw reagents onto bench ${bench.benchId}`,
      onBeforeFreezeSuccess: () => {
        for (const [rId, q] of Object.entries(delta)) {
          bench.sortedTray[rId] = (bench.sortedTray[rId] || 0) + q;
        }
        return { sortedTray: deepClonePlain(bench.sortedTray) };
      },
      suppressBusPublish: options.suppressBusPublish === true,
    });
  }

  grindReagentsInMortar(request = {}, options = {}) {
    this._assertNotDisposed();
    const {
      commandId,
      actorId = 'player',
      benchId,
      stationId,
      actorPos,
      reagentId,
      method = 'mortar_grind',
      quantity = 1,
      expectedStationRevision,
    } = request;

    const targetId = isNonEmptyString(benchId)
      ? benchId.trim()
      : isNonEmptyString(stationId)
        ? stationId.trim()
        : '';
    const replayed = this._checkReplay(commandId);
    if (replayed) return replayed;

    const bench = this._alchemyBenches.get(targetId);
    if (!bench) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.INVALID_STATION,
        stationId: targetId || 'missing_bench',
        reason: `Alchemy bench "${targetId}" is not registered`,
      });
    }
    const rangeErr = this._checkBenchProximity(bench, actorPos);
    if (rangeErr) return rangeErr;

    const count = Math.max(1, quantity | 0);
    if (!isNonEmptyString(reagentId) || (bench.sortedTray[reagentId] || 0) < count) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.MISSING_MATERIALS,
        stationId: bench.benchId,
        reason: `Reagent "${String(reagentId)}" is not sorted on bench tray`,
        extra: { reasonCode: 'REAGENT_NOT_SORTED_ON_TRAY' },
      });
    }

    const prefix = method === 'gentle_dry' ? 'dried_' : 'ground_';
    const processedKey = `${prefix}${reagentId.trim()}`;

    return this._commitCoordinated({
      commandId,
      actorId,
      stationId: bench.benchId,
      domain: 'alchemy',
      recipeId: `alchemy_prep:${processedKey}`,
      consumed: [],
      produced: [],
      elapsedGameSeconds: 12 * count,
      expectedStationRevision,
      reason: `Prepared ${processedKey} x${count} on ${bench.benchId}`,
      onBeforeFreezeSuccess: () => {
        bench.sortedTray[reagentId] -= count;
        if (bench.sortedTray[reagentId] <= 0) delete bench.sortedTray[reagentId];
        bench.processedPowders[processedKey] = (bench.processedPowders[processedKey] || 0) + count;
        return {
          processedKey,
          processedPowders: deepClonePlain(bench.processedPowders),
        };
      },
      suppressBusPublish: options.suppressBusPublish === true,
    });
  }

  /**
   * One-shot or tray-backed atomic alchemy brewing / 36-garment-dye distillation.
   * - Validates solvent compatibility, empty vessel (glass vial / ceramic dye jar),
   *   reagents (either already ground in `bench.processedPowders` or deducted directly
   *   from actor inventory in one atomic commit), and optional fee.
   * - On thermal/solvent failure (`craftSucceeded: false` or mismatched solvent when
   *   `consumeOnFailure: true`), produces STRICTLY `[]` (0 fallback potions/ores).
   * - On `INVENTORY_FULL`, rolls back 100% of reagents, solvent, vessel, fee, and bench powders.
   */
  brewAtAlchemyBench(request = {}, options = {}) {
    this._assertNotDisposed();
    const {
      commandId,
      actorId = 'player',
      benchId,
      stationId,
      actorPos,
      recipeId,
      chosenSolventId,
      rawReagents,
      tool,
      toolDurabilityCost = 0,
      consumeOnFailure = false,
      cancelled = false,
      signal,
      activeSceneId,
      expectedStationRevision,
    } = request;

    const targetId = isNonEmptyString(benchId)
      ? benchId.trim()
      : isNonEmptyString(stationId)
        ? stationId.trim()
        : 'alchemy_bench_default';
    const replayed = this._checkReplay(commandId);
    if (replayed) return replayed;

    let bench = this._alchemyBenches.get(targetId);
    if (!bench) {
      this.registerAlchemyBench(targetId, 'city_apothecary_shop');
      bench = this._alchemyBenches.get(targetId);
    }

    if (cancelled === true || (signal && signal.aborted === true)) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.CANCELLED,
        stationId: bench.benchId,
        recipeId,
        reason: 'Alchemy distillation cancelled; zero potions or dyes granted',
      });
    }

    const rangeErr = this._checkBenchProximity(bench, actorPos);
    if (rangeErr) return rangeErr;

    const recipe = resolveDyeOrAlchemyRecipe(recipeId);
    if (!recipe) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.INVALID_STATION,
        stationId: bench.benchId,
        recipeId,
        reason: `Unknown alchemy or dye recipe "${String(recipeId)}"`,
        extra: { reasonCode: 'UNKNOWN_ALCHEMY_RECIPE' },
      });
    }

    const feeParsed = this._resolveCraftFeeCp(request, 0);
    if (!feeParsed.ok) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.INVALID_STATION,
        stationId: bench.benchId,
        recipeId: recipe.id,
        reason: feeParsed.reason,
      });
    }

    const effectiveSolventId = isNonEmptyString(chosenSolventId)
      ? chosenSolventId.trim()
      : recipe.solventId;
    const allowsBeeswaxMordant =
      effectiveSolventId === 'solvent_beeswax_salve_base' &&
      (recipe.category === 'garment_dye' || recipe.id === 'potion_nightvision_glow_eyedrops');
    const solventMatches = effectiveSolventId === recipe.solventId || allowsBeeswaxMordant;

    if (!solventMatches && !consumeOnFailure) {
      return this._makeFailure({
        code: PRODUCTION_ERROR_CODES.CRAFT_FAILED,
        stationId: bench.benchId,
        recipeId: recipe.id,
        reason: `Solvent "${effectiveSolventId}" incompatible with recipe "${recipe.id}" (requires "${recipe.solventId}")`,
        extra: { reasonCode: 'SOLVENT_MISMATCH' },
      });
    }

    // Resolve solvent item in inventory (allowing raw golden beeswax melting when salve base is used)
    let solventItemToConsume = effectiveSolventId;
    if (
      effectiveSolventId === 'solvent_beeswax_salve_base' &&
      !this._inventory.hasItem(actorId, 'solvent_beeswax_salve_base', 1)
    ) {
      if (this._inventory.hasItem(actorId, 'pure_golden_beeswax', 1)) {
        solventItemToConsume = 'pure_golden_beeswax';
      } else if (this._inventory.hasItem(actorId, 'fauna_honeybee_beeswax', 1)) {
        solventItemToConsume = 'fauna_honeybee_beeswax';
      }
    }

    // Resolve empty vessel (garment dyes also accept empty_glass_vial if ceramic_dye_jar is absent)
    let vesselToConsume = recipe.vesselItemId;
    if (
      recipe.category === 'garment_dye' &&
      !this._inventory.hasItem(actorId, recipe.vesselItemId, 1) &&
      this._inventory.hasItem(actorId, 'empty_glass_vial', 1)
    ) {
      vesselToConsume = 'empty_glass_vial';
    }

    const consumed = [
      { itemId: solventItemToConsume, quantity: 1 },
      { itemId: vesselToConsume, quantity: 1 },
    ];

    const prefix = recipe.processMethod === 'gentle_dry' ? 'dried_' : 'ground_';
    const reagentList =
      Array.isArray(rawReagents) && rawReagents.length > 0 ? rawReagents : recipe.rawReagents;
    const powderDeductions = {};
    const tempPowders = { ...bench.processedPowders };

    for (const rId of reagentList) {
      const powderKey = `${prefix}${rId}`;
      if ((tempPowders[powderKey] || 0) >= 1) {
        tempPowders[powderKey] -= 1;
        powderDeductions[powderKey] = (powderDeductions[powderKey] || 0) + 1;
      } else {
        consumed.push({ itemId: rId, quantity: 1 });
      }
    }

    const craftSucceeded = solventMatches && request.craftSucceeded !== false;

    return this._commitCoordinated({
      commandId,
      actorId,
      stationId: bench.benchId,
      domain: 'alchemy',
      recipeId: recipe.id,
      consumed,
      produced: craftSucceeded ? [{ itemId: recipe.id, quantity: recipe.outputQty }] : [],
      tool,
      toolDurabilityCost,
      craftFeeCp: feeParsed.feeCp,
      elapsedGameSeconds: 60,
      expectedStationRevision,
      craftSucceeded,
      consumeOnFailure,
      activeSceneId,
      reason: craftSucceeded
        ? `Distilled ${recipe.id} x${recipe.outputQty} at ${bench.benchId}`
        : `Alchemy distillation failed; zero output produced`,
      onBeforeFreezeConsumedFailure: () => {
        for (const [pk, pq] of Object.entries(powderDeductions)) {
          bench.processedPowders[pk] = (bench.processedPowders[pk] || 0) - pq;
          if (bench.processedPowders[pk] <= 0) delete bench.processedPowders[pk];
        }
      },
      onBeforeFreezeSuccess: () => {
        for (const [pk, pq] of Object.entries(powderDeductions)) {
          bench.processedPowders[pk] = (bench.processedPowders[pk] || 0) - pq;
          if (bench.processedPowders[pk] <= 0) delete bench.processedPowders[pk];
        }
        return {
          category: recipe.category,
          vesselUsedId: vesselToConsume,
          solventUsedId: effectiveSolventId,
          colorHex: recipe.colorHex || null,
        };
      },
      suppressBusPublish: options.suppressBusPublish === true,
    });
  }

  /* ==========================================================================
   * 5. WorldClock Time Progression & Persistence (serialize / hydrate / restore)
   * ======================================================================== */

  /**
   * Advance mineral vein regeneration timers and active blast-furnace smelt jobs
   * using WorldClock game seconds (`TimeInterval` or numeric `elapsedSec`).
   */
  advanceGameTime(intervalOrSeconds) {
    this._assertNotDisposed();
    let elapsedSec = 0;
    if (typeof intervalOrSeconds === 'number') {
      elapsedSec = Math.max(0, intervalOrSeconds);
      this._totalClockSeconds += elapsedSec;
    } else if (isPlainObject(intervalOrSeconds)) {
      elapsedSec = Math.max(0, Number(intervalOrSeconds.elapsedSec) || 0);
      if (typeof intervalOrSeconds.toSec === 'number') {
        this._totalClockSeconds = intervalOrSeconds.toSec;
      } else {
        this._totalClockSeconds += elapsedSec;
      }
    }

    if (elapsedSec <= 0) {
      return { regeneratedVeins: [], completedSmeltJobs: [] };
    }

    const regeneratedVeins = [];
    for (const vein of this._veins.values()) {
      if (vein.stage !== VEIN_DEPLETION_STAGES.DEPLETED_BEDROCK) continue;
      vein.regenRemainingSeconds = Math.max(0, vein.regenRemainingSeconds - elapsedSec);
      if (vein.regenRemainingSeconds <= 0) {
        vein.regenRemainingSeconds = 0;
        vein.stage = VEIN_DEPLETION_STAGES.INTACT_FULL;
        vein.strikeProgress = 0;
        const rev = this._bumpStationRevision(vein.nodeId, 'mining');
        regeneratedVeins.push({ nodeId: vein.nodeId, veinId: vein.veinId, stationRevision: rev });
      }
    }

    const completedSmeltJobs = [];
    for (const furnace of this._furnaces.values()) {
      const job = furnace.activeSmeltJob;
      if (!job || job.status !== 'smelting') continue;
      job.elapsedSec = Math.min(job.totalDurationSec, job.elapsedSec + elapsedSec);
      job.remainingSec = Math.max(0, job.totalDurationSec - job.elapsedSec);
      if (job.remainingSec <= 0) {
        job.remainingSec = 0;
        job.status = 'ready_to_collect';
        const rev = this._bumpStationRevision(furnace.facilityId, 'metallurgy');
        completedSmeltJobs.push({
          facilityId: furnace.facilityId,
          jobId: job.jobId,
          recipeId: job.recipeId,
          outputItemId: job.outputItemId,
          outputQty: job.outputQty,
          stationRevision: rev,
        });
      }
    }

    if (this._eventBus && !this._eventBus.disposed) {
      for (const rv of regeneratedVeins) {
        const seq = this._nextEventSequence();
        const ev = deepFreeze({
          eventId: `evt_vein_regen_${rv.nodeId}_${rv.stationRevision}_${seq}`,
          type: 'crafting.vein_regenerated',
          category: 'world',
          sessionId: this._sessionId,
          sequence: seq,
          revision: rv.stationRevision,
          timestampMs: Date.now(),
          payload: rv,
        });
        if (validateDomainEvent(ev).ok) {
          this._eventBus.publish(ev);
        }
      }
      for (const sj of completedSmeltJobs) {
        const seq = this._nextEventSequence();
        const ev = deepFreeze({
          eventId: `evt_smelt_ready_${sj.facilityId}_${sj.stationRevision}_${seq}`,
          type: 'crafting.smelt_ready',
          category: 'inventory',
          sessionId: this._sessionId,
          sequence: seq,
          revision: sj.stationRevision,
          timestampMs: Date.now(),
          payload: sj,
        });
        if (validateDomainEvent(ev).ok) {
          this._eventBus.publish(ev);
        }
      }
    }

    return { regeneratedVeins, completedSmeltJobs };
  }

  serialize() {
    const snapshot = {
      schemaVersion: 1,
      contractVersion: CONTRACT_VERSION,
      sessionId: this._sessionId,
      totalClockSeconds: this._currentGameSeconds(),
      internalCmdSeq: this._internalCmdSeq,
      veins: Array.from(this._veins.values())
        .sort((a, b) => a.nodeId.localeCompare(b.nodeId))
        .map((v) => deepClonePlain(v)),
      furnaces: Array.from(this._furnaces.values())
        .sort((a, b) => a.facilityId.localeCompare(b.facilityId))
        .map((f) => deepClonePlain(f)),
      anvils: Array.from(this._anvils.values())
        .sort((a, b) => a.stationId.localeCompare(b.stationId))
        .map((a) => deepClonePlain(a)),
      alchemyBenches: Array.from(this._alchemyBenches.values())
        .sort((a, b) => a.benchId.localeCompare(b.benchId))
        .map((b) => deepClonePlain(b)),
      production: this._production.serialize(),
      receipts: Array.from(this._receipts.entries()).map(([commandId, res]) => ({
        commandId,
        result: deepClonePlain(res),
      })),
    };

    const hygiene = validateTextHygiene(snapshot, 'craftingTransactionServiceSnapshot');
    if (!hygiene.ok) {
      throw new Error(`CraftingStationTransactionService.serialize hygiene violation: ${hygiene.errors[0].message}`);
    }
    return snapshot;
  }

  hydrate(snapshot) {
    this._assertNotDisposed();
    if (!isPlainObject(snapshot)) {
      throw new TypeError('CraftingStationTransactionService.hydrate requires a snapshot object');
    }

    if (isPlainObject(snapshot.production)) {
      this._production.restore(snapshot.production);
    }

    this._veins.clear();
    if (Array.isArray(snapshot.veins)) {
      for (const v of snapshot.veins) {
        if (isPlainObject(v) && isNonEmptyString(v.nodeId)) {
          this._veins.set(v.nodeId, deepClonePlain(v));
        }
      }
    }

    this._furnaces.clear();
    if (Array.isArray(snapshot.furnaces)) {
      for (const f of snapshot.furnaces) {
        if (isPlainObject(f) && isNonEmptyString(f.facilityId)) {
          this._furnaces.set(f.facilityId, deepClonePlain(f));
        }
      }
    }

    this._anvils.clear();
    if (Array.isArray(snapshot.anvils)) {
      for (const a of snapshot.anvils) {
        if (isPlainObject(a) && isNonEmptyString(a.stationId)) {
          this._anvils.set(a.stationId, deepClonePlain(a));
        }
      }
    }

    this._alchemyBenches.clear();
    if (Array.isArray(snapshot.alchemyBenches)) {
      for (const b of snapshot.alchemyBenches) {
        if (isPlainObject(b) && isNonEmptyString(b.benchId)) {
          this._alchemyBenches.set(b.benchId, deepClonePlain(b));
        }
      }
    }

    this._receipts.clear();
    if (Array.isArray(snapshot.receipts)) {
      for (const rec of snapshot.receipts) {
        if (isPlainObject(rec) && isNonEmptyString(rec.commandId) && isPlainObject(rec.result)) {
          this._receipts.set(rec.commandId, deepFreeze(deepClonePlain(rec.result)));
        }
      }
    }

    if (typeof snapshot.totalClockSeconds === 'number' && snapshot.totalClockSeconds >= 0) {
      this._totalClockSeconds = snapshot.totalClockSeconds;
    }
    if (isNonNegativeInteger(snapshot.internalCmdSeq) && snapshot.internalCmdSeq > 0) {
      this._internalCmdSeq = snapshot.internalCmdSeq;
    }
    if (isNonEmptyString(snapshot.sessionId)) {
      this._sessionId = snapshot.sessionId;
    }
  }

  restore(snapshot) {
    return this.hydrate(snapshot);
  }

  _assertNotDisposed() {
    if (this._disposed) {
      throw new Error('CraftingStationTransactionService has been disposed');
    }
  }

  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    if (this._clockUnsubscribe) {
      this._clockUnsubscribe();
      this._clockUnsubscribe = null;
    }
    this._clock = null;
    this._eventBus = null;
  }
}

export function createCraftingStationTransactionService(options = {}) {
  return new CraftingStationTransactionService(options);
}
