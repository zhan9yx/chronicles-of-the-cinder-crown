/**
 * @file src/extensions/life/DiningSessionCoordinator.js
 * Coordinates dining table & chair InteractionSocket reservations, single-settlement
 * PurchaseMealCommand / personal lunchbox serving, idempotent 1-to-1 3D tableware plating,
 * timed game-second tactical meal buff application, and zero-residue teardown.
 */

import { validateTextHygiene } from '../../contracts/validators.js';
import { createInteractionSocketRegistry } from '../../physics/InteractionSocket.js';
import { TabletopDiningPlatingDirector3D } from '../../systems/TablewareAndDiningPlating3D.js';
import { createDiningServingBridge } from '../../systems/FishingAndCookingSystem.js';
import { isMealId, readMealBinding } from '../../domain/dining/MealBinding.js';
import { validServingReceipt } from '../../domain/dining/MealEffects.js';
import { projectMealEffects } from '../../domain/dining/MealProjection.js';
import {
  commitServing, recordServing, restoreServings, servingKey, validServingCommand,
} from '../../domain/dining/ServingTransfer.js';

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function readOwnDataProp(obj, key) {
  if (obj == null || typeof obj !== 'object') {
    return { present: false, invalid: false, value: undefined };
  }
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return { present: false, invalid: false, value: undefined };
  if (!Object.prototype.hasOwnProperty.call(desc, 'value')) {
    return { present: true, invalid: true, value: undefined };
  }
  return { present: true, invalid: false, value: desc.value };
}

const DANGEROUS_DINING_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const DINING_PROJECTION_KEYS = new Set([
  'gameSec',
  'authority',
  'status',
  'actorId',
  'worldId',
  'ambientC',
  'preview',
]);
const NONE_MEAL_PROJECTION = projectMealEffects({ gameSec: 0, authority: 'solo' });

function readDiningProjectionOptions(raw) {
  if (raw === undefined || raw === null) return { ok: true, opts: {} };
  if (typeof raw !== 'object' || Array.isArray(raw)) return { ok: false };
  const proto = Object.getPrototypeOf(raw);
  if (proto !== Object.prototype && proto !== null) return { ok: false };
  const keys = Reflect.ownKeys(raw);
  const opts = {};
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (typeof key !== 'string' || DANGEROUS_DINING_KEYS.has(key) || !DINING_PROJECTION_KEYS.has(key)) {
      return { ok: false };
    }
    const desc = Object.getOwnPropertyDescriptor(raw, key);
    if (!desc || !desc.enumerable || !Object.prototype.hasOwnProperty.call(desc, 'value')) {
      return { ok: false };
    }
    opts[key] = desc.value;
  }
  return { ok: true, opts };
}
const DEDUCTED_SLOT_KEYS = new Set([
  'itemId',
  'uninstancedOnly',
  'quantity',
  'slotIndex',
  'inventoryRevision',
  'inventoryCommandId',
]);

function validateSavedDeductedSlot(raw) {
  if (raw == null || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const proto = Object.getPrototypeOf(raw);
  if (proto !== Object.prototype && proto !== null) return null;
  if (Object.getOwnPropertySymbols(raw).length > 0) return null;
  const keys = Object.getOwnPropertyNames(raw);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (DANGEROUS_DINING_KEYS.has(key) || !DEDUCTED_SLOT_KEYS.has(key)) return null;
    if (readOwnDataProp(raw, key).invalid) return null;
  }
  const itemId = readOwnDataProp(raw, 'itemId').value;
  const uninstancedOnly = readOwnDataProp(raw, 'uninstancedOnly').value;
  const quantity = readOwnDataProp(raw, 'quantity').value;
  const slotIndex = readOwnDataProp(raw, 'slotIndex').value;
  const inventoryRevision = readOwnDataProp(raw, 'inventoryRevision').value;
  const inventoryCommandId = readOwnDataProp(raw, 'inventoryCommandId').value;
  if (!isMealId(itemId) || uninstancedOnly !== true || quantity !== 1) return null;
  if (slotIndex !== null && (!Number.isSafeInteger(slotIndex) || slotIndex < 0)) return null;
  if (inventoryRevision !== null && (!Number.isSafeInteger(inventoryRevision) || inventoryRevision < 0)) {
    return null;
  }
  if (inventoryCommandId !== null && !isMealId(inventoryCommandId)) return null;
  return Object.freeze({
    itemId,
    uninstancedOnly: true,
    quantity: 1,
    slotIndex,
    inventoryRevision,
    inventoryCommandId,
  });
}

function matchesDishItemId(entryItemId, dish, fallbackIds = []) {
  if (!isMealId(entryItemId)) return false;
  if (isMealId(dish?.itemId)) return entryItemId === dish.itemId;
  if (isMealId(dish?.recipeId)) {
    return entryItemId === `dish_${dish.recipeId}` || entryItemId === dish.recipeId;
  }
  return fallbackIds.length === 0 || fallbackIds.includes(entryItemId);
}

function verifyRemovedDishSpec(spec, remRes) {
  if (!remRes || remRes.ok !== true) return false;
  if (!Array.isArray(remRes.removedEntries)) return true;
  if (spec.instanceId !== undefined) {
    if (remRes.removedEntries.length !== 1) return false;
    const entry = remRes.removedEntries[0];
    return Boolean(
      entry &&
        (entry.id ?? entry.itemId) === spec.itemId &&
        entry.instanceId === spec.instanceId &&
        entry.quantity === 1
    );
  }
  let total = 0;
  for (let i = 0; i < remRes.removedEntries.length; i += 1) {
    const entry = remRes.removedEntries[i];
    if (
      !entry ||
      (entry.id ?? entry.itemId) !== spec.itemId ||
      entry.instanceId !== undefined ||
      !Number.isInteger(entry.quantity) ||
      entry.quantity <= 0
    ) {
      return false;
    }
    total += entry.quantity;
  }
  return total === spec.quantity;
}

function publishDeferredEvents(bus, events) {
  if (!bus || bus.disposed || typeof bus.publish !== 'function' || !Array.isArray(events) || events.length === 0) {
    return false;
  }
  let failed = false;
  for (let i = 0; i < events.length; i += 1) {
    try {
      bus.publish(events[i]);
    } catch {
      failed = true;
    }
  }
  return failed;
}

function sanitizePartyContext(raw) {
  if (raw == null) return { ok: true, value: {} };
  if (typeof raw !== 'object' || Array.isArray(raw)) return { ok: false };
  const blocked = new Set([
    'alreadyConsumedFromInventory',
    'servingReceipt',
    'servingReceipts',
    'receipt',
    'receipts',
  ]);
  const out = {};
  for (const key of Object.keys(raw)) {
    const prop = readOwnDataProp(raw, key);
    if (prop.invalid) return { ok: false };
    if (!blocked.has(key)) out[key] = prop.value;
  }
  return { ok: true, value: out };
}

export class DiningSessionCoordinator {
  /**
   * @param {object} [options]
   */
  constructor(options = {}) {
    this._sessionId = isNonEmptyString(options.sessionId) ? options.sessionId.trim() : 'default_session';
    this._ownsSocketRegistry = !options.socketRegistry;
    this._socketRegistry =
      options.socketRegistry ||
      createInteractionSocketRegistry({
        sessionId: this._sessionId,
        spatialWorld: options.spatialWorld ?? null,
      });

    this._ownsPlatingDirector = !options.platingDirector;
    this._platingDirector =
      options.platingDirector ||
      new TabletopDiningPlatingDirector3D({
        parentGroup: options.parentGroup || undefined,
      });

    this._transactionCoordinator = options.transactionCoordinator ?? null;
    this._economyLedger = options.economyLedger ?? null;
    this._inventoryService = options.inventoryService ?? null;
    this._cookingSystem = options.cookingSystem ?? null;
    this._worldClock = options.worldClock ?? null;
    this._eventBus = options.eventBus ?? null;
    this._authority = options.diningAuthority ?? null;
    this._onFact = typeof options.onFact === 'function' ? options.onFact : null;
    this._factContext = typeof options.factContext === 'function' ? options.factContext : null;
    this._baseClimate = {gameSeconds:this._platingDirector.gameSeconds, ambientCAt:this._platingDirector.ambientCAt};
    this._configureTableClimate();
    this._portions = restoreServings();
    this._singleServingReceipts = new Map();
    this._redeemedServingIds = new Set();
    this._redeemedDishUids = new Set();
    this._revokedServingIds = new Set();
    this._legacyServingRecords = new Map();
    this._cookingBridge = null;
    this._cookingBridgeCooking = null;
    this._servingBusy = false;

    /** @type {Map<string, object>} tableId -> tableMeta */
    this._tables = new Map();
    /** @type {Map<string, object>} actorId -> activeSession */
    this._sessionsByActor = new Map();
    /** @type {Map<string, object>} seatKey -> activeSession */
    this._sessionsBySeatKey = new Map();
    /** @type {Map<string, object>} commandId -> cached receipt */
    this._receiptsByCommandId = new Map();
    /** @type {Map<string, object>} servingId -> cached receipt */
    this._receiptsByServingId = new Map();

    this._servingSeq = 1;
    this._disposed = false;
    this._attachCookingBridge();
  }

  get socketRegistry() {
    return this._socketRegistry;
  }

  get platingDirector() {
    return this._platingDirector;
  }

  get disposed() {
    return this._disposed;
  }

  _isDishCurrentlyServed(uid) {
    if (!isMealId(uid)) return false;
    if (this._portions.dishes.has(uid) || this._redeemedDishUids.has(uid)) return true;
    for (const session of this._sessionsByActor.values()) {
      const inst = session?.currentServing?.dishInstance;
      if (inst && (inst.uid === uid || inst.instanceId === uid)) return true;
    }
    return false;
  }

  _getCurrentGameSeconds() {
    const clockSec = this._worldClock?.getTotalGameSeconds?.();
    if (typeof clockSec === 'number' && Number.isFinite(clockSec)) return clockSec;
    const cookSec = this._cookingSystem?._getCurrentGameSeconds?.();
    if (typeof cookSec === 'number' && Number.isFinite(cookSec)) return cookSec;
    return 0;
  }

  _revokeLegacyServing(servingId, { keepTombstone = false } = {}) {
    if (!isMealId(servingId)) return;
    this._legacyServingRecords.delete(servingId);
    this._cookingBridge?.revokeLegacyServing?.(servingId);
    if (keepTombstone) {
      this._revokedServingIds.add(servingId);
    }
  }

