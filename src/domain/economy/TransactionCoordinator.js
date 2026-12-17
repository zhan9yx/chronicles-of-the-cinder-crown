/**
 * @file src/domain/economy/TransactionCoordinator.js
 * Cross-domain two-phase atomic transaction coordinator uniting EconomyLedger,
 * InventoryService, EquipmentService, ProductionService, and CommandBus
 * (contractVersion = 1).
 *
 * Remediates:
 * - Audit 3.5.3.A (Dining table triple-plating & dual-balance split):
 *   purchaseMeal(PurchaseMealCommand) -> PurchaseMealResult executes one atomic
 *   debit, produces one deterministic servingIds set, publishes one DomainEvent,
 *   forbids silent 12-GP fallback pricing, and resolves 100 duplicate commandId
 *   submissions idempotently into a single settlement.
 * - Audit 3.5.3.B (Auction 9999 - 520 = 9479 vs 80-GP fallback & missing item):
 *   settleAuction() locks the lot, debits exact finalPriceGp (zero 80-GP fallback),
 *   and transfers item ownership into winner's InventoryService atomically; if bag
 *   is full, funds are insufficient, or revision conflicts, everything rolls back
 *   with zero deduction.
 * - Shop buy/sell bilateral atomicity (executeTrade): zero item loss and zero money
 *   drift when either party lacks funds, stock, or inventory capacity.
 */

import {
  CONTRACT_VERSION,
  validateCommandResult,
  validateTextHygiene,
} from '../../contracts/validators.js';
import {
  cpToGp,
  deepClonePlain,
  deepFreeze,
  gpToCp,
  sanitizeHygieneText,
} from './EconomyLedger.js';
import { toItemAmounts } from '../inventory/InventoryService.js';