  _attachCookingBridge() {
    this._cookingBridge?.release();
    if (this._cookingBridgeCooking !== this._cookingSystem) {
      this._legacyServingRecords.clear();
    }
    this._cookingBridge = createDiningServingBridge(this._cookingSystem, {
      isDishServed: (uid) => this._isDishCurrentlyServed(uid),
      requiresPortionCommand: (uid) => Boolean(isMealId(uid) && this._authority?.resolve?.(uid)),
    });
    this._cookingBridgeCooking = this._cookingSystem;
    if (this._cookingBridge) {
      for (const servingId of this._redeemedServingIds) {
        this._cookingBridge.markRedeemed(`single:${servingId}`);
      }
      for (const state of this._portions.dishes.values()) {
        for (let rev = 1; rev <= state.revision; rev += 1) {
          this._cookingBridge.markRedeemed(`portion:${state.dishUid}#${rev}`);
        }
      }
    }
  }

  _configureTableClimate() {
    this._platingDirector.gameSeconds = this._worldClock?.getTotalGameSeconds?.bind(this._worldClock)
      ?? this._baseClimate.gameSeconds;
    this._platingDirector.ambientCAt = this._authority?.ambientCAt?.bind(this._authority)
      ?? this._baseClimate.ambientCAt;
  }

  _getOnFact() {
    return this._onFact ??
      (typeof this._authority?.onFact === 'function' ? this._authority.onFact : null);
  }

  _makeFactContext(dish, status) {
    const provider = this._factContext ??
      (typeof this._authority?.factContext === 'function' ? this._authority.factContext : null);
    if (!provider) return null;
    return (receipt, plan) => provider(receipt, { dish: dish ?? null, status: status ?? null, plan });
  }

  bindServices(services = {}) {
    if (!services || typeof services !== 'object') return this;
    if (services.diningAuthority !== undefined) this._authority = services.diningAuthority;
    if (services.onFact !== undefined) {
      this._onFact = typeof services.onFact === 'function' ? services.onFact : null;
    }
    if (services.factContext !== undefined) {
      this._factContext = typeof services.factContext === 'function' ? services.factContext : null;
    }
    if (services.transactionCoordinator !== undefined) {
      this._transactionCoordinator = services.transactionCoordinator || null;
    }
    if (services.economyLedger !== undefined) {
      this._economyLedger = services.economyLedger || null;
    }
    if (services.inventoryService !== undefined) {
      const nextInventory = services.inventoryService || null;
      if (nextInventory !== this._inventoryService) {
        const prevInventory = this._inventoryService;
        for (const [sid, rec] of Array.from(this._legacyServingRecords.entries())) {
          if (rec.inventoryRef === prevInventory) {
            this._legacyServingRecords.delete(sid);
          }
        }
        this._cookingBridge?.invalidateLegacyServings?.((v) => v.inventoryRef === prevInventory);
        this._inventoryService = nextInventory;
      }
    }
    if (services.cookingSystem !== undefined) {
      this._cookingSystem = services.cookingSystem || null;
      this._attachCookingBridge();
    }
    if (services.worldClock !== undefined) {
      this._worldClock = services.worldClock || null;
    }
    if (services.eventBus !== undefined) {
      this._eventBus = services.eventBus || null;
    }
    this._configureTableClimate();
    return this;
  }

  _buildSeatKey(tableId, seatIndex) {
    return `${tableId}::seat_${seatIndex | 0}`;
  }

  _buildSocketId(tableId, seatIndex) {
    return `${tableId}_seat_${seatIndex | 0}`;
  }

  /**
   * Registers an interactive dining table along with `seatCount` exclusive chair InteractionSockets
   * (`seated_table_dining_toast`) and links it to `TransactionCoordinator`.
   */
  registerDiningTableWithSeats(spec = {}) {
    if (this._disposed) {
      throw new Error('DiningSessionCoordinator is disposed');
    }
    const tableId = isNonEmptyString(spec.tableId) ? spec.tableId.trim() : 'tavern_table_main';
    const rawPos = spec.position || { x: 0, y: 0, z: 0 };
    const position = {
      x: isFiniteNumber(Number(rawPos.x)) ? Number(rawPos.x) : 0,
      y: isFiniteNumber(Number(rawPos.y)) ? Number(rawPos.y) : 0,
      z: isFiniteNumber(Number(rawPos.z)) ? Number(rawPos.z) : 0,
    };
    const seatCount = Math.max(1, Math.min(12, Math.floor(Number(spec.seatCount) || 4)));
    const seatRadiusM = isFiniteNumber(Number(spec.seatRadiusM))
      ? Math.max(0.45, Number(spec.seatRadiusM))
      : 0.72;
    const tablePlatingRadiusM = isFiniteNumber(Number(spec.tablePlatingRadiusM))
      ? Math.max(0.22, Number(spec.tablePlatingRadiusM))
      : 0.42;
    const tableTopY = isFiniteNumber(Number(spec.tableTopY))
      ? Number(spec.tableTopY)
      : position.y + 0.76;
    const maxRangeM = isFiniteNumber(Number(spec.maxRangeM)) ? Number(spec.maxRangeM) : 3.5;
    const merchantId = isNonEmptyString(spec.merchantId) ? spec.merchantId.trim() : null;
    const floorId = Number.isInteger(spec.floorId) ? spec.floorId : 0;

    const sockets = [];
    for (let i = 0; i < seatCount; i += 1) {
      const angle = (i / seatCount) * Math.PI * 2;
      const sinA = Math.sin(angle);
      const cosA = Math.cos(angle);
      const faceCenterYaw = angle + Math.PI;
      const socketId = this._buildSocketId(tableId, i);
      sockets.push({
        id: socketId,
        entityId: tableId,
        actionId: 'seated_table_dining_toast',
        floorId,
        label: `Dining Seat ${i + 1}`,
        contactLocal: {
          x: Number((sinA * seatRadiusM).toFixed(4)),
          y: 0,
          z: Number((cosA * seatRadiusM).toFixed(4)),
          yaw: faceCenterYaw,
        },
        approachLocal: {
          x: Number((sinA * (seatRadiusM + 0.55)).toFixed(4)),
          y: 0,
          z: Number((cosA * (seatRadiusM + 0.55)).toFixed(4)),
          yaw: faceCenterYaw,
        },
        exitLocal: {
          x: Number((sinA * (seatRadiusM + 0.68)).toFixed(4)),
          y: 0,
          z: Number((cosA * (seatRadiusM + 0.68)).toFixed(4)),
          yaw: angle,
        },
      });
    }

    const registeredSockets = this._socketRegistry.registerInteractable({
      entityId: tableId,
      floorId,
      sockets,
    });

    if (this._transactionCoordinator && typeof this._transactionCoordinator.registerDiningTable === 'function') {
      this._transactionCoordinator.registerDiningTable(tableId, {
        position,
        maxRangeM,
        merchantId,
      });
    }

    const tableMeta = {
      tableId,
      position,
      tableTopY,
      seatCount,
      seatRadiusM,
      tablePlatingRadiusM,
      maxRangeM,
      merchantId,
      floorId,
      socketIds: registeredSockets.map((s) => s.id),
    };
    this._tables.set(tableId, tableMeta);
    return tableMeta;
  }

  getTable(tableId) {
    return this._tables.get(tableId) || null;
  }

  getActiveSession(actorId) {
    return this._sessionsByActor.get(actorId) || null;
  }

  /**
   * Reserves an exclusive dining chair InteractionSocket for `actorId` and transitions into
   * the seated interaction state.
   */
  seatDiner(request = {}) {
    if (this._disposed) {
      return { ok: false, code: 'SESSION_TEARDOWN', reason: 'DiningSessionCoordinator is disposed' };
    }
    const actorId = isNonEmptyString(request.actorId) ? request.actorId.trim() : null;
    const tableId = isNonEmptyString(request.tableId) ? request.tableId.trim() : null;
    if (!actorId || !tableId) {
      return { ok: false, code: 'INVALID_REQUEST', reason: 'actorId and tableId are required' };
    }

    let table = this._tables.get(tableId);
    if (!table) {
      table = this.registerDiningTableWithSeats({
        tableId,
        position: request.tablePosition || { x: 0, y: 0, z: 0 },
      });
    }

    const existing = this._sessionsByActor.get(actorId);
    if (existing && existing.tableId === tableId) {
      if (request.seatIndex === undefined || existing.seatIndex === (request.seatIndex | 0)) {
        return {
          ok: true,
          alreadySeated: true,
          session: existing,
          reservation: existing.reservation,
          socketId: existing.socketId,
          seatIndex: existing.seatIndex,
        };
      }
    }

    let targetSeatIndex =
      request.seatIndex !== undefined && Number.isInteger(Number(request.seatIndex))
        ? Number(request.seatIndex)
        : null;
    let targetSocketId = isNonEmptyString(request.socketId) ? request.socketId.trim() : null;

    if (targetSocketId === null && targetSeatIndex !== null) {
      targetSocketId = this._buildSocketId(tableId, targetSeatIndex);
    }
    if (targetSocketId === null) {
      const entitySockets = this._socketRegistry.getEntitySockets(tableId);
      const freeSock = entitySockets.find((s) => s.occupancy === 'free' && !s.disposed);
      if (!freeSock) {
        return {
          ok: false,
          code: 'SOCKET_OCCUPIED',
          reason: `All seats at dining table "${tableId}" are currently occupied`,
        };
      }
      targetSocketId = freeSock.id;
    }

    if (targetSeatIndex === null) {
      const idxMatch = targetSocketId.match(/_seat_(\d+)$/);
      targetSeatIndex = idxMatch ? Number(idxMatch[1]) : 0;
    }

    const angle = (targetSeatIndex / table.seatCount) * Math.PI * 2;
    const defaultStartPos = {
      x: table.position.x + Math.sin(angle) * (table.seatRadiusM + 0.52),
      y: table.position.y,
      z: table.position.z + Math.cos(angle) * (table.seatRadiusM + 0.52),
    };
    const actorObj = request.actor || {
      id: actorId,
      position: { ...defaultStartPos },
      rotation: { x: 0, y: angle + Math.PI, z: 0 },
      floorId: table.floorId,
    };
    const entityObj = request.entityObject3D || {
      id: tableId,
      position: { ...table.position },
      rotation: { x: 0, y: 0, z: 0 },
    };

    const beginRes = this._socketRegistry.beginInteraction(
      {
        actorId,
        actionId: 'seated_table_dining_toast',
        targetEntityId: tableId,
        socketId: targetSocketId,
        sessionId: this._sessionId,
        cancelPrevious: request.cancelPrevious ?? false,
      },
      {
        ...(request.context || {}),
        actor: actorObj,
        entityObject3D: entityObj,
      }
    );

    if (!beginRes.ok) {
      return {
        ok: false,
        code: beginRes.code,
        cancelReason: beginRes.cancelReason,
        occupantId: beginRes.occupantId ?? null,
      };
    }

    const driver = beginRes.driver;
    if (request.autoAdvanceToActive !== false) {
      for (let stepIdx = 0; stepIdx < 64 && driver.phase !== 'Active' && driver.phase !== 'Idle'; stepIdx += 1) {
        driver.step(0.05);
      }
      if (driver.phase !== 'Active') {
        return {
          ok: false,
          code: driver.cancelReason || 'CLEARANCE_BLOCKED',
          cancelReason: driver.cancelReason,
          phase: driver.phase,
        };
      }
    }

    const seatKey = this._buildSeatKey(tableId, targetSeatIndex);
    const session = {
      actorId,
      tableId,
      seatIndex: targetSeatIndex,
      seatKey,
      socketId: targetSocketId,
      reservation: beginRes.reservation,
      driver,
      actor: actorObj,
      state: 'seated',
      currentServing: null,
    };

    this._sessionsByActor.set(actorId, session);
    this._sessionsBySeatKey.set(seatKey, session);

    return {
      ok: true,
      alreadySeated: false,
      session,
      reservation: beginRes.reservation,
      socketId: targetSocketId,
      seatIndex: targetSeatIndex,
      phase: driver.phase,
    };
  }