export const ECONOMY_COMMAND_TYPES = Object.freeze({
  TRANSACT: 'economy.transact',
  TRADE: 'economy.trade',
  PURCHASE_MEAL: 'economy.purchase_meal',
  SETTLE_AUCTION: 'economy.settle_auction',
  PRODUCE: 'economy.produce',
  INVENTORY_TRANSFER: 'inventory.transfer',
  EQUIPMENT_EQUIP: 'equipment.equip',
  EQUIPMENT_UNEQUIP: 'equipment.unequip',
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

function computeDistance3D(a, b) {
  const dx = a.x - b.x;
  const dy = (a.y ?? 0) - (b.y ?? 0);
  const dz = a.z - b.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

function parseExactPositivePriceCp(priceGp, priceCp, allowZero = false) {
  const hasGp = priceGp !== undefined;
  const hasCp = priceCp !== undefined;
  if (!hasGp && !hasCp) {
    return { ok: false, reason: 'Missing price amount' };
  }
  let resolvedCp = null;
  if (hasCp) {
    if (typeof priceCp !== 'number' || !Number.isInteger(priceCp) || !Number.isSafeInteger(priceCp)) {
      return { ok: false, reason: 'Price in cp must be a safe integer' };
    }
    resolvedCp = priceCp;
  }
  if (hasGp) {
    const conv = gpToCp(priceGp);
    if (conv === null) {
      return { ok: false, reason: 'Price in gp must be a finite number with at most 0.01 gp precision' };
    }
    if (resolvedCp !== null && resolvedCp !== conv) {
      return { ok: false, reason: 'Mismatch between gp and cp price fields (1 gp = 100 cp)' };
    }
    resolvedCp = conv;
  }
  if (resolvedCp === null || resolvedCp < 0 || (!allowZero && resolvedCp === 0)) {
    return { ok: false, reason: 'Price amount must be strictly positive' };
  }
  return { ok: true, cp: resolvedCp };
}

export class TransactionCoordinator {
  /**
   * @param {object} options
   * @param {import('./EconomyLedger.js').EconomyLedger} options.economyLedger
   * @param {import('../inventory/InventoryService.js').InventoryService} options.inventoryService
   * @param {import('../inventory/EquipmentService.js').EquipmentService | null} [options.equipmentService=null]
   * @param {import('./ProductionService.js').ProductionService | null} [options.productionService=null]
   * @param {import('../../core/EventBus.js').EventBus | null} [options.eventBus=null]
   * @param {import('../../core/CommandBus.js').CommandBus | null} [options.commandBus=null]
   * @param {Record<string, object>} [options.menuCatalog]
   * @param {string} [options.sessionId='default']
   */
  constructor(options = {}) {
    if (!options.economyLedger || typeof options.economyLedger.transact !== 'function') {
      throw new TypeError('TransactionCoordinator requires an EconomyLedger instance');
    }
    if (!options.inventoryService || typeof options.inventoryService.transfer !== 'function') {
      throw new TypeError('TransactionCoordinator requires an InventoryService instance');
    }

    this._ledger = options.economyLedger;
    this._inventory = options.inventoryService;
    this._equipment = options.equipmentService ?? null;
    this._production = options.productionService ?? null;
    this._eventBus = options.eventBus ?? this._ledger._eventBus ?? null;
    this._sessionId = isNonEmptyString(options.sessionId)
      ? options.sessionId
      : (this._ledger.sessionId ?? 'default');

    /**
     * Registered menu recipes: recipeId -> { recipeId, unitPriceCp, stock, grantToInventory, itemId, maxRangeM }
     * @type {Map<string, object>}
     */
    this._menuRecipes = new Map();

    /**
     * Registered dining tables: tableId -> { tableId, position, maxRangeM, merchantId, servings: Array<object> }
     * @type {Map<string, object>}
     */
    this._diningTables = new Map();

    /**
     * Registered auction lots:
     * lotId -> { lotId, item, sellerId, reservePriceCp, eligibleBidders, escrowed, status, winnerId, finalPriceCp, settledByCommandId, transactionId }
     * @type {Map<string, object>}
     */
    this._auctionLots = new Map();

    /** @type {Map<string, Readonly<object>>} */
    this._tradeReceipts = new Map();
    /** @type {Map<string, { mealResult: Readonly<object>, events: ReadonlyArray<object>, committedRevision: number }>} */
    this._mealReceipts = new Map();
    /** @type {Map<string, Readonly<object>>} */
    this._auctionReceipts = new Map();

    /** @type {Array<() => void>} */
    this._unregisters = [];
    this._deferredPublishStack = [];
    this._disposed = false;

    if (isPlainObject(options.menuCatalog)) {
      for (const [recipeId, def] of Object.entries(options.menuCatalog)) {
        this.registerMenuRecipe(recipeId, def);
      }
    }

    if (options.commandBus) {
      this.registerWithCommandBus(options.commandBus);
    }
  }

  get ledger() {
    return this._ledger;
  }

  get inventory() {
    return this._inventory;
  }

  get disposed() {
    return this._disposed;
  }

  /**
   * Register an authoritative tavern/restaurant menu recipe with exact pricing.
   * Eliminates legacy hardcoded 12-GP fallback bugs.
   */
  registerMenuRecipe(recipeId, config = {}) {
    this._assertNotDisposed();
    if (!isNonEmptyString(recipeId)) {
      throw new TypeError('registerMenuRecipe requires a non-empty recipeId');
    }
    const parsedPrice =
      typeof config === 'number'
        ? parseExactPositivePriceCp(config, undefined, false)
        : parseExactPositivePriceCp(
            config.priceGp ?? config.unitPriceGp,
            config.priceCp ?? config.unitPriceCp,
            false
          );
    if (!parsedPrice.ok) {
      throw new RangeError(`Invalid menu price for "${recipeId}": ${parsedPrice.reason}`);
    }

    const def = isPlainObject(config) ? config : {};
    const rec = {
      recipeId: recipeId.trim(),
      unitPriceCp: parsedPrice.cp,
      stock:
        def.stock === null || def.stock === undefined
          ? null
          : isNonNegativeInteger(def.stock)
            ? def.stock
            : null,
      grantToInventory: def.grantToInventory === true,
      itemId: isNonEmptyString(def.itemId) ? def.itemId.trim() : recipeId.trim(),
      maxRangeM:
        typeof def.maxRangeM === 'number' && Number.isFinite(def.maxRangeM) && def.maxRangeM > 0
          ? def.maxRangeM
          : null,
    };
    this._menuRecipes.set(rec.recipeId, rec);
    return deepFreeze({ ...rec, unitPriceGp: cpToGp(rec.unitPriceCp) });
  }

  /**
   * Register a dining table with optional 3D position and interaction radius (meters).
   */
  registerDiningTable(tableId, config = {}) {
    this._assertNotDisposed();
    if (!isNonEmptyString(tableId)) {
      throw new TypeError('registerDiningTable requires a non-empty tableId');
    }
    const existing = this._diningTables.get(tableId.trim());
    const rec = {
      tableId: tableId.trim(),
      position:
        isPlainObject(config.position) &&
        typeof config.position.x === 'number' &&
        typeof config.position.z === 'number'
          ? { x: config.position.x, y: config.position.y ?? 0, z: config.position.z }
          : null,
      maxRangeM:
        typeof config.maxRangeM === 'number' && Number.isFinite(config.maxRangeM) && config.maxRangeM > 0
          ? config.maxRangeM
          : 4.5,
      merchantId: isNonEmptyString(config.merchantId) ? config.merchantId.trim() : null,
      servings: existing ? existing.servings : [],
    };
    this._diningTables.set(rec.tableId, rec);
    return deepFreeze(deepClonePlain(rec));
  }

  getTableServings(tableId) {
    if (!isNonEmptyString(tableId)) return Object.freeze([]);
    const table = this._diningTables.get(tableId.trim());
    if (!table) return Object.freeze([]);
    return deepFreeze(deepClonePlain(table.servings));
  }

  /**
   * Register an auction lot prior to bidding/settlement.
   */
  registerAuctionLot(lotConfig) {
    this._assertNotDisposed();
    if (!isPlainObject(lotConfig) || !isNonEmptyString(lotConfig.lotId)) {
      throw new TypeError('registerAuctionLot requires an object with non-empty lotId');
    }
    if (!isPlainObject(lotConfig.item)) {
      throw new TypeError(`Auction lot "${lotConfig.lotId}" requires an item object`);
    }
    let reservePriceCp = 0;
    if (lotConfig.reservePriceGp !== undefined || lotConfig.reservePriceCp !== undefined) {
      const parsed = parseExactPositivePriceCp(
        lotConfig.reservePriceGp,
        lotConfig.reservePriceCp,
        true
      );
      if (!parsed.ok) {
        throw new RangeError(`Invalid reservePrice on lot "${lotConfig.lotId}": ${parsed.reason}`);
      }
      reservePriceCp = parsed.cp;
    }

    const rec = {
      lotId: lotConfig.lotId.trim(),
      item: deepClonePlain(lotConfig.item),
      sellerId: isNonEmptyString(lotConfig.sellerId) ? lotConfig.sellerId.trim() : null,
      reservePriceCp,
      eligibleBidders: Array.isArray(lotConfig.eligibleBidders)
        ? lotConfig.eligibleBidders.filter(isNonEmptyString).map((b) => b.trim())
        : null,
      escrowed: lotConfig.escrowed !== false,
      status: lotConfig.status === 'cancelled' || lotConfig.status === 'settled' ? lotConfig.status : 'open',
      winnerId: null,
      finalPriceCp: null,
      settledByCommandId: null,
      transactionId: null,
    };
    this._auctionLots.set(rec.lotId, rec);
    return deepFreeze(deepClonePlain(rec));
  }

  getAuctionLot(lotId) {
    if (!isNonEmptyString(lotId)) return null;
    const lot = this._auctionLots.get(lotId.trim());
    return lot ? deepFreeze(deepClonePlain(lot)) : null;
  }

  _makeTransactionFailure(commandId, actorId, code, reason) {
    const safeCmdId = isNonEmptyString(commandId) ? commandId.trim() : 'invalid_command';
    const balCp = this._ledger.getBalanceCp(actorId);
    return deepFreeze({
      ok: false,
      code,
      reason: sanitizeHygieneText(reason, 'Transaction aborted and rolled back'),
      commandId: safeCmdId,
      balanceAfterGp: cpToGp(balCp),
      balanceAfterCp: balCp,
      committedRevision: this._ledger.getRevision(),
      events: [],
    });
  }

  _publishCommittedEvents(events, options = {}) {
    if (options.suppressBusPublish === true) return;
    if (!Array.isArray(events) || events.length === 0) return;
    const run = () => {
      if (this._eventBus && !this._eventBus.disposed) {
        this._eventBus.publishBatch(events);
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
   * Captures a lossless in-memory savepoint preserving prior idempotency caches,
   * menu recipes, dining tables, auction lots, and (by default) ledger/inventory/equipment.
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

    const menuRecipes = new Map();
    for (const [k, v] of this._menuRecipes.entries()) {
      menuRecipes.set(k, deepClonePlain(v));
    }
    const diningTables = new Map();
    for (const [k, v] of this._diningTables.entries()) {
      diningTables.set(k, deepClonePlain(v));
    }
    const auctionLots = new Map();
    for (const [k, v] of this._auctionLots.entries()) {
      auctionLots.set(k, deepClonePlain(v));
    }

    const ledgerSp = includeDependencies && typeof this._ledger.createSavepoint === 'function'
      ? this._ledger.createSavepoint(childOpts)
      : null;
    const inventorySp = includeDependencies && typeof this._inventory.createSavepoint === 'function'
      ? this._inventory.createSavepoint(childOpts)
      : null;
    const equipmentSp = includeDependencies && this._equipment && typeof this._equipment.createSavepoint === 'function'
      ? this._equipment.createSavepoint(childOpts)
      : null;

    return {
      menuRecipes,
      diningTables,
      auctionLots,
      tradeReceipts: new Map(this._tradeReceipts),
      mealReceipts: new Map(this._mealReceipts),
      auctionReceipts: new Map(this._auctionReceipts),
      ledger: ledgerSp,
      inventory: inventorySp,
      equipment: equipmentSp,
      ...(deferFrame ? { deferFrame } : {}),
      ...(ownedSink ? { ownedSink, onError, ownedSinkFlushed: false } : {}),
    };
  }

  rollbackToSavepoint(savepoint) {
    if (!savepoint || typeof savepoint !== 'object') return;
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
    if (savepoint.inventory && typeof this._inventory.rollbackToSavepoint === 'function') {
      this._inventory.rollbackToSavepoint(savepoint.inventory);
    }
    if (savepoint.ledger && typeof this._ledger.rollbackToSavepoint === 'function') {
      this._ledger.rollbackToSavepoint(savepoint.ledger);
    }
    this._menuRecipes = new Map();
    for (const [k, v] of savepoint.menuRecipes.entries()) {
      this._menuRecipes.set(k, deepClonePlain(v));
    }
    this._diningTables = new Map();
    for (const [k, v] of savepoint.diningTables.entries()) {
      this._diningTables.set(k, deepClonePlain(v));
    }
    this._auctionLots = new Map();
    for (const [k, v] of savepoint.auctionLots.entries()) {
      this._auctionLots.set(k, deepClonePlain(v));
    }
    this._tradeReceipts = new Map(savepoint.tradeReceipts);
    this._mealReceipts = new Map(savepoint.mealReceipts);
    this._auctionReceipts = new Map(savepoint.auctionReceipts);
  }

  commitSavepoint(savepoint) {
    if (!savepoint || typeof savepoint !== 'object') return;
    if (savepoint.ledger && typeof this._ledger.commitSavepoint === 'function') {
      this._ledger.commitSavepoint(savepoint.ledger);
    }
    if (savepoint.inventory && typeof this._inventory.commitSavepoint === 'function') {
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

  /**
   * Standard bilateral shop or actor-to-actor buy/sell transaction.
   * Atomically transfers currency via EconomyLedger and items via InventoryService.
   *
   * @param {object} request
   * @param {string} request.commandId
   * @param {string} request.buyerId
   * @param {string} [request.sellerId]
   * @param {string} [request.actorId]
   * @param {Array<object>} request.items
   * @param {number} [request.totalCostGp]
   * @param {number} [request.totalCostCp]
   * @param {'trade_buy' | 'trade_sell'} [request.kind]
   * @param {number} [request.expectedRevision]
   * @param {number} [request.distanceM]
   * @param {number} [request.maxRangeM]
   * @param {string} [request.reason]
   * @param {string} [request.sessionId]
   * @param {number} [request.gameSeconds]
   * @param {object} [options]
   * @returns {Readonly<object>} TransactionResult
   */
  executeTrade(request, options = {}) {
    if (this._disposed) {
      const cmdId = isPlainObject(request) ? request.commandId : 'disposed_trade';
      const actor = isPlainObject(request) ? (request.actorId ?? request.buyerId) : '';
      return this._makeTransactionFailure(cmdId, actor, 'TRANSACTION_ROLLED_BACK', 'Coordinator disposed');
    }
    if (!isPlainObject(request)) {
      return this._makeTransactionFailure('invalid_command', '', 'INVALID_AMOUNT', 'Trade request must be an object');
    }

    const commandId = isNonEmptyString(request.commandId) ? request.commandId.trim() : null;
    const primaryActorId = isNonEmptyString(request.actorId)
      ? request.actorId.trim()
      : isNonEmptyString(request.buyerId)
        ? request.buyerId.trim()
        : '';

    if (!commandId) {
      return this._makeTransactionFailure('invalid_command', primaryActorId, 'INVALID_AMOUNT', 'commandId is required');
    }

    // 1. Idempotency check BEFORE revision check
    if (this._tradeReceipts.has(commandId)) {
      return deepFreeze({
        ...this._tradeReceipts.get(commandId),
        idempotentReplay: true,
      });
    }

    const buyerId = isNonEmptyString(request.buyerId) ? request.buyerId.trim() : null;
    const sellerId = isNonEmptyString(request.sellerId) ? request.sellerId.trim() : null;

    if (!buyerId) {
      return this._makeTransactionFailure(commandId, primaryActorId, 'INVALID_AMOUNT', 'buyerId is required');
    }
    if (sellerId && sellerId === buyerId) {
      return this._makeTransactionFailure(commandId, buyerId, 'INVALID_AMOUNT', 'buyerId and sellerId must differ');
    }

    if (
      typeof request.distanceM === 'number' &&
      typeof request.maxRangeM === 'number' &&
      request.distanceM > request.maxRangeM
    ) {
      return this._makeTransactionFailure(
        commandId,
        primaryActorId,
        'OUT_OF_RANGE',
        `Trade target out of range (${request.distanceM}m > ${request.maxRangeM}m)`
      );
    }

    if (request.expectedRevision !== undefined && request.expectedRevision !== this._ledger.getRevision()) {
      return this._makeTransactionFailure(
        commandId,
        primaryActorId,
        'REVISION_CONFLICT',
        `Expected revision ${request.expectedRevision}, current ledger revision is ${this._ledger.getRevision()}`
      );
    }

    if (!Array.isArray(request.items) || request.items.length === 0) {
      return this._makeTransactionFailure(
        commandId,
        primaryActorId,
        'INSUFFICIENT_ITEMS',
        'Trade items array must be non-empty'
      );
    }

    const parsedCost = parseExactPositivePriceCp(
      request.totalCostGp,
      request.totalCostCp,
      request.allowFree === true
    );
    if (!parsedCost.ok) {
      return this._makeTransactionFailure(commandId, primaryActorId, 'INVALID_AMOUNT', parsedCost.reason);
    }
    const costCp = parsedCost.cp;

    const isSellPerspective =
      request.kind === 'trade_sell' || (sellerId !== null && primaryActorId === sellerId);

    const ledgerSavepoint = this._ledger.createSavepoint();
    const invSavepoint = this._inventory.createSavepoint();

    const rollback = () => {
      this._ledger.rollbackToSavepoint(ledgerSavepoint);
      this._inventory.rollbackToSavepoint(invSavepoint);
    };

    // Phase 1: Item movement
    const sellerHasTrackedInventory =
      request.requireSellerStock === true ||
      (request.requireSellerStock !== false && sellerId !== null && this._inventory.hasActor(sellerId));
    const buyerHasTrackedInventory =
      !isSellPerspective ||
      request.deliverToBuyerInventory === true ||
      this._inventory.hasActor(buyerId);

    let invResult;
    if (sellerHasTrackedInventory && buyerHasTrackedInventory && sellerId !== null) {
      invResult = this._inventory.transfer(
        {
          fromActorId: sellerId,
          toActorId: buyerId,
          items: request.items,
          sessionId: request.sessionId ?? this._sessionId,
        },
        { suppressBusPublish: true }
      );
    } else if (sellerHasTrackedInventory && sellerId !== null) {
      // Player selling to an infinite-sink vendor without tracked inventory container
      invResult = this._inventory.removeItems(sellerId, request.items, {
        suppressBusPublish: true,
        sessionId: request.sessionId ?? this._sessionId,
      });
    } else {
      // Player buying from an infinite-stock shop vendor
      invResult = this._inventory.addItems(buyerId, request.items, {
        suppressBusPublish: true,
        sessionId: request.sessionId ?? this._sessionId,
      });
    }

    if (!invResult.ok) {
      rollback();
      const mappedCode =
        invResult.code === 'INVENTORY_FULL'
          ? 'INVENTORY_FULL'
          : invResult.code === 'INSUFFICIENT_ITEMS'
            ? 'INSUFFICIENT_ITEMS'
            : 'INVALID_AMOUNT';
      return this._makeTransactionFailure(commandId, primaryActorId, mappedCode, invResult.reason);
    }

    const movedAmounts =
      invResult.itemsTransferred ?? invResult.itemsAdded ?? invResult.itemsRemoved ?? [];

    // Phase 2: Monetary movement
    let ledgerTx;
    if (isSellPerspective && sellerId !== null) {
      const buyerHasFiniteAccount =
        request.enforceBuyerFunds === true || this._ledger.hasAccount(buyerId);
      ledgerTx = this._ledger.transact(
        {
          commandId,
          sessionId: request.sessionId ?? this._sessionId,
          actorId: sellerId,
          counterpartyId: buyerId,
          kind: 'trade_sell',
          deltaCp: costCp,
          allowZero: request.allowFree === true,
          settleCounterparty: buyerHasFiniteAccount,
          enforceCounterpartyFunds: buyerHasFiniteAccount,
          itemsAdded: [],
          itemsRemoved: movedAmounts,
          reason: request.reason ?? `Sold items to ${buyerId}`,
          gameSeconds: request.gameSeconds,
        },
        { suppressBusPublish: true }
      );
    } else {
      const sellerHasAccount =
        request.creditSeller === true ||
        (request.creditSeller !== false && sellerId !== null && this._ledger.hasAccount(sellerId));
      ledgerTx = this._ledger.transact(
        {
          commandId,
          sessionId: request.sessionId ?? this._sessionId,
          actorId: buyerId,
          counterpartyId: sellerId,
          kind: 'trade_buy',
          deltaCp: -costCp,
          allowZero: request.allowFree === true,
          settleCounterparty: sellerHasAccount,
          itemsAdded: movedAmounts,
          itemsRemoved: [],
          reason: request.reason ?? (sellerId ? `Purchased items from ${sellerId}` : 'Purchased shop items'),
          gameSeconds: request.gameSeconds,
        },
        { suppressBusPublish: true }
      );
    }

    if (!ledgerTx.ok) {
      rollback();
      return this._makeTransactionFailure(commandId, primaryActorId, ledgerTx.code, ledgerTx.reason);
    }

    const combinedEvents = deepFreeze([...ledgerTx.events, ...invResult.events]);
    const finalResult = deepFreeze({
      ...ledgerTx,
      events: combinedEvents,
    });

    this._tradeReceipts.set(commandId, finalResult);
    this._publishCommittedEvents(combinedEvents, options);

    return finalResult;
  }

  /**
   * Authoritative dining meal order resolving Audit 3.5.3.A.
   * Implements PurchaseMealCommand -> PurchaseMealResult from Economy.d.ts.
   *
   * @param {import('../../contracts/Economy.js').PurchaseMealCommand & Record<string, unknown>} command
   * @param {object} [options]
   * @returns {Readonly<import('../../contracts/Economy.js').PurchaseMealResult>}
   */
  purchaseMeal(command, options = {}) {
    if (this._disposed) {
      const actor = isPlainObject(command) ? command.actorId : '';
      return deepFreeze({
        ok: false,
        transactionId: '',
        totalBillGp: 0,
        balanceAfterGp: this._ledger.getBalanceGp(actor),
        servingIds: [],
        code: 'TRANSACTION_ROLLED_BACK',
        reason: 'TransactionCoordinator is disposed',
      });
    }

    if (!isPlainObject(command)) {
      return deepFreeze({
        ok: false,
        transactionId: '',
        totalBillGp: 0,
        balanceAfterGp: 0,
        servingIds: [],
        code: 'INVALID_AMOUNT',
        reason: 'PurchaseMealCommand must be an object',
      });
    }

    const commandId = isNonEmptyString(command.commandId) ? command.commandId.trim() : null;
    const actorId = isNonEmptyString(command.actorId) ? command.actorId.trim() : '';

    if (!commandId) {
      return deepFreeze({
        ok: false,
        transactionId: '',
        totalBillGp: 0,
        balanceAfterGp: this._ledger.getBalanceGp(actorId),
        servingIds: [],
        code: 'INVALID_AMOUNT',
        reason: 'commandId is required',
      });
    }

    // 1. Strict commandId idempotency: 100 duplicate submissions settle ONCE.
    if (this._mealReceipts.has(commandId)) {
      const cached = this._mealReceipts.get(commandId);
      return deepFreeze({
        ...cached.mealResult,
        idempotentReplay: true,
      });
    }

    const failMeal = (code, reason, totalBillGp = 0) =>
      deepFreeze({
        ok: false,
        transactionId: '',
        totalBillGp,
        balanceAfterGp: this._ledger.getBalanceGp(actorId),
        servingIds: [],
        code,
        reason: sanitizeHygieneText(reason, 'Meal purchase rejected'),
      });

    if (!isNonEmptyString(actorId)) {
      return failMeal('INVALID_AMOUNT', 'actorId is required');
    }
    if (!isNonEmptyString(command.tableId)) {
      return failMeal('OUT_OF_RANGE', 'tableId is required');
    }
    if (!isNonEmptyString(command.recipeId)) {
      return failMeal('INVALID_AMOUNT', 'recipeId is required');
    }
    if (!isPositiveInteger(command.quantity)) {
      return failMeal('INVALID_AMOUNT', 'quantity must be a positive integer');
    }

    if (command.expectedRevision !== undefined) {
      if (!isNonNegativeInteger(command.expectedRevision) || command.expectedRevision !== this._ledger.getRevision()) {
        return failMeal(
          'REVISION_CONFLICT',
          `Expected revision ${String(command.expectedRevision)}, current ledger revision is ${this._ledger.getRevision()}`
        );
      }
    }

    const tableId = command.tableId.trim();
    const recipeId = command.recipeId.trim();
    const table = this._diningTables.get(tableId) ?? null;

    // Distance / range validation
    const maxRangeM =
      (table && table.maxRangeM) ??
      (typeof command.maxRangeM === 'number' && command.maxRangeM > 0 ? command.maxRangeM : 4.5);

    if (typeof command.distanceM === 'number') {
      if (!Number.isFinite(command.distanceM) || command.distanceM < 0 || command.distanceM > maxRangeM) {
        return failMeal('OUT_OF_RANGE', `Actor is out of dining table range (${command.distanceM}m > ${maxRangeM}m)`);
      }
    } else if (table && table.position && isPlainObject(command.actorPosition)) {
      const dist = computeDistance3D(command.actorPosition, table.position);
      if (dist > maxRangeM) {
        return failMeal('OUT_OF_RANGE', `Actor is ${dist.toFixed(2)}m from table "${tableId}" (max ${maxRangeM}m)`);
      }
    }

    // Menu recipe & exact price lookup — NEVER fall back to legacy hardcoded 12 GP!
    const menuRecipe = this._menuRecipes.get(recipeId) ?? null;
    let unitPriceCp = null;
    if (menuRecipe) {
      unitPriceCp = menuRecipe.unitPriceCp;
      if (menuRecipe.stock !== null && menuRecipe.stock < command.quantity) {
        return failMeal(
          'INSUFFICIENT_ITEMS',
          `Kitchen stock insufficient for "${recipeId}" (requested ${command.quantity}, available ${menuRecipe.stock})`
        );
      }
    } else if (command.unitPriceGp !== undefined || command.unitPriceCp !== undefined) {
      const parsed = parseExactPositivePriceCp(command.unitPriceGp, command.unitPriceCp, false);
      if (!parsed.ok) {
        return failMeal('INVALID_AMOUNT', parsed.reason);
      }
      unitPriceCp = parsed.cp;
    } else {
      return failMeal(
        'INVALID_AMOUNT',
        `Menu recipe "${recipeId}" is not registered; implicit fallback pricing is forbidden`
      );
    }

    const totalBillCp = unitPriceCp * command.quantity;
    if (!Number.isSafeInteger(totalBillCp) || totalBillCp <= 0) {
      return failMeal('INVALID_AMOUNT', 'Computed meal totalBillCp is invalid');
    }
    const totalBillGp = cpToGp(totalBillCp);

    const ledgerSavepoint = this._ledger.createSavepoint();
    const invSavepoint = this._inventory.createSavepoint();
    const prevStock = menuRecipe ? menuRecipe.stock : null;

    const rollback = () => {
      this._ledger.rollbackToSavepoint(ledgerSavepoint);
      this._inventory.rollbackToSavepoint(invSavepoint);
      if (menuRecipe) menuRecipe.stock = prevStock;
    };

    const nextRevPreview = this._ledger.getRevision() + 1;
    const transactionId = `tx_meal_${nextRevPreview}_${commandId}`;
    const servingIds = [];
    for (let i = 1; i <= command.quantity; i += 1) {
      servingIds.push(`srv_${transactionId}_${i}`);
    }

    const committedEvents = [];

    if (menuRecipe && menuRecipe.grantToInventory) {
      const invRes = this._inventory.addItems(
        actorId,
        [{ itemId: menuRecipe.itemId, quantity: command.quantity }],
        { suppressBusPublish: true, sessionId: command.sessionId ?? this._sessionId }
      );
      if (!invRes.ok) {
        rollback();
        return failMeal('INVENTORY_FULL', invRes.reason, totalBillGp);
      }
      committedEvents.push(...invRes.events);
    }

    const merchantId = table && table.merchantId ? table.merchantId : null;
    const settleMerchant = Boolean(merchantId && this._ledger.hasAccount(merchantId));

    const ledgerTx = this._ledger.transact(
      {
        commandId,
        transactionId,
        sessionId: isNonEmptyString(command.sessionId) ? command.sessionId : this._sessionId,
        actorId,
        counterpartyId: merchantId,
        kind: 'dining_meal',
        deltaCp: -totalBillCp,
        settleCounterparty: settleMerchant,
        reason: `Ordered ${command.quantity}x ${recipeId} at table ${tableId}`,
        eventType: 'economy.meal_purchased',
        extraEventPayload: {
          tableId,
          recipeId,
          quantity: command.quantity,
          totalBillGp,
          servingIds,
        },
        metadata: {
          tableId,
          recipeId,
          quantity: command.quantity,
          servingIds,
        },
      },
      { suppressBusPublish: true }
    );

    if (!ledgerTx.ok) {
      rollback();
      return failMeal(ledgerTx.code, ledgerTx.reason, totalBillGp);
    }

    if (menuRecipe && menuRecipe.stock !== null) {
      menuRecipe.stock -= command.quantity;
    }

    // Record single authoritative plating batch on the table
    const tableRecord = table ?? {
      tableId,
      position: null,
      maxRangeM,
      merchantId: null,
      servings: [],
    };
    if (!table) {
      this._diningTables.set(tableId, tableRecord);
    }
    tableRecord.servings.push({
      transactionId: ledgerTx.transactionId,
      commandId,
      actorId,
      recipeId,
      quantity: command.quantity,
      totalBillGp,
      servingIds: servingIds.slice(),
      revision: ledgerTx.committedRevision,
    });

    const allEvents = deepFreeze([...ledgerTx.events, ...committedEvents]);
    const mealResult = deepFreeze({
      ok: true,
      transactionId: ledgerTx.transactionId,
      totalBillGp,
      balanceAfterGp: ledgerTx.balanceAfterGp,
      servingIds,
      idempotentReplay: false,
    });

    this._mealReceipts.set(commandId, {
      mealResult,
      events: allEvents,
      committedRevision: ledgerTx.committedRevision,
    });

    this._publishCommittedEvents(allEvents, options);
    return mealResult;
  }

  /**
   * Authoritative auction settlement resolving Audit 3.5.3.B
   * (e.g., 9999 GP - 520 GP = 9479 GP + exact item delivery, zero 80-GP fallback).
   *
   * Sequence:
   *   Verify bidder & price -> lock lot -> transfer exact currency -> transfer item
   *   ownership -> commit lot settlement. Any failure rolls back all domains cleanly.
   *
   * @param {object} request
   * @param {string} request.commandId
   * @param {string} request.winnerId
   * @param {string} request.lotId
   * @param {object} [request.item]
   * @param {number} [request.finalPriceGp]
   * @param {number} [request.finalPriceCp]
   * @param {number} [request.expectedRevision]
   * @param {string} [request.sessionId]
   * @param {number} [request.gameSeconds]
   * @param {object} [options]
   * @returns {Readonly<object>} TransactionResult
   */
  settleAuction(request, options = {}) {
    if (this._disposed) {
      const cmdId = isPlainObject(request) ? request.commandId : 'disposed_auction';
      const winner = isPlainObject(request) ? request.winnerId : '';
      return this._makeTransactionFailure(cmdId, winner, 'TRANSACTION_ROLLED_BACK', 'Coordinator disposed');
    }
    if (!isPlainObject(request)) {
      return this._makeTransactionFailure('invalid_command', '', 'INVALID_AMOUNT', 'Auction request must be an object');
    }

    const commandId = isNonEmptyString(request.commandId) ? request.commandId.trim() : null;
    const winnerId = isNonEmptyString(request.winnerId) ? request.winnerId.trim() : '';

    if (!commandId) {
      return this._makeTransactionFailure('invalid_command', winnerId, 'INVALID_AMOUNT', 'commandId is required');
    }

    // 1. Idempotency check BEFORE lot status & revision checks so duplicate commandId replays succeed
    if (this._auctionReceipts.has(commandId)) {
      return deepFreeze({
        ...this._auctionReceipts.get(commandId),
        idempotentReplay: true,
      });
    }

    if (!isNonEmptyString(winnerId)) {
      return this._makeTransactionFailure(commandId, '', 'INVALID_AMOUNT', 'winnerId is required');
    }
    if (!isNonEmptyString(request.lotId)) {
      return this._makeTransactionFailure(commandId, winnerId, 'LOT_UNAVAILABLE', 'lotId is required');
    }

    const lotId = request.lotId.trim();

    // 2. Exact finalPrice validation — zero 80 GP fallback!
    const parsedPrice = parseExactPositivePriceCp(request.finalPriceGp, request.finalPriceCp, false);
    if (!parsedPrice.ok) {
      return this._makeTransactionFailure(commandId, winnerId, 'INVALID_AMOUNT', parsedPrice.reason);
    }
    const finalPriceCp = parsedPrice.cp;

    // 3. Revision gate
    if (request.expectedRevision !== undefined) {
      if (!isNonNegativeInteger(request.expectedRevision) || request.expectedRevision !== this._ledger.getRevision()) {
        return this._makeTransactionFailure(
          commandId,
          winnerId,
          'REVISION_CONFLICT',
          `Expected revision ${String(request.expectedRevision)}, current ledger revision is ${this._ledger.getRevision()}`
        );
      }
    }

    // 4. Resolve & validate auction lot
    let lot = this._auctionLots.get(lotId) ?? null;
    let createdAdHocLot = false;
    if (!lot) {
      if (!isPlainObject(request.item)) {
        return this._makeTransactionFailure(
          commandId,
          winnerId,
          'LOT_UNAVAILABLE',
          `Auction lot "${lotId}" is not registered and no item payload was provided`
        );
      }
      this.registerAuctionLot({
        lotId,
        item: request.item,
        sellerId: request.sellerId ?? null,
        escrowed: request.escrowed !== false,
      });
      lot = this._auctionLots.get(lotId);
      createdAdHocLot = true;
    }

    const cleanupAdHocLot = () => {
      if (createdAdHocLot) {
        this._auctionLots.delete(lotId);
      }
    };

    if (lot.status !== 'open') {
      cleanupAdHocLot();
      return this._makeTransactionFailure(
        commandId,
        winnerId,
        'LOT_UNAVAILABLE',
        `Auction lot "${lotId}" is unavailable (status=${lot.status})`
      );
    }

    if (lot.eligibleBidders !== null && !lot.eligibleBidders.includes(winnerId)) {
      cleanupAdHocLot();
      return this._makeTransactionFailure(
        commandId,
        winnerId,
        'LOT_UNAVAILABLE',
        `Actor "${winnerId}" is not an eligible bidder for lot "${lotId}"`
      );
    }

    if (lot.reservePriceCp > 0 && finalPriceCp < lot.reservePriceCp) {
      cleanupAdHocLot();
      return this._makeTransactionFailure(
        commandId,
        winnerId,
        'INVALID_AMOUNT',
        `Final price ${finalPriceCp} cp is below lot reserve ${lot.reservePriceCp} cp`
      );
    }

    const targetItem = isPlainObject(request.item) ? request.item : lot.item;
    if (!isPlainObject(targetItem)) {
      cleanupAdHocLot();
      return this._makeTransactionFailure(commandId, winnerId, 'LOT_UNAVAILABLE', 'Auction lot item missing');
    }

    // 5. Two-phase lock & atomic execution
    const ledgerSavepoint = this._ledger.createSavepoint();
    const invSavepoint = this._inventory.createSavepoint();
    const prevLotStatus = lot.status;
    lot.status = 'locked';

    const rollback = () => {
      this._ledger.rollbackToSavepoint(ledgerSavepoint);
      this._inventory.rollbackToSavepoint(invSavepoint);
      lot.status = prevLotStatus;
      cleanupAdHocLot();
    };

    // Step A: Transfer / deliver auction item into winner's inventory
    let invResult;
    if (lot.escrowed === false && lot.sellerId && this._inventory.hasActor(lot.sellerId)) {
      invResult = this._inventory.transfer(
        {
          fromActorId: lot.sellerId,
          toActorId: winnerId,
          items: [targetItem],
          sessionId: request.sessionId ?? this._sessionId,
        },
        { suppressBusPublish: true }
      );
    } else {
      invResult = this._inventory.addItems(winnerId, [targetItem], {
        suppressBusPublish: true,
        sessionId: request.sessionId ?? this._sessionId,
      });
    }

    if (!invResult.ok) {
      rollback();
      const mappedCode =
        invResult.code === 'INVENTORY_FULL'
          ? 'INVENTORY_FULL'
          : invResult.code === 'INSUFFICIENT_ITEMS'
            ? 'INSUFFICIENT_ITEMS'
            : 'INVALID_AMOUNT';
      return this._makeTransactionFailure(commandId, winnerId, mappedCode, invResult.reason);
    }

    const deliveredItems =
      invResult.itemsTransferred ??
      invResult.itemsAdded ??
      toItemAmounts([{ id: targetItem.id || targetItem.itemId, quantity: targetItem.quantity ?? 1 }]);

    // Step B: Debit exact finalPriceCp from winnerId (and credit sellerId if tracked)
    const creditSeller = Boolean(lot.sellerId && this._ledger.hasAccount(lot.sellerId));
    const ledgerTx = this._ledger.transact(
      {
        commandId,
        sessionId: request.sessionId ?? this._sessionId,
        actorId: winnerId,
        counterpartyId: lot.sellerId,
        kind: 'auction_settlement',
        deltaCp: -finalPriceCp,
        settleCounterparty: creditSeller,
        itemsAdded: deliveredItems,
        itemsRemoved: [],
        reason: `Auction settlement for lot ${lotId}`,
        gameSeconds: request.gameSeconds,
        eventType: 'economy.auction_settled',
        extraEventPayload: {
          lotId,
          winnerId,
          finalPriceGp: cpToGp(finalPriceCp),
          finalPriceCp,
          itemsAdded: deliveredItems,
        },
        metadata: {
          lotId,
          finalPriceGp: cpToGp(finalPriceCp),
          finalPriceCp,
        },
      },
      { suppressBusPublish: true }
    );

    if (!ledgerTx.ok) {
      rollback();
      return this._makeTransactionFailure(commandId, winnerId, ledgerTx.code, ledgerTx.reason);
    }

    // Step C: Commit lot state
    lot.status = 'settled';
    lot.winnerId = winnerId;
    lot.finalPriceCp = finalPriceCp;
    lot.settledByCommandId = commandId;
    lot.transactionId = ledgerTx.transactionId;

    const combinedEvents = deepFreeze([...ledgerTx.events, ...invResult.events]);
    const finalResult = deepFreeze({
      ...ledgerTx,
      events: combinedEvents,
    });

    this._auctionReceipts.set(commandId, finalResult);
    this._publishCommittedEvents(combinedEvents, options);

    return finalResult;
  }

  /**
   * Synchronously registers all economy, inventory, equipment, and production
   * command handlers onto a CommandBus instance.
   *
   * @param {import('../../core/CommandBus.js').CommandBus} commandBus
   * @param {string} [owner='TransactionCoordinator']
   * @returns {() => void} Unregister function
   */
  registerWithCommandBus(commandBus, owner = 'TransactionCoordinator') {
    this._assertNotDisposed();
    if (!commandBus || typeof commandBus.registerHandler !== 'function') {
      throw new TypeError('registerWithCommandBus requires a valid CommandBus instance');
    }

    // Avoid double-publishing if CommandBus publishes returned events to the same EventBus
    const busPublishesEvents = Boolean(commandBus._eventBus);
    const callOpts = { suppressBusPublish: busPublishesEvents };

    const toCommandResult = (commandId, domainRes, extraEvents = null) => {
      if (!domainRes.ok) {
        return {
          contractVersion: CONTRACT_VERSION,
          commandId,
          ok: false,
          code: domainRes.code ?? 'TRANSACTION_ROLLED_BACK',
          message: domainRes.reason ?? 'Domain command rejected',
          recoverable: true,
          committedRevision:
            typeof domainRes.committedRevision === 'number'
              ? domainRes.committedRevision
              : this._ledger.getRevision(),
          events: [],
        };
      }
      return {
        contractVersion: CONTRACT_VERSION,
        commandId,
        ok: true,
        committedRevision:
          typeof domainRes.committedRevision === 'number'
            ? domainRes.committedRevision
            : this._ledger.getRevision(),
        events: Array.isArray(extraEvents) ? extraEvents : (domainRes.events ?? []),
        data: domainRes,
      };
    };

    const unsubs = [];

    unsubs.push(
      commandBus.registerHandler(
        ECONOMY_COMMAND_TYPES.TRANSACT,
        (cmd) => {
          const payload = isPlainObject(cmd.payload) ? cmd.payload : {};
          const res = this._ledger.transact(
            {
              ...payload,
              commandId: cmd.commandId,
              actorId: payload.actorId ?? cmd.actorId,
              sessionId: cmd.sessionId,
              expectedRevision: payload.expectedRevision ?? cmd.expectedRevision,
            },
            callOpts
          );
          return toCommandResult(cmd.commandId, res);
        },
        owner
      )
    );

    unsubs.push(
      commandBus.registerHandler(
        ECONOMY_COMMAND_TYPES.TRADE,
        (cmd) => {
          const payload = isPlainObject(cmd.payload) ? cmd.payload : {};
          const res = this.executeTrade(
            {
              ...payload,
              commandId: cmd.commandId,
              actorId: payload.actorId ?? cmd.actorId,
              buyerId: payload.buyerId ?? cmd.actorId,
              sessionId: cmd.sessionId,
              expectedRevision: payload.expectedRevision ?? cmd.expectedRevision,
            },
            callOpts
          );
          return toCommandResult(cmd.commandId, res);
        },
        owner
      )
    );

    unsubs.push(
      commandBus.registerHandler(
        ECONOMY_COMMAND_TYPES.PURCHASE_MEAL,
        (cmd) => {
          const payload = isPlainObject(cmd.payload) ? cmd.payload : {};
          const mealRes = this.purchaseMeal(
            {
              ...payload,
              commandId: cmd.commandId,
              actorId: payload.actorId ?? cmd.actorId,
              sessionId: cmd.sessionId,
              expectedRevision: payload.expectedRevision ?? cmd.expectedRevision,
            },
            callOpts
          );
          if (!mealRes.ok) {
            return toCommandResult(cmd.commandId, mealRes);
          }
          const receiptMeta = this._mealReceipts.get(cmd.commandId);
          return {
            contractVersion: CONTRACT_VERSION,
            commandId: cmd.commandId,
            ok: true,
            committedRevision: receiptMeta ? receiptMeta.committedRevision : this._ledger.getRevision(),
            events: receiptMeta ? [...receiptMeta.events] : [],
            data: mealRes,
          };
        },
        owner
      )
    );

    unsubs.push(
      commandBus.registerHandler(
        ECONOMY_COMMAND_TYPES.SETTLE_AUCTION,
        (cmd) => {
          const payload = isPlainObject(cmd.payload) ? cmd.payload : {};
          const res = this.settleAuction(
            {
              ...payload,
              commandId: cmd.commandId,
              winnerId: payload.winnerId ?? cmd.actorId,
              sessionId: cmd.sessionId,
              expectedRevision: payload.expectedRevision ?? cmd.expectedRevision,
            },
            callOpts
          );
          return toCommandResult(cmd.commandId, res);
        },
        owner
      )
    );

    unsubs.push(
      commandBus.registerHandler(
        ECONOMY_COMMAND_TYPES.INVENTORY_TRANSFER,
        (cmd) => {
          const payload = isPlainObject(cmd.payload) ? cmd.payload : {};
          const res = this._inventory.transfer(
            {
              ...payload,
              commandId: cmd.commandId,
              fromActorId: payload.fromActorId ?? cmd.actorId,
              sessionId: cmd.sessionId,
              expectedRevision: payload.expectedRevision,
            },
            callOpts
          );
          return toCommandResult(cmd.commandId, res);
        },
        owner
      )
    );

    if (this._production) {
      unsubs.push(
        commandBus.registerHandler(
          ECONOMY_COMMAND_TYPES.PRODUCE,
          (cmd) => {
            const payload = isPlainObject(cmd.payload) ? cmd.payload : {};
            const res = this._production.commit(
              {
                ...payload,
                commandId: cmd.commandId,
                actorId: payload.actorId ?? cmd.actorId,
                sessionId: cmd.sessionId,
              },
              callOpts
            );
            return {
              contractVersion: CONTRACT_VERSION,
              commandId: cmd.commandId,
              ok: res.ok,
              ...(res.ok
                ? {}
                : {
                    code: res.code ?? 'CRAFT_FAILED',
                    message: res.reason ?? 'Production failed',
                    recoverable: true,
                  }),
              committedRevision: res.stationRevision ?? 0,
              events: res.ok ? [...(res.events ?? [])] : [],
              ...(res.ok ? { data: res } : {}),
            };
          },
          owner
        )
      );
    }

    if (this._equipment) {
      unsubs.push(
        commandBus.registerHandler(
          ECONOMY_COMMAND_TYPES.EQUIPMENT_EQUIP,
          (cmd) => {
            const payload = isPlainObject(cmd.payload) ? cmd.payload : {};
            const res = this._equipment.equip(
              {
                ...payload,
                commandId: cmd.commandId,
                actorId: payload.actorId ?? cmd.actorId,
                sessionId: cmd.sessionId,
              },
              callOpts
            );
            return toCommandResult(cmd.commandId, res);
          },
          owner
        )
      );

      unsubs.push(
        commandBus.registerHandler(
          ECONOMY_COMMAND_TYPES.EQUIPMENT_UNEQUIP,
          (cmd) => {
            const payload = isPlainObject(cmd.payload) ? cmd.payload : {};
            const res = this._equipment.unequip(
              {
                ...payload,
                commandId: cmd.commandId,
                actorId: payload.actorId ?? cmd.actorId,
                sessionId: cmd.sessionId,
              },
              callOpts
            );
            return toCommandResult(cmd.commandId, res);
          },
          owner
        )
      );
    }

    const teardown = () => {
      for (const fn of unsubs) fn();
    };
    this._unregisters.push(teardown);
    return teardown;
  }

  serialize() {
    const snapshot = {
      schemaVersion: 1,
      contractVersion: CONTRACT_VERSION,
      sessionId: this._sessionId,
      menuRecipes: Array.from(this._menuRecipes.values()).map((r) => deepClonePlain(r)),
      diningTables: Array.from(this._diningTables.values()).map((t) => deepClonePlain(t)),
      auctionLots: Array.from(this._auctionLots.values()).map((l) => deepClonePlain(l)),
    };
    const hygiene = validateTextHygiene(snapshot, 'coordinatorSnapshot');
    if (!hygiene.ok) {
      throw new Error(`TransactionCoordinator.serialize hygiene failure: ${hygiene.errors[0].message}`);
    }
    return snapshot;
  }

  restore(snapshot) {
    this._assertNotDisposed();
    if (!isPlainObject(snapshot)) {
      throw new TypeError('TransactionCoordinator.restore requires a snapshot object');
    }
    if (isNonEmptyString(snapshot.sessionId)) {
      this._sessionId = snapshot.sessionId;
    }

    this._menuRecipes.clear();
    if (Array.isArray(snapshot.menuRecipes)) {
      for (const r of snapshot.menuRecipes) {
        if (isPlainObject(r) && isNonEmptyString(r.recipeId)) {
          this._menuRecipes.set(r.recipeId, deepClonePlain(r));
        }
      }
    }

    this._diningTables.clear();
    if (Array.isArray(snapshot.diningTables)) {
      for (const t of snapshot.diningTables) {
        if (isPlainObject(t) && isNonEmptyString(t.tableId)) {
          this._diningTables.set(t.tableId, deepClonePlain(t));
        }
      }
    }

    this._auctionLots.clear();
    if (Array.isArray(snapshot.auctionLots)) {
      for (const l of snapshot.auctionLots) {
        if (isPlainObject(l) && isNonEmptyString(l.lotId)) {
          this._auctionLots.set(l.lotId, deepClonePlain(l));
        }
      }
    }

    this._tradeReceipts.clear();
    this._mealReceipts.clear();
    this._auctionReceipts.clear();
  }

  _assertNotDisposed() {
    if (this._disposed) {
      throw new Error('TransactionCoordinator has been disposed');
    }
  }

  dispose() {
    this._disposed = true;
    for (const fn of this._unregisters) {
      fn();
    }
    this._unregisters.length = 0;
    this._deferredPublishStack.length = 0;
    this._eventBus = null;
  }
}

export function createTransactionCoordinator(options = {}) {
  return new TransactionCoordinator(options);
}

export { validateCommandResult };