  /**
   * Submits a single authoritative `PurchaseMealCommand` to `TransactionCoordinator` and spawns
   * strictly 1 3D plated tableware assembly onto the diner's reserved seat.
   * Replaying the same `commandId` is 100% idempotent across both currency ledger and 3D scene!
   */
  orderTavernMeal(command = {}) {
    if (this._disposed) {
      return { ok: false, code: 'SESSION_TEARDOWN', reason: 'DiningSessionCoordinator is disposed' };
    }
    const commandId = isNonEmptyString(command.commandId) ? command.commandId.trim() : null;
    if (!commandId) {
      return { ok: false, code: 'INVALID_AMOUNT', reason: 'commandId is required for orderTavernMeal' };
    }

    if (this._receiptsByCommandId.has(commandId)) {
      const cached = this._receiptsByCommandId.get(commandId);
      const replayPlating = this._platingDirector.serveOrderOntoDiningTable3D({
        servingId: cached.servingId,
        commandId,
        tableId: cached.tableId,
        seatIndex: cached.seatIndex,
        dishId: cached.recipeId,
        drinkId: cached.drinkId,
      });
      return {
        ...cached,
        platedOrder: replayPlating,
        idempotentReplay: true,
      };
    }

    if (!this._transactionCoordinator || typeof this._transactionCoordinator.purchaseMeal !== 'function') {
      return {
        ok: false,
        code: 'TRANSACTION_ROLLED_BACK',
        reason: 'TransactionCoordinator is required for tavern meal purchases',
      };
    }

    const actorId = isNonEmptyString(command.actorId) ? command.actorId.trim() : 'player';
    const tableId = isNonEmptyString(command.tableId) ? command.tableId.trim() : 'tavern_table_main';
    let session = this._sessionsByActor.get(actorId);

    if (!session || session.tableId !== tableId) {
      if (command.autoSeat === true) {
        const seatRes = this.seatDiner({
          actorId,
          tableId,
          seatIndex: command.seatIndex,
          actor: command.actor,
        });
        if (!seatRes.ok) {
          return seatRes;
        }
        session = seatRes.session;
      } else {
        return {
          ok: false,
          code: 'SEAT_NOT_RESERVED',
          reason: `Actor "${actorId}" must reserve a seat at table "${tableId}" before ordering`,
        };
      }
    }

    const table = this._tables.get(tableId);
    if (
      command.unitPriceGp !== undefined ||
      command.unitPriceCp !== undefined ||
      (this._cookingSystem && command.recipeId)
    ) {
      // Auto-register menu recipe price if not yet registered and no explicit price override was passed
      if (
        command.unitPriceGp === undefined &&
        command.unitPriceCp === undefined &&
        typeof this._transactionCoordinator.registerMenuRecipe === 'function' &&
        !this._transactionCoordinator._menuCatalog?.has?.(command.recipeId)
      ) {
        const defaultPriceGp = isFiniteNumber(Number(command.fallbackPriceGp))
          ? Math.max(1, Math.round(Number(command.fallbackPriceGp)))
          : 18;
        this._transactionCoordinator.registerMenuRecipe(command.recipeId, {
          priceGp: defaultPriceGp,
          grantToInventory: false,
        });
      }
    }

    const mealRes = this._transactionCoordinator.purchaseMeal({
      commandId,
      actorId,
      sessionId: command.sessionId || this._sessionId,
      tableId,
      recipeId: command.recipeId,
      quantity: command.quantity ?? 1,
      expectedRevision: command.expectedRevision,
      distanceM: command.distanceM ?? 0.8,
      actorPosition: command.actorPosition ?? table?.position,
      unitPriceGp: command.unitPriceGp,
      unitPriceCp: command.unitPriceCp,
    });

    if (!mealRes.ok) {
      return {
        ...mealRes,
        platedOrder: null,
      };
    }

    const servingId =
      Array.isArray(mealRes.servingIds) && mealRes.servingIds.length > 0
        ? mealRes.servingIds[0]
        : `srv_${commandId}_1`;

    const platedOrder = this._platingDirector.serveOrderOntoDiningTable3D({
      servingId,
      commandId,
      transactionId: mealRes.transactionId,
      settledViaLedger: true,
      totalBillGp: mealRes.totalBillGp,
      tableId,
      tableWorldPos: table ? table.position : { x: 0, y: 0, z: 0 },
      tableTopY: table ? table.tableTopY : 0.76,
      seatIndex: session.seatIndex,
      maxSeats: table ? table.seatCount : 4,
      tableRadiusM: table ? table.tablePlatingRadiusM : 0.42,
      customerId: actorId,
      isPlayerOrder: true,
      dishId: command.recipeId,
      drinkId: command.drinkId,
      dishVesselId: command.dishVesselId,
      drinkVesselId: command.drinkVesselId,
    });

    const servingMeta = {
      source: 'tavern_purchase',
      servingId,
      commandId,
      transactionId: mealRes.transactionId,
      recipeId: command.recipeId,
      drinkId: command.drinkId || null,
      dishInstance: command.dishInstance || null,
      totalBillGp: mealRes.totalBillGp,
      balanceAfterGp: mealRes.balanceAfterGp,
      orderId: platedOrder.orderId,
      seatKey: platedOrder.seatKey,
    };
    if (session.currentServing?.servingId && session.currentServing.servingId !== servingId) {
      this._revokeLegacyServing(session.currentServing.servingId, { keepTombstone: true });
    }
    session.currentServing = servingMeta;
    session.state = 'served';

    const receipt = {
      ok: true,
      source: 'tavern_purchase',
      commandId,
      servingId,
      transactionId: mealRes.transactionId,
      tableId,
      seatIndex: session.seatIndex,
      recipeId: command.recipeId,
      drinkId: command.drinkId || null,
      totalBillGp: mealRes.totalBillGp,
      balanceAfterGp: mealRes.balanceAfterGp,
      platedOrder,
      idempotentReplay: Boolean(mealRes.idempotentReplay || platedOrder.idempotentReplay),
    };

    this._receiptsByCommandId.set(commandId, receipt);
    this._receiptsByServingId.set(servingId, receipt);
    return receipt;
  }

  /**
   * Serves a dish already cooked by the player at a campfire/hearth from authoritative
   * InventoryService / CookingSystem onto the reserved dining table seat (`totalBillGp = 0`).
   * Replaying the same `commandId` or `servingId` is 100% idempotent!
   */
  serveCookedDishFromInventory(request = {}) {
    if (this._disposed) {
      return { ok: false, code: 'SESSION_TEARDOWN', reason: 'DiningSessionCoordinator is disposed' };
    }
    if (!request || typeof request !== 'object' || Array.isArray(request)) {
      return { ok: false, code: 'INVALID_REQUEST', reason: 'invalid_request' };
    }
    const cmdProp = readOwnDataProp(request, 'commandId');
    const srvProp = readOwnDataProp(request, 'servingId');
    const actorProp = readOwnDataProp(request, 'actorId');
    const tableProp = readOwnDataProp(request, 'tableId');
    const uidProp = readOwnDataProp(request, 'dishUid');
    const instProp = readOwnDataProp(request, 'instanceId');
    const itemProp = readOwnDataProp(request, 'dishItemId');
    const recProp = readOwnDataProp(request, 'recipeId');
    const uninstProp = readOwnDataProp(request, 'uninstancedOnly');
    const expProp = readOwnDataProp(request, 'expiresAtGameSec');
    if (
      cmdProp.invalid ||
      srvProp.invalid ||
      actorProp.invalid ||
      tableProp.invalid ||
      uidProp.invalid ||
      instProp.invalid ||
      itemProp.invalid ||
      recProp.invalid ||
      uninstProp.invalid ||
      expProp.invalid
    ) {
      return { ok: false, code: 'INVALID_REQUEST', reason: 'invalid_request' };
    }
    const hasExplicitCmd = cmdProp.present && cmdProp.value !== undefined;
    const hasExplicitSrv = srvProp.present && srvProp.value !== undefined;
    const hasExplicitUid = uidProp.present && uidProp.value !== undefined;
    const hasExplicitInst = instProp.present && instProp.value !== undefined;
    const hasExplicitItem = itemProp.present && itemProp.value !== undefined;
    const hasExplicitRec = recProp.present && recProp.value !== undefined;
    const hasExplicitUninst = uninstProp.present && uninstProp.value !== undefined;
    const hasExplicitExp = expProp.present && expProp.value !== undefined && expProp.value !== null;
    if (
      (hasExplicitCmd && !isNonEmptyString(cmdProp.value)) ||
      (hasExplicitSrv && !isNonEmptyString(srvProp.value)) ||
      (hasExplicitUid && !isMealId(uidProp.value)) ||
      (hasExplicitInst && !isMealId(instProp.value)) ||
      (hasExplicitItem && !isMealId(itemProp.value)) ||
      (hasExplicitRec && !isMealId(recProp.value)) ||
      (hasExplicitUninst && typeof uninstProp.value !== 'boolean') ||
      (hasExplicitExp && (typeof expProp.value !== 'number' || !Number.isFinite(expProp.value) || expProp.value < 0))
    ) {
      return { ok: false, code: 'INVALID_REQUEST', reason: 'invalid_request' };
    }
    const reqExpiresAtGameSec = hasExplicitExp ? expProp.value : null;
    const commandId = hasExplicitCmd
      ? cmdProp.value.trim()
      : `cmd_serve_cooked_${this._servingSeq}`;
    const explicitServingId = hasExplicitSrv ? srvProp.value.trim() : null;
    const reqDishUid = hasExplicitUid ? uidProp.value : null;
    const reqInstanceId = hasExplicitInst ? instProp.value : null;
    const reqDishItemId = hasExplicitItem ? itemProp.value : null;
    const reqRecipeId = hasExplicitRec ? recProp.value : null;
    const reqUninstancedOnly = hasExplicitUninst ? uninstProp.value : false;
    if (reqInstanceId && reqUninstancedOnly) {
      return { ok: false, code: 'INVALID_REQUEST', reason: 'invalid_request' };
    }
    const reqActorId = isNonEmptyString(actorProp.value) ? actorProp.value.trim() : null;
    const reqTableId = isNonEmptyString(tableProp.value) ? tableProp.value.trim() : null;

    const matchesCachedServe = (cached) => {
      if (explicitServingId && cached.servingId !== explicitServingId) return false;
      if (hasExplicitCmd && cached.commandId !== commandId) return false;
      if (reqActorId && cached.actorId && cached.actorId !== reqActorId) return false;
      if (reqTableId && cached.tableId !== reqTableId) return false;
      if (reqDishUid && (cached.dishInstance?.uid ?? cached.dishUid) && (cached.dishInstance?.uid ?? cached.dishUid) !== reqDishUid) {
        return false;
      }
      if (reqInstanceId && cached.dishInstance?.instanceId !== reqInstanceId) return false;
      if (reqDishItemId && cached.deductedItemId && cached.deductedItemId !== reqDishItemId) return false;
      if (reqRecipeId && cached.recipeId && cached.recipeId !== reqRecipeId) return false;
      return true;
    };

    if (explicitServingId && this._receiptsByServingId.has(explicitServingId)) {
      const cached = this._receiptsByServingId.get(explicitServingId);
      if (!matchesCachedServe(cached)) {
        return { ok: false, code: 'COMMAND_CONFLICT', reason: 'command_conflict' };
      }
      const replayPlating = this._platingDirector.serveOrderOntoDiningTable3D({
        servingId: cached.servingId,
        commandId: cached.commandId,
        tableId: cached.tableId,
        seatIndex: cached.seatIndex,
      });
      return { ...cached, platedOrder: replayPlating, idempotentReplay: true };
    }
    if (this._receiptsByCommandId.has(commandId)) {
      const cached = this._receiptsByCommandId.get(commandId);
      if (!matchesCachedServe(cached)) {
        return { ok: false, code: 'COMMAND_CONFLICT', reason: 'command_conflict' };
      }
      const replayPlating = this._platingDirector.serveOrderOntoDiningTable3D({
        servingId: cached.servingId,
        commandId: cached.commandId,
        tableId: cached.tableId,
        seatIndex: cached.seatIndex,
      });
      return { ...cached, platedOrder: replayPlating, idempotentReplay: true };
    }
    if (explicitServingId && this._redeemedServingIds.has(explicitServingId)) {
      return { ok: false, code: 'SERVING_ALREADY_REDEEMED', reason: 'serving_already_redeemed' };
    }
    if (explicitServingId && this._revokedServingIds.has(explicitServingId)) {
      return { ok: false, code: 'SERVING_EXPIRED', reason: 'serving_expired' };
    }

    const actorId = reqActorId || 'player';
    const tableId = reqTableId || 'tavern_table_main';
    let session = this._sessionsByActor.get(actorId);
    const needsAutoSeat = !session || session.tableId !== tableId;
    if (needsAutoSeat && request.autoSeat !== true) {
      return {
        ok: false,
        code: 'SEAT_NOT_RESERVED',
        reason: `Actor "${actorId}" must reserve a seat at table "${tableId}" before serving a cooked dish`,
      };
    }

    if (reqDishUid && this._portions.dishes.has(reqDishUid)) {
      return { ok: false, reason: 'dish_already_served' };
    }
    if ((reqDishUid && this._isDishCurrentlyServed(reqDishUid)) ||
        (reqInstanceId && this._isDishCurrentlyServed(reqInstanceId))) {
      return { ok: false, code: 'DISH_ALREADY_SERVED', reason: 'dish_already_served' };
    }

    const verifyDishNarrowing = (d) => {
      if (reqInstanceId && d.instanceId !== reqInstanceId) return false;
      if (reqUninstancedOnly && d.instanceId !== undefined) return false;
      if (reqDishItemId) {
        if (d.itemId) {
          if (d.itemId !== reqDishItemId) return false;
        } else if (d.recipeId && reqDishItemId !== `dish_${d.recipeId}` && reqDishItemId !== d.recipeId) {
          return false;
        }
      }
      if (reqRecipeId && d.recipeId !== reqRecipeId) return false;
      return true;
    };

    const hasPouch = Boolean(this._cookingSystem && Array.isArray(this._cookingSystem.cookedDishes));
    const pouch = hasPouch ? this._cookingSystem.cookedDishes : [];
    let cookedDish = null;
    let cookedIdx = -1;

    if (reqDishUid) {
      if (!hasPouch) {
        return { ok: false, code: 'DISH_NOT_FOUND', reason: 'dish_not_found' };
      }
      const hits = [];
      for (let i = 0; i < pouch.length; i += 1) {
        const d = pouch[i];
        if (d && (d.uid === reqDishUid || (d.instanceId && d.instanceId === reqDishUid))) {
          hits.push(i);
        }
      }
      if (hits.length > 1) {
        return { ok: false, code: 'AMBIGUOUS_DISH', reason: 'ambiguous_dish' };
      }
      if (hits.length === 0) {
        return { ok: false, code: 'DISH_NOT_FOUND', reason: 'dish_not_found' };
      }
      const candidate = pouch[hits[0]];
      if (!verifyDishNarrowing(candidate)) {
        return { ok: false, code: 'DISH_MISMATCH', reason: 'dish_mismatch' };
      }
      cookedIdx = hits[0];
      cookedDish = candidate;
    } else if (reqInstanceId) {
      if (hasPouch) {
        const hits = [];
        for (let i = 0; i < pouch.length; i += 1) {
          if (pouch[i]?.instanceId === reqInstanceId) hits.push(i);
        }
        if (hits.length > 1) {
          return { ok: false, code: 'AMBIGUOUS_DISH', reason: 'ambiguous_dish' };
        }
        if (hits.length === 0) {
          return { ok: false, code: 'DISH_NOT_FOUND', reason: 'dish_not_found' };
        }
        const candidate = pouch[hits[0]];
        if (!verifyDishNarrowing(candidate)) {
          return { ok: false, code: 'DISH_MISMATCH', reason: 'dish_mismatch' };
        }
        cookedIdx = hits[0];
        cookedDish = candidate;
      } else if (!this._inventoryService) {
        return { ok: false, code: 'DISH_NOT_FOUND', reason: 'dish_not_found' };
      }
    } else if (reqDishItemId || reqRecipeId) {
      if (hasPouch) {
        const idx = pouch.findIndex((d) => d && d.instanceId === undefined && verifyDishNarrowing(d));
        if (idx >= 0) {
          cookedIdx = idx;
          cookedDish = pouch[idx];
        }
      }
    }

    if (cookedDish) {
      if (cookedDish.instanceId !== undefined && !isMealId(cookedDish.instanceId)) {
        return { ok: false, code: 'INVALID_DISH_SOURCE', reason: 'invalid_dish_source' };
      }
      if (this._isDishCurrentlyServed(cookedDish.uid) ||
          (cookedDish.instanceId && this._isDishCurrentlyServed(cookedDish.instanceId))) {
        return { ok: false, code: 'DISH_ALREADY_SERVED', reason: 'dish_already_served' };
      }
      if (this._authority?.resolve?.(cookedDish.uid) ||
          (cookedDish.instanceId && this._authority?.resolve?.(cookedDish.instanceId))) {
        return { ok: false, reason: 'portion_command_required' };
      }
    }

    const dishItemId =
      reqDishItemId ||
      cookedDish?.itemId ||
      (reqRecipeId
        ? reqRecipeId.startsWith('dish_')
          ? reqRecipeId
          : `dish_${reqRecipeId}`
        : null);

    let removeSpec = null;
    if (this._inventoryService) {
      const effectiveInstanceId = cookedDish ? (cookedDish.instanceId ?? null) : reqInstanceId;
      if (effectiveInstanceId !== null) {
        if (!isMealId(effectiveInstanceId)) {
          return { ok: false, code: 'INVALID_DISH_SOURCE', reason: 'invalid_dish_source' };
        }
        const instEntry = this._inventoryService.getEntryByInstanceId?.(actorId, effectiveInstanceId);
        const fallbackIds = [reqRecipeId ? `dish_${reqRecipeId}` : null, reqRecipeId].filter(isMealId);
        const idMatches = cookedDish
          ? matchesDishItemId(instEntry?.id, cookedDish, fallbackIds)
          : Boolean(instEntry && (!dishItemId || instEntry.id === dishItemId));
        if (!instEntry || !idMatches) {
          return {
            ok: false,
            code: 'MISSING_DISH_IN_INVENTORY',
            reason: `Cooked dish "${String(dishItemId || reqRecipeId || reqDishUid)}" is not present in actor "${actorId}" inventory`,
          };
        }
        removeSpec = { itemId: instEntry.id, instanceId: effectiveInstanceId, quantity: 1 };
      } else {
        const candidates = [
          ...new Set(
            [
              dishItemId,
              cookedDish?.itemId,
              cookedDish?.recipeId ? `dish_${cookedDish.recipeId}` : null,
              cookedDish?.recipeId,
              reqRecipeId,
            ].filter(isMealId)
          ),
        ];
        for (const cid of candidates) {
          if (this._inventoryService.hasItem(actorId, { itemId: cid, uninstancedOnly: true }, 1)) {
            removeSpec = { itemId: cid, quantity: 1, uninstancedOnly: true };
            break;
          }
        }
        if (!removeSpec) {
          return {
            ok: false,
            code: 'MISSING_DISH_IN_INVENTORY',
            reason: `Cooked dish "${String(dishItemId || reqRecipeId || reqDishUid)}" is not present in actor "${actorId}" inventory`,
          };
        }
      }
    } else if (!cookedDish) {
      return {
        ok: false,
        code: 'DISH_NOT_FOUND',
        reason: 'dish_not_found',
      };
    }

    const tableExistedBefore = this._tables.has(tableId);
    let autoSeated = false;
    if (needsAutoSeat) {
      const seatRes = this.seatDiner({
        actorId,
        tableId,
        seatIndex: request.seatIndex,
        actor: request.actor,
      });
      if (!seatRes.ok) {
        if (!tableExistedBefore && this._tables.has(tableId)) {
          this._socketRegistry?.unregisterEntity?.(tableId);
          this._tables.delete(tableId);
        }
        return seatRes;
      }
      session = seatRes.session;
      autoSeated = !seatRes.alreadySeated;
    }

    const prevServingSeq = this._servingSeq;
    const nextServingSeq = explicitServingId ? this._servingSeq : this._servingSeq + 1;
    const servingId = explicitServingId || `srv_lunchbox_${prevServingSeq}_${commandId}`;
    const recipeId = cookedDish?.recipeId || reqRecipeId || dishItemId;
    const table = this._tables.get(tableId);
    const invSavepoint = removeSpec && this._inventoryService ? this._inventoryService.createSavepoint() : null;
    const hadOrderOnSeat = Boolean(this._platingDirector?.activeSeatOrders?.has?.(session.seatKey));
    const platingSnapshot =
      hadOrderOnSeat && typeof this._platingDirector?.serializeState === 'function'
        ? this._platingDirector.serializeState()
        : null;
    const prevOrderSeq = this._platingDirector?._orderSeq;
    const prevSessionServing = session.currentServing;
    const prevSessionState = session.state;
    let registeredLegacyVoucher = false;

    const rollbackServe = () => {
      if (registeredLegacyVoucher) {
        this._revokeLegacyServing(servingId, { keepTombstone: false });
        registeredLegacyVoucher = false;
      }
      if (invSavepoint && this._inventoryService) {
        this._inventoryService.rollbackToSavepoint(invSavepoint);
      }
      try {
        if (platingSnapshot && typeof this._platingDirector?.restoreState === 'function') {
          this._platingDirector.restoreState(platingSnapshot);
        } else {
          this._platingDirector?.clearFinishedTableware3D?.({ servingId, forceClearUnfinished: true });
          if (prevOrderSeq !== undefined && this._platingDirector) {
            this._platingDirector._orderSeq = prevOrderSeq;
          }
        }
      } catch {
        // Best-effort plating cleanup on rollback.
      }
      this._servingSeq = prevServingSeq;
      session.currentServing = prevSessionServing;
      session.state = prevSessionState;
      if (autoSeated) {
        this.leaveTable(actorId);
      }
      if (!tableExistedBefore && this._tables.has(tableId)) {
        this._socketRegistry?.unregisterEntity?.(tableId);
        this._tables.delete(tableId);
      }
    };

    let deferredEvents = [];
    let receipt = null;
    try {
      let deductedSlotIndex = null;
      let remRes = null;
      if (removeSpec && this._inventoryService) {
        if (!cookedDish && removeSpec.uninstancedOnly === true) {
          const slots = this._inventoryService.getInventory?.(actorId);
          if (Array.isArray(slots)) {
            const foundIdx = slots.findIndex(
              (s) => s && s.id === removeSpec.itemId && s.instanceId === undefined && s.quantity > 0
            );
            if (foundIdx >= 0) deductedSlotIndex = foundIdx;
          }
        }
        remRes = this._inventoryService.removeItems(actorId, [removeSpec], { suppressBusPublish: true });
        if (!verifyRemovedDishSpec(removeSpec, remRes)) {
          rollbackServe();
          return {
            ok: false,
            code: 'MISSING_DISH_IN_INVENTORY',
            reason: `Cooked dish "${String(dishItemId || reqRecipeId || reqDishUid)}" is not present in actor "${actorId}" inventory`,
          };
        }
        if (Array.isArray(remRes.events)) deferredEvents = remRes.events;
      }

      const platedOrder = this._platingDirector.serveOrderOntoDiningTable3D({
        servingId,
        commandId,
        settledViaLedger: true,
        totalBillGp: 0,
        tableId,
        tableWorldPos: table ? table.position : { x: 0, y: 0, z: 0 },
        tableTopY: table ? table.tableTopY : 0.76,
        seatIndex: session.seatIndex,
        maxSeats: table ? table.seatCount : 4,
        tableRadiusM: table ? table.tablePlatingRadiusM : 0.42,
        customerId: actorId,
        isPlayerOrder: true,
        dishId: recipeId,
        dishThermalStatus: cookedDish?.thermalStatus ?? null,
        drinkId: request.drinkId,
        dishVesselId: request.dishVesselId || cookedDish?.tablewareId,
        drinkVesselId: request.drinkVesselId,
      });
      if (!platedOrder || typeof platedOrder !== 'object') {
        rollbackServe();
        return { ok: false, code: 'PLATING_FAILED', reason: 'plating_failed' };
      }

      let legacySlot = null;
      const deductedItemId = removeSpec?.itemId ?? (!cookedDish ? (dishItemId || recipeId) : null);
      if (this._inventoryService && !cookedDish && removeSpec?.instanceId === undefined) {
        if (this._inventoryService) {
          legacySlot = {
            itemId: deductedItemId,
            uninstancedOnly: true,
            quantity: 1,
            slotIndex: deductedSlotIndex,
            inventoryRevision: Number.isSafeInteger(remRes?.committedRevision) ? remRes.committedRevision : null,
            inventoryCommandId: isMealId(remRes?.commandId) ? remRes.commandId : null,
          };
        }
        const legacyRecord = Object.freeze({
          actorId,
          servingId,
          redemptionKey: `single:${servingId}`,
          recipeId,
          itemId: deductedItemId,
          uninstancedOnly: true,
          quantity: 1,
          slotIndex: legacySlot ? legacySlot.slotIndex : null,
          inventoryRevision: legacySlot ? legacySlot.inventoryRevision : null,
          inventoryCommandId: legacySlot ? legacySlot.inventoryCommandId : null,
          expiresAtGameSec: reqExpiresAtGameSec,
          inventoryRef: this._inventoryService ?? null,
        });
        if (this._cookingBridge) {
          const handle = this._cookingBridge.registerLegacyServing?.(legacyRecord);
          if (!handle) {
            rollbackServe();
            return { ok: false, code: 'SERVING_CONFLICT', reason: 'unverified_deduction' };
          }
          registeredLegacyVoucher = true;
        }
        this._legacyServingRecords.set(servingId, legacyRecord);
      }

      if (cookedIdx >= 0 && hasPouch) {
        pouch.splice(cookedIdx, 1);
      }
      this._servingSeq = nextServingSeq;
      if (prevSessionServing?.servingId && prevSessionServing.servingId !== servingId) {
        this._revokeLegacyServing(prevSessionServing.servingId, { keepTombstone: true });
      }

      const servingMeta = {
        source: 'cooked_inventory',
        servingId,
        commandId,
        transactionId: null,
        recipeId,
        deductedItemId,
        ...(legacySlot ? { deductedSlot: legacySlot } : {}),
        ...(reqExpiresAtGameSec !== null ? { expiresAtGameSec: reqExpiresAtGameSec } : {}),
        drinkId: request.drinkId || null,
        dishInstance: cookedDish,
        totalBillGp: 0,
        orderId: platedOrder.orderId,
        seatKey: platedOrder.seatKey,
      };
      session.currentServing = servingMeta;
      session.state = 'served';

      receipt = {
        ok: true,
        source: 'cooked_inventory',
        actorId,
        commandId,
        servingId,
        tableId,
        seatIndex: session.seatIndex,
        recipeId,
        ...(deductedItemId ? { deductedItemId } : {}),
        drinkId: request.drinkId || null,
        dishInstance: cookedDish,
        ...(cookedDish?.uid ? { dishUid: cookedDish.uid } : {}),
        totalBillGp: 0,
        platedOrder,
        idempotentReplay: Boolean(platedOrder.idempotentReplay),
      };
      this._receiptsByCommandId.set(commandId, receipt);
      this._receiptsByServingId.set(servingId, receipt);
    } catch {
      rollbackServe();
      return { ok: false, code: 'PLATING_FAILED', reason: 'plating_failed' };
    }

    const projectionFailed = publishDeferredEvents(
      this._eventBus || this._inventoryService?._eventBus || null,
      deferredEvents
    );
    return projectionFailed ? { ...receipt, projectionFailed: true } : receipt;
  }

  // One cooked item buys the entire plate. Its first portion transfers ownership
  // from the pouch to this table. Only the last portion can return a vessel.
  servingState(dishUid) {
    const state = this._portions.dishes.get(dishUid);
    if (!state) return null;
    const {tableId,revision,remaining,binding} = state;
    return {dishUid,tableId,revision,remaining,portions:binding.portions,recipeId:binding.recipeId};
  }

  consumePortion(command) {
    if (this._disposed || this._servingBusy) return {ok:false,reason:'unavailable'};
    if (!validServingCommand(command)) return {ok:false,reason:'invalid_command'};
    const {receipts,dishes} = this._portions;
    if (receipts.has(servingKey(command))) return commitServing({command,state:{receipts}});
    this._servingBusy = true;
    try {
      const {actorId,dishUid} = command;
      const authority = this._authority, source = authority?.resolve?.(dishUid);
      if (!source || !isMealId(source.ownerId) || !isMealId(source.tableId) ||
          (source.dishUid != null && source.dishUid !== dishUid))
        return {ok:false,reason:'unknown_dish'};
      const binding = readMealBinding(source.servingSpec,authority);
      const session = this._sessionsByActor.get(actorId), table = this._tables.get(source.tableId);
      if (!table || !session || session.tableId !== table.tableId || session.driver.phase !== 'Active' ||
          session.socketId !== table.socketIds[session.seatIndex] ||
          this._socketRegistry.getActiveReservationForActor(actorId) !== session.reservation ||
          this._socketRegistry.getSocket(session.socketId)?.occupantId !== actorId)
        return {ok:false,reason:'seat_not_reserved'};
      const pos = authority.positionOf?.(actorId);
      if (!pos || ![pos.x,pos.y,pos.z].every(Number.isFinite) ||
          Math.hypot(pos.x-table.position.x,pos.y-table.position.y,pos.z-table.position.z) > table.maxRangeM ||
          authority.authorize?.({actorId,dishUid,tableId:table.tableId,ownerId:source.ownerId,
            seatIndex:session.seatIndex}) !== true) return {ok:false,reason:'denied'};
      const opened = dishes.get(dishUid);
      if (opened && (opened.ownerId !== source.ownerId || opened.tableId !== table.tableId ||
          JSON.stringify(opened.binding) !== JSON.stringify(binding))) return {ok:false,reason:'source_changed'};
      const matches = this._cookingSystem?.cookedDishes?.filter(d => d.uid === dishUid);
      if (!matches || matches.length !== (opened ? 0 : 1) || !this._inventoryService)
        return {ok:false,reason:'invalid_dish_source'};
      const dish = opened?.dish ?? matches[0];
      if (dish.instanceId !== undefined && !isMealId(dish.instanceId))
        return {ok:false,reason:'invalid_dish_source'};
      if (dish.recipeId !== binding.recipeId || dish.itemId !== binding.foodItemId)
        return {ok:false,reason:'dish_mismatch'};
      const state = opened ?? {dishUid,binding,dish:structuredClone(dish),ownerId:source.ownerId,
        tableId:table.tableId,remaining:binding.portions,revision:0,commands:[]};
      return commitServing({
        binding,
        command,
        state: { ...state, receipts },
        transact: (plan) => this._commitPortion(state, plan),
        onFact: this._getOnFact(),
        factContext: this._makeFactContext(state.dish, state.dish.thermalStatus),
      });
    } catch {
      return {ok:false,reason:'invalid_meal_source'};
    } finally {
      this._servingBusy = false;
    }
  }

  _commitPortion(state,plan) {
    const inventory = this._inventoryService, cooking = this._cookingSystem;
    const savepoint = inventory.createSavepoint();
    const before = {cookedDishes:cooking.cookedDishes.slice(),activeMealBuff:cooking.activeMealBuff,
      companionTableAffinity:structuredClone(cooking.companionTableAffinity),
      dishSeq:cooking._dishSeq,domainCmdSeq:cooking._domainCmdSeq};
    const beforeRedeemed = this._cookingBridge?.captureSnapshot();
    const prevState = {remaining:state.remaining,revision:state.revision,commandsLen:state.commands.length};
    const rKey = servingKey(plan.command);
    const hadReceipt = this._portions.receipts.has(rKey);
    const hadDish = this._portions.dishes.has(state.dishUid);
    const events = [], quiet = {suppressBusPublish:true};
    const redemptionKey = `portion:${state.dishUid}#${plan.revision}`;
    let grantHandle = null;
    let receipt;
    try {
      if (state.revision === 0) {
        const removeSpec = isMealId(state.dish?.instanceId)
          ? { itemId: plan.foodItemId, instanceId: state.dish.instanceId, quantity: 1 }
          : { itemId: plan.foodItemId, quantity: 1, uninstancedOnly: true };
        const debit = inventory.removeItems(state.ownerId, [removeSpec], quiet);
        if (!verifyRemovedDishSpec(removeSpec, debit)) throw debit || { reason: 'dish_not_found' };
        events.push(...debit.events);
      }
      if (plan.returnItemId) {
        const credit = inventory.addItems(state.ownerId,[{itemId:plan.returnItemId,quantity:1}],quiet);
        if (!credit.ok) throw credit;
        events.push(...credit.events);
      }
      const mealCtx = {
        alreadyConsumedFromInventory:true,actorId:plan.command.actorId,
        partyCompanionIds:[plan.command.actorId],suppressServingReceipt:true,
      };
      grantHandle = this._cookingBridge?.issueDeductionGrant(mealCtx, {
        actorId: plan.command.actorId,
        dishUid: state.dishUid,
        instanceId: state.dish?.instanceId ?? null,
        itemId: state.dish?.itemId ?? plan.foodItemId,
        recipeId: state.dish?.recipeId ?? plan.recipeId,
        servingId: state.dishUid,
        redemptionKey,
        source: 'cooked_inventory',
        isPortion: true,
      });
      const effect = cooking.consumeMeal(structuredClone(state.dish), mealCtx);
      if (effect?.ok !== true) throw effect;
      receipt = recordServing(state,plan.command,this._portions.receipts);
      if (!effect.isDubious && cooking.activeMealBuff) {
        this._cookingBridge?.recordActiveMealReceipt?.(receipt);
      }
      this._portions.dishes.set(state.dishUid,state);
      this._cookingBridge?.markRedeemed(redemptionKey);
    } catch (error) {
      inventory.rollbackToSavepoint(savepoint);
      Object.assign(cooking, {
        cookedDishes: before.cookedDishes,
        activeMealBuff: before.activeMealBuff,
        companionTableAffinity: before.companionTableAffinity,
        ...(before.dishSeq !== undefined ? { _dishSeq: before.dishSeq } : {}),
        ...(before.domainCmdSeq !== undefined ? { _domainCmdSeq: before.domainCmdSeq } : {}),
      });
      this._cookingBridge?.restoreSnapshot(beforeRedeemed);
      state.remaining = prevState.remaining;
      state.revision = prevState.revision;
      state.commands.length = prevState.commandsLen;
      if (!hadReceipt) this._portions.receipts.delete(rKey);
      if (!hadDish) this._portions.dishes.delete(state.dishUid);
      return {ok:false,reason:error?.code ?? error?.reason ?? 'transaction_failed'};
    } finally {
      grantHandle?.revoke();
    }
    // Presentation and subscribers cannot roll back a committed meal or apply its effect again.
    let projectionFailed = publishDeferredEvents(this._eventBus || inventory?._eventBus || null, events);
    try { this._authority.onServing?.(receipt); } catch { projectionFailed = true; }
    return {ok:true,receipt,projectionFailed};
  }

  /**
   * Finishes eating the plated meal at the diner's seat: depletes the 3D food stages,
   * grants an authoritative game-second timed tactical Buff via `CookingSystemV10.consumeMeal`,
   * clears tabletop vessel meshes (`0` leaked geometries), and optionally releases the chair socket.
   */
  consumeServedMeal(options = {}) {
    if (Object.hasOwn(options,'dishUid')) return this.consumePortion(options);
    if (this._disposed) {
      return { ok: false, code: 'SESSION_TEARDOWN', reason: 'DiningSessionCoordinator is disposed' };
    }
    if (this._servingBusy) {
      return { ok: false, reason: 'unavailable' };
    }
    const actorId = isNonEmptyString(options.actorId) ? options.actorId.trim() : 'player';
    const hasCommandId = Object.hasOwn(options, 'commandId') && options.commandId !== undefined;
    if (hasCommandId && !isMealId(options.commandId)) {
      return { ok: false, code: 'INVALID_REQUEST', reason: 'invalid_command' };
    }
    const explicitCommandId = hasCommandId ? options.commandId : null;
    const session = this._sessionsByActor.get(actorId);
    if (explicitCommandId) {
      const rKey = servingKey({ actorId, commandId: explicitCommandId });
      const previous = this._portions.receipts.get(rKey);
      if (previous) {
        const activeDishUid = session?.currentServing
          ? (session.currentServing.dishInstance?.instanceId ||
             session.currentServing.dishInstance?.uid ||
             session.currentServing.servingId)
          : null;
        const requestedDishUid = isMealId(options.servingId)
          ? options.servingId
          : activeDishUid ?? previous.command?.dishUid;
        return commitServing({
          command: { actorId, commandId: explicitCommandId, dishUid: requestedDishUid, expectedRevision: 0 },
          state: { receipts: this._portions.receipts },
        });
      }
    }
    if (!session || !session.currentServing) {
      return {
        ok: false,
        code: 'NO_SERVED_MEAL',
        reason: `Actor "${actorId}" does not have an active served meal on the table`,
      };
    }

    const serving = session.currentServing;
    const sanitizedParty = sanitizePartyContext(options.partyContext);
    if (!sanitizedParty.ok) {
      return { ok: false, code: 'INVALID_REQUEST', reason: 'invalid_command' };
    }
    const order = this._platingDirector.getOrderByServingId?.(serving.servingId);
    const servedTemperature = order?.dishThermalStatus ?? null;
    const dishUid = serving.dishInstance?.instanceId || serving.dishInstance?.uid || serving.servingId;
    if (
      this._redeemedServingIds.has(serving.servingId) ||
      (serving.dishInstance && this._redeemedDishUids.has(dishUid)) ||
      (serving.dishInstance?.uid && this._redeemedDishUids.has(serving.dishInstance.uid))
    ) {
      return { ok: false, code: 'SERVING_ALREADY_REDEEMED', reason: 'serving_already_redeemed' };
    }
    if (this._revokedServingIds.has(serving.servingId)) {
      return { ok: false, code: 'SERVING_EXPIRED', reason: 'serving_expired' };
    }
    const recipeId = isMealId(serving.recipeId) ? serving.recipeId : dishUid;
    const foodItemId = isMealId(serving.dishInstance?.itemId)
      ? serving.dishInstance.itemId
      : isMealId(serving.deductedItemId)
        ? serving.deductedItemId
        : recipeId;
    const redemptionKey = `single:${serving.servingId}`;
    const cooking = this._cookingSystem;
    if (serving.source !== 'tavern_purchase' && serving.source !== 'cooked_inventory') {
      return { ok: false, code: 'UNVERIFIED_DEDUCTION', reason: 'unverified_deduction' };
    }
    const isLegacyUninstanced = serving.source === 'cooked_inventory' && !serving.dishInstance;
    let legacyRecord = null;
    if (isLegacyUninstanced) {
      if (!this._inventoryService) {
        return { ok: false, code: 'UNVERIFIED_DEDUCTION', reason: 'unverified_deduction' };
      }
      const rec = this._legacyServingRecords.get(serving.servingId);
      if (
        !rec ||
        rec.actorId !== actorId ||
        rec.servingId !== serving.servingId ||
        rec.redemptionKey !== redemptionKey ||
        rec.recipeId !== serving.recipeId ||
        rec.itemId !== foodItemId ||
        rec.uninstancedOnly !== true ||
        rec.quantity !== 1 ||
        rec.inventoryRef !== (this._inventoryService ?? null)
      ) {
        return { ok: false, code: 'UNVERIFIED_DEDUCTION', reason: 'unverified_deduction' };
      }
      if (
        this._inventoryService &&
        typeof this._inventoryService.getRevision === 'function' &&
        (rec.inventoryRevision === null || rec.inventoryRevision < 1)
      ) {
        return { ok: false, code: 'UNVERIFIED_DEDUCTION', reason: 'unverified_deduction' };
      }
      if (serving.deductedSlot !== undefined && serving.deductedSlot !== null) {
        const parsedSlot = validateSavedDeductedSlot(serving.deductedSlot);
        if (
          !parsedSlot ||
          parsedSlot.itemId !== rec.itemId ||
          parsedSlot.slotIndex !== rec.slotIndex ||
          parsedSlot.inventoryRevision !== rec.inventoryRevision ||
          parsedSlot.inventoryCommandId !== rec.inventoryCommandId
        ) {
          return { ok: false, code: 'UNVERIFIED_DEDUCTION', reason: 'unverified_deduction' };
        }
      }
      if (rec.expiresAtGameSec !== null && this._getCurrentGameSeconds() >= rec.expiresAtGameSec) {
        return { ok: false, code: 'SERVING_EXPIRED', reason: 'serving_expired' };
      }
      if (cooking && typeof cooking.consumeMeal === 'function' && this._cookingBridge) {
        const bridgeView = this._cookingBridge.getLegacyServing?.(serving.servingId);
        if (
          !bridgeView ||
          bridgeView.actorId !== rec.actorId ||
          bridgeView.servingId !== rec.servingId ||
          bridgeView.redemptionKey !== rec.redemptionKey ||
          bridgeView.recipeId !== rec.recipeId ||
          bridgeView.itemId !== rec.itemId ||
          bridgeView.slotIndex !== rec.slotIndex ||
          bridgeView.inventoryRevision !== rec.inventoryRevision ||
          bridgeView.inventoryCommandId !== rec.inventoryCommandId
        ) {
          return { ok: false, code: 'UNVERIFIED_DEDUCTION', reason: 'unverified_deduction' };
        }
      }
      legacyRecord = rec;
    }
    const commandId = explicitCommandId ?? `cmd_consume_${serving.servingId}`;
    const command = { actorId, commandId, dishUid, expectedRevision: 0 };
    const binding = Object.freeze({ version: 1, foodItemId, recipeId, portions: 1 });
    const state = {
      dishUid,
      ownerId: actorId,
      tableId: session.tableId,
      dish: serving.dishInstance ?? null,
      binding,
      remaining: 1,
      revision: 0,
      commands: [],
    };
    const beforeCooking = cooking && typeof cooking.consumeMeal === 'function'
      ? {
          cookedDishes: Array.isArray(cooking.cookedDishes) ? cooking.cookedDishes.slice() : undefined,
          activeMealBuff: cooking.activeMealBuff,
          companionTableAffinity: cooking.companionTableAffinity
            ? structuredClone(cooking.companionTableAffinity)
            : undefined,
          dishSeq: cooking._dishSeq,
          domainCmdSeq: cooking._domainCmdSeq,
        }
      : null;
    const beforeRedeemed = this._cookingBridge?.captureSnapshot();
    const restoreCooking = () => {
      if (beforeRedeemed !== undefined) {
        this._cookingBridge?.restoreSnapshot(beforeRedeemed);
      }
      if (!cooking || !beforeCooking) return;
      if (beforeCooking.cookedDishes !== undefined) cooking.cookedDishes = beforeCooking.cookedDishes;
      cooking.activeMealBuff = beforeCooking.activeMealBuff;
      if (beforeCooking.companionTableAffinity !== undefined) {
        cooking.companionTableAffinity = beforeCooking.companionTableAffinity;
      }
      if (beforeCooking.dishSeq !== undefined) cooking._dishSeq = beforeCooking.dishSeq;
      if (beforeCooking.domainCmdSeq !== undefined) cooking._domainCmdSeq = beforeCooking.domainCmdSeq;
    };

    let buffResult = null;
    let committed;
    let projectionFailed = false;
    let clearedTableware = [];
    this._servingBusy = true;
    try {
      committed = commitServing({
        binding,
        command,
        state: { ...state, receipts: this._portions.receipts },
        transact: (plan) => {
          const rKey = servingKey(plan.command);
          const hadReceipt = this._portions.receipts.has(rKey);
          const hadSingle = this._singleServingReceipts.has(rKey);
          let grantHandle = null;
          try {
            if (cooking && typeof cooking.consumeMeal === 'function') {
              const dishPayload = serving.dishInstance
                ? { ...serving.dishInstance, thermalStatus: servedTemperature }
                : serving.recipeId;
              const mealCtx = {
                ...sanitizedParty.value,
                actorId,
                alreadyConsumedFromInventory: true,
                servedTemperature,
                suppressServingReceipt: true,
              };
              grantHandle = this._cookingBridge?.issueDeductionGrant(mealCtx, {
                actorId,
                dishUid: serving.dishInstance?.uid ?? dishUid,
                instanceId: serving.dishInstance?.instanceId ?? null,
                itemId: serving.dishInstance?.itemId ?? foodItemId,
                recipeId: serving.recipeId,
                servingId: serving.servingId,
                redemptionKey,
                source: serving.source === 'tavern_purchase' ? 'tavern_purchase' : 'cooked_inventory',
                isPortion: false,
                ...(isLegacyUninstanced && legacyRecord
                  ? {
                      legacyStack: true,
                      slotIndex: legacyRecord.slotIndex,
                      inventoryRevision: legacyRecord.inventoryRevision,
                      inventoryCommandId: legacyRecord.inventoryCommandId,
                      inventoryRef: legacyRecord.inventoryRef,
                      expiresAtGameSec: legacyRecord.expiresAtGameSec,
                    }
                  : {}),
              });
              buffResult = cooking.consumeMeal(dishPayload, mealCtx);
              if (buffResult?.ok === false && (serving.dishInstance || buffResult.reason !== 'dish_not_found')) {
                restoreCooking();
                return { ok: false, reason: buffResult.reason || 'consume_failed' };
              }
            }
            const receipt = recordServing(state, plan.command, this._portions.receipts);
            if (buffResult?.ok === true && !buffResult.isDubious && cooking?.activeMealBuff) {
              this._cookingBridge?.recordActiveMealReceipt?.(receipt);
            }
            this._singleServingReceipts.set(rKey, {
              command: plan.command,
              receipt,
            });
            this._redeemedServingIds.add(serving.servingId);
            if (serving.dishInstance) {
              this._redeemedDishUids.add(dishUid);
              if (isMealId(serving.dishInstance.uid)) this._redeemedDishUids.add(serving.dishInstance.uid);
            }
            this._cookingBridge?.markRedeemed(redemptionKey);
            if (isLegacyUninstanced) {
              this._legacyServingRecords.delete(serving.servingId);
            }
            return { ok: true, receipt };
          } catch (error) {
            restoreCooking();
            if (isLegacyUninstanced && legacyRecord) {
              this._legacyServingRecords.set(serving.servingId, legacyRecord);
            }
            if (!hadReceipt) this._portions.receipts.delete(rKey);
            if (!hadSingle) this._singleServingReceipts.delete(rKey);
            this._redeemedServingIds.delete(serving.servingId);
            this._redeemedDishUids.delete(dishUid);
            if (serving.dishInstance?.uid) this._redeemedDishUids.delete(serving.dishInstance.uid);
            return { ok: false, reason: error?.code ?? error?.reason ?? 'transaction_failed' };
          } finally {
            grantHandle?.revoke();
          }
        },
        onFact: this._getOnFact(),
        factContext: this._makeFactContext(serving.dishInstance, servedTemperature),
      });
      if (!committed.ok || committed.idempotentReplay === true) {
        return committed;
      }

      projectionFailed = Boolean(committed.projectionFailed);
      try {
        this._platingDirector.advanceSeatConsumption3D(serving.servingId, 1.0);
        if (options.clearTableware !== false) {
          clearedTableware = this._platingDirector.clearFinishedTableware3D({
            servingId: serving.servingId,
            forceClearUnfinished: true,
          });
        }
      } catch {
        projectionFailed = true;
      }

      session.currentServing = null;
      session.state = 'finished_meal';
    } finally {
      this._servingBusy = false;
    }

    let seatReleased = false;
    if (options.leaveAfterMeal === true) {
      const leaveRes = this.leaveTable(actorId);
      seatReleased = Boolean(leaveRes.ok);
    }

    return {
      ok: true,
      actorId,
      servingId: serving.servingId,
      recipeId: serving.recipeId,
      dishUid,
      receipt: committed.receipt,
      buffResult,
      activeMealBuff: buffResult?.activeMealBuff || this._cookingSystem?.activeMealBuff || null,
      clearedTablewareCount: clearedTableware.length,
      seatReleased,
      ...(projectionFailed ? { projectionFailed: true } : {}),
    };
  }

  /**
   * Releases the diner's chair InteractionSocket back to `'free'` and clears any remaining
   * 3D tableware on that seat so zero orphaned 3D nodes or locked sockets remain.
   */
  leaveTable(actorId = 'player') {
    const session = this._sessionsByActor.get(actorId);
    if (!session) {
      return { ok: true, alreadyLeft: true };
    }

    if (session.currentServing) {
      this._revokeLegacyServing(session.currentServing.servingId, { keepTombstone: true });
      this._platingDirector.clearFinishedTableware3D({
        servingId: session.currentServing.servingId,
        seatKey: session.seatKey,
        forceClearUnfinished: true,
      });
      session.currentServing = null;
    } else {
      this._platingDirector.clearFinishedTableware3D({
        seatKey: session.seatKey,
        forceClearUnfinished: true,
      });
    }

    if (session.driver) {
      if (session.driver.phase === 'Active' && typeof session.driver.releaseToSafeExit === 'function') {
        session.driver.releaseToSafeExit();
      } else if (typeof session.driver.cancelSync === 'function') {
        session.driver.cancelSync('USER_CANCELLED');
      }
    }

    this._sessionsByActor.delete(actorId);
    this._sessionsBySeatKey.delete(session.seatKey);

    return {
      ok: true,
      actorId,
      tableId: session.tableId,
      seatIndex: session.seatIndex,
      socketId: session.socketId,
    };
  }

  serialize() {
    const tables = [];
    for (const tbl of this._tables.values()) {
      tables.push({
        tableId: tbl.tableId,
        position: { ...tbl.position },
        tableTopY: tbl.tableTopY,
        seatCount: tbl.seatCount,
        seatRadiusM: tbl.seatRadiusM,
        tablePlatingRadiusM: tbl.tablePlatingRadiusM,
        maxRangeM: tbl.maxRangeM,
        merchantId: tbl.merchantId,
        floorId: tbl.floorId,
      });
    }

    const activeSessions = [];
    for (const s of this._sessionsByActor.values()) {
      activeSessions.push({
        actorId: s.actorId,
        tableId: s.tableId,
        seatIndex: s.seatIndex,
        socketId: s.socketId,
        state: s.state,
        currentServing: s.currentServing
          ? JSON.parse(JSON.stringify(s.currentServing))
          : null,
      });
    }

    const snapshot = {
      schemaVersion: 1,
      servingSeq: this._servingSeq,
      tables,
      activeSessions,
      servings: Array.from(this._portions.dishes.values(),({dishUid,ownerId,tableId,dish,binding,revision,commands}) =>
        structuredClone({dishUid,ownerId,tableId,dish,binding,revision,commands})),
      ...(this._singleServingReceipts.size > 0
        ? {
            consumedReceipts: Array.from(this._singleServingReceipts.values(), (row) =>
              structuredClone(row)
            ),
          }
        : {}),
      ...(this._revokedServingIds.size > 0
        ? { revokedServingIds: Array.from(this._revokedServingIds).sort() }
        : {}),
      plating: this._platingDirector.serializeState(),
    };
    const hygiene = validateTextHygiene(snapshot, 'DiningSessionCoordinator.serialize');
    if (!hygiene.ok) {
      throw new Error(`DiningSessionCoordinator snapshot failed text hygiene: ${hygiene.errors[0].message}`);
    }
    return snapshot;
  }

  validateServings(snapshot,cookedDishes) {
    const portions = restoreServings(snapshot.servings,spec => readMealBinding(spec,this._authority ?? {}));
    if (cookedDishes?.some(d => portions.dishes.has(d.uid)))
      throw TypeError('Dish is already held at a table');
    return portions;
  }

  restore(snapshot = {}) {
    if (!snapshot || typeof snapshot !== 'object') return this;
    const portions = this.validateServings(snapshot,this._cookingSystem?.cookedDishes);
    const singleReceipts = new Map();
    if (snapshot.consumedReceipts !== undefined) {
      if (!Array.isArray(snapshot.consumedReceipts)) {
        throw TypeError('Invalid saved serving receipts');
      }
      for (const entry of snapshot.consumedReceipts) {
        if (!entry || typeof entry !== 'object' || !validServingCommand(entry.command) ||
            !validServingReceipt(entry.receipt) ||
            entry.command.actorId !== entry.receipt.actorId ||
            entry.command.commandId !== entry.receipt.commandId ||
            entry.command.dishUid !== entry.receipt.dishUid) {
          throw TypeError('Invalid saved serving receipt');
        }
        const rKey = servingKey(entry.command);
        if (singleReceipts.has(rKey) || portions.receipts.has(rKey)) {
          throw TypeError('Duplicate saved serving receipt');
        }
        singleReceipts.set(rKey, {
          command: Object.freeze({ ...entry.command }),
          receipt: Object.freeze({ ...entry.receipt }),
        });
      }
    }
    const revokedIds = new Set();
    if (snapshot.revokedServingIds !== undefined) {
      if (!Array.isArray(snapshot.revokedServingIds)) {
        throw TypeError('Invalid saved revoked serving IDs');
      }
      for (const sid of snapshot.revokedServingIds) {
        if (!isMealId(sid)) {
          throw TypeError('Invalid saved revoked serving ID');
        }
        revokedIds.add(sid);
      }
    }
    for (const actorId of Array.from(this._sessionsByActor.keys())) {
      this.leaveTable(actorId);
    }
    this._portions = portions;
    this._singleServingReceipts = singleReceipts;
    this._redeemedServingIds = new Set();
    this._redeemedDishUids = new Set();
    this._revokedServingIds = revokedIds;
    this._legacyServingRecords = new Map();
    for (const [rKey, row] of singleReceipts) {
      this._portions.receipts.set(rKey, row);
      if (isMealId(row.receipt?.dishUid)) {
        this._redeemedDishUids.add(row.receipt.dishUid);
        this._redeemedServingIds.add(row.receipt.dishUid);
      }
      if (typeof row.command?.commandId === 'string' && row.command.commandId.startsWith('cmd_consume_')) {
        const derivedSrvId = row.command.commandId.slice('cmd_consume_'.length);
        if (isMealId(derivedSrvId)) this._redeemedServingIds.add(derivedSrvId);
      }
    }
    this._cookingBridge?.clearRedeemed();
    this._attachCookingBridge();
    this._receiptsByCommandId.clear();
    this._receiptsByServingId.clear();

    if (typeof snapshot.servingSeq === 'number' && Number.isFinite(snapshot.servingSeq)) {
      this._servingSeq = Math.max(1, Math.floor(snapshot.servingSeq));
    }

    if (Array.isArray(snapshot.tables)) {
      for (const tbl of snapshot.tables) {
        if (!this._tables.has(tbl.tableId)) {
          this.registerDiningTableWithSeats(tbl);
        }
      }
    }

    if (snapshot.plating) {
      this._platingDirector.restoreState(snapshot.plating);
    }

    if (Array.isArray(snapshot.activeSessions)) {
      for (const s of snapshot.activeSessions) {
        const seatRes = this.seatDiner({
          actorId: s.actorId,
          tableId: s.tableId,
          seatIndex: s.seatIndex,
          socketId: s.socketId,
        });
        if (seatRes.ok && s.currentServing) {
          const restoredServing = JSON.parse(JSON.stringify(s.currentServing));
          seatRes.session.currentServing = restoredServing;
          seatRes.session.state = s.state || 'served';
          if (
            restoredServing.source === 'cooked_inventory' &&
            !restoredServing.dishInstance &&
            isMealId(restoredServing.servingId) &&
            isMealId(restoredServing.recipeId) &&
            isMealId(s.actorId) &&
            !this._redeemedServingIds.has(restoredServing.servingId) &&
            !this._revokedServingIds.has(restoredServing.servingId)
          ) {
            const parsedSlot =
              restoredServing.deductedSlot != null
                ? validateSavedDeductedSlot(restoredServing.deductedSlot)
                : null;
            const rawExp = restoredServing.expiresAtGameSec;
            const validExp =
              rawExp === undefined || rawExp === null
                ? null
                : typeof rawExp === 'number' && Number.isFinite(rawExp) && rawExp >= 0
                  ? rawExp
                  : undefined;
            const invMatches = this._inventoryService
              ? parsedSlot !== null &&
                (typeof this._inventoryService.getRevision !== 'function' ||
                  (parsedSlot.inventoryRevision !== null &&
                    parsedSlot.inventoryRevision >= 1 &&
                    parsedSlot.inventoryRevision <= this._inventoryService.getRevision()))
              : false;
            if (invMatches && validExp !== undefined) {
              const itemId = parsedSlot
                ? parsedSlot.itemId
                : isMealId(restoredServing.deductedItemId)
                  ? restoredServing.deductedItemId
                  : restoredServing.recipeId;
              const rec = Object.freeze({
                actorId: s.actorId,
                servingId: restoredServing.servingId,
                redemptionKey: `single:${restoredServing.servingId}`,
                recipeId: restoredServing.recipeId,
                itemId,
                uninstancedOnly: true,
                quantity: 1,
                slotIndex: parsedSlot ? parsedSlot.slotIndex : null,
                inventoryRevision: parsedSlot ? parsedSlot.inventoryRevision : null,
                inventoryCommandId: parsedSlot ? parsedSlot.inventoryCommandId : null,
                expiresAtGameSec: validExp,
                inventoryRef: this._inventoryService ?? null,
              });
              const registered = this._cookingBridge
                ? Boolean(this._cookingBridge.registerLegacyServing?.(rec))
                : true;
              if (registered) {
                this._legacyServingRecords.set(restoredServing.servingId, rec);
              }
            }
          }
        }
      }
    }

    return this;
  }

  getMealProjection(options = {}) {
    if (this._disposed) return NONE_MEAL_PROJECTION;
    const parsed = readDiningProjectionOptions(options);
    if (!parsed.ok) return projectMealEffects(null);
    const { opts } = parsed;
    const gameSec = opts.gameSec !== undefined ? opts.gameSec : this._getCurrentGameSeconds();
    if (this._cookingSystem && typeof this._cookingSystem.getMealProjection === 'function') {
      return this._cookingSystem.getMealProjection({ ...opts, gameSec });
    }
    const input = {
      receipt: null,
      activeMealBuff: null,
      status: Object.prototype.hasOwnProperty.call(opts, 'status') && opts.status !== undefined
        ? opts.status
        : null,
      gameSec,
      authority: opts.authority !== undefined ? opts.authority : 'solo',
      legacy: null,
    };
    if (opts.actorId !== undefined) input.actorId = opts.actorId;
    if (opts.worldId !== undefined) input.worldId = opts.worldId;
    if (opts.ambientC !== undefined) input.ambientC = opts.ambientC;
    if (opts.preview !== undefined) input.preview = opts.preview;
    return projectMealEffects(input);
  }

  dispose() {
    if (this._disposed) return;
    for (const actorId of Array.from(this._sessionsByActor.keys())) {
      this.leaveTable(actorId);
    }
    this._portions = restoreServings();
    this._singleServingReceipts.clear();
    this._redeemedServingIds.clear();
    this._redeemedDishUids.clear();
    this._revokedServingIds.clear();
    this._legacyServingRecords.clear();
    this._cookingBridge?.release();
    this._cookingBridge = null;
    this._cookingBridgeCooking = null;
    this._authority = null;
    this._onFact = null;
    this._factContext = null;
    this._worldClock = null;
    this._configureTableClimate();
    this._receiptsByCommandId.clear();
    this._receiptsByServingId.clear();

    if (this._ownsPlatingDirector && this._platingDirector) {
      this._platingDirector.dispose();
    } else if (this._platingDirector) {
      this._platingDirector.clearFinishedTableware3D({ forceClearUnfinished: true });
    }

    if (this._ownsSocketRegistry && this._socketRegistry) {
      this._socketRegistry.dispose();
    } else if (this._socketRegistry) {
      for (const tableId of this._tables.keys()) {
        this._socketRegistry.unregisterEntity(tableId);
      }
    }

    this._tables.clear();
    this._sessionsByActor.clear();
    this._sessionsBySeatKey.clear();
    this._disposed = true;
  }
}

export function createDiningSessionCoordinator(options = {}) {
  return new DiningSessionCoordinator(options);
}

export default DiningSessionCoordinator;
