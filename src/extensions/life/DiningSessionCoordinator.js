/**
 * @file src/extensions/life/DiningSessionCoordinator.js
 * Coordinates dining table & chair InteractionSocket reservations, single-settlement
 * PurchaseMealCommand / personal lunchbox serving, idempotent 1-to-1 3D tableware plating,
 * timed game-second tactical meal buff application, and zero-residue teardown.
 */

import { validateTextHygiene } from '../../contracts/validators.js';
import { createInteractionSocketRegistry } from '../../physics/InteractionSocket.js';
import { TabletopDiningPlatingDirector3D } from '../../systems/TablewareAndDiningPlating3D.js';

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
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

  bindServices(services = {}) {
    if (!services || typeof services !== 'object') return this;
    if (services.transactionCoordinator !== undefined) {
      this._transactionCoordinator = services.transactionCoordinator || null;
    }
    if (services.economyLedger !== undefined) {
      this._economyLedger = services.economyLedger || null;
    }
    if (services.inventoryService !== undefined) {
      this._inventoryService = services.inventoryService || null;
    }
    if (services.cookingSystem !== undefined) {
      this._cookingSystem = services.cookingSystem || null;
    }
    if (services.worldClock !== undefined) {
      this._worldClock = services.worldClock || null;
    }
    if (services.eventBus !== undefined) {
      this._eventBus = services.eventBus || null;
    }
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
    const commandId = isNonEmptyString(request.commandId)
      ? request.commandId.trim()
      : `cmd_serve_cooked_${this._servingSeq}`;
    const explicitServingId = isNonEmptyString(request.servingId) ? request.servingId.trim() : null;

    if (explicitServingId && this._receiptsByServingId.has(explicitServingId)) {
      const cached = this._receiptsByServingId.get(explicitServingId);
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
      const replayPlating = this._platingDirector.serveOrderOntoDiningTable3D({
        servingId: cached.servingId,
        commandId,
        tableId: cached.tableId,
        seatIndex: cached.seatIndex,
      });
      return { ...cached, platedOrder: replayPlating, idempotentReplay: true };
    }

    const actorId = isNonEmptyString(request.actorId) ? request.actorId.trim() : 'player';
    const tableId = isNonEmptyString(request.tableId) ? request.tableId.trim() : 'tavern_table_main';
    let session = this._sessionsByActor.get(actorId);

    if (!session || session.tableId !== tableId) {
      if (request.autoSeat === true) {
        const seatRes = this.seatDiner({
          actorId,
          tableId,
          seatIndex: request.seatIndex,
          actor: request.actor,
        });
        if (!seatRes.ok) return seatRes;
        session = seatRes.session;
      } else {
        return {
          ok: false,
          code: 'SEAT_NOT_RESERVED',
          reason: `Actor "${actorId}" must reserve a seat at table "${tableId}" before serving a cooked dish`,
        };
      }
    }

    let cookedDish = null;
    if (this._cookingSystem && Array.isArray(this._cookingSystem.cookedDishes)) {
      const idx = this._cookingSystem.cookedDishes.findIndex(
        (d) =>
          (request.dishUid && d.uid === request.dishUid) ||
          (request.dishItemId && d.itemId === request.dishItemId) ||
          (request.recipeId && d.recipeId === request.recipeId)
      );
      if (idx >= 0) {
        cookedDish = this._cookingSystem.cookedDishes.splice(idx, 1)[0];
      }
    }

    const dishItemId =
      request.dishItemId ||
      cookedDish?.itemId ||
      (request.recipeId
        ? request.recipeId.startsWith('dish_')
          ? request.recipeId
          : `dish_${request.recipeId}`
        : null);

    if (this._inventoryService) {
      const candidates = [dishItemId, cookedDish?.recipeId, request.recipeId].filter(isNonEmptyString);
      let deductedId = null;
      for (const cid of candidates) {
        if (this._inventoryService.hasItem(actorId, cid, 1)) {
          const rem = this._inventoryService.removeItems(actorId, [{ itemId: cid, quantity: 1 }]);
          if (rem.ok) {
            deductedId = cid;
            break;
          }
        }
      }
      if (!deductedId) {
        if (cookedDish && this._cookingSystem) {
          this._cookingSystem.cookedDishes.push(cookedDish);
        }
        return {
          ok: false,
          code: 'MISSING_DISH_IN_INVENTORY',
          reason: `Cooked dish "${String(dishItemId || request.recipeId)}" is not present in actor "${actorId}" inventory`,
        };
      }
    } else if (!cookedDish && !request.recipeId) {
      return {
        ok: false,
        code: 'DISH_NOT_FOUND',
        reason: 'No cooked dish found in cooking pouch or inventory',
      };
    }

    const servingId = explicitServingId || `srv_lunchbox_${this._servingSeq++}_${commandId}`;
    const recipeId = cookedDish?.recipeId || request.recipeId || dishItemId;
    const table = this._tables.get(tableId);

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
      drinkId: request.drinkId,
      dishVesselId: request.dishVesselId || cookedDish?.tablewareId,
      drinkVesselId: request.drinkVesselId,
    });

    const servingMeta = {
      source: 'cooked_inventory',
      servingId,
      commandId,
      transactionId: null,
      recipeId,
      drinkId: request.drinkId || null,
      dishInstance: cookedDish,
      totalBillGp: 0,
      orderId: platedOrder.orderId,
      seatKey: platedOrder.seatKey,
    };
    session.currentServing = servingMeta;
    session.state = 'served';

    const receipt = {
      ok: true,
      source: 'cooked_inventory',
      commandId,
      servingId,
      tableId,
      seatIndex: session.seatIndex,
      recipeId,
      drinkId: request.drinkId || null,
      dishInstance: cookedDish,
      totalBillGp: 0,
      platedOrder,
      idempotentReplay: Boolean(platedOrder.idempotentReplay),
    };
    this._receiptsByCommandId.set(commandId, receipt);
    this._receiptsByServingId.set(servingId, receipt);
    return receipt;
  }

  /**
   * Finishes eating the plated meal at the diner's seat: depletes the 3D food stages,
   * grants an authoritative game-second timed tactical Buff via `CookingSystemV10.consumeMeal`,
   * clears tabletop vessel meshes (`0` leaked geometries), and optionally releases the chair socket.
   */
  consumeServedMeal(options = {}) {
    if (this._disposed) {
      return { ok: false, code: 'SESSION_TEARDOWN', reason: 'DiningSessionCoordinator is disposed' };
    }
    const actorId = isNonEmptyString(options.actorId) ? options.actorId.trim() : 'player';
    const session = this._sessionsByActor.get(actorId);
    if (!session || !session.currentServing) {
      return {
        ok: false,
        code: 'NO_SERVED_MEAL',
        reason: `Actor "${actorId}" does not have an active served meal on the table`,
      };
    }

    const serving = session.currentServing;
    this._platingDirector.advanceSeatConsumption3D(serving.servingId, 1.0);

    let buffResult = null;
    if (this._cookingSystem && typeof this._cookingSystem.consumeMeal === 'function') {
      const dishPayload = serving.dishInstance || serving.recipeId;
      buffResult = this._cookingSystem.consumeMeal(dishPayload, {
        ...(options.partyContext || {}),
        alreadyConsumedFromInventory: true,
      });
    }

    let clearedTableware = [];
    if (options.clearTableware !== false) {
      clearedTableware = this._platingDirector.clearFinishedTableware3D({
        servingId: serving.servingId,
        forceClearUnfinished: true,
      });
    }

    session.currentServing = null;
    session.state = 'finished_meal';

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
      buffResult,
      activeMealBuff: buffResult?.activeMealBuff || this._cookingSystem?.activeMealBuff || null,
      clearedTablewareCount: clearedTableware.length,
      seatReleased,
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
      plating: this._platingDirector.serializeState(),
    };
    const hygiene = validateTextHygiene(snapshot, 'DiningSessionCoordinator.serialize');
    if (!hygiene.ok) {
      throw new Error(`DiningSessionCoordinator snapshot failed text hygiene: ${hygiene.errors[0].message}`);
    }
    return snapshot;
  }

  restore(snapshot = {}) {
    if (!snapshot || typeof snapshot !== 'object') return this;
    for (const actorId of Array.from(this._sessionsByActor.keys())) {
      this.leaveTable(actorId);
    }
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
          seatRes.session.currentServing = JSON.parse(JSON.stringify(s.currentServing));
          seatRes.session.state = s.state || 'served';
        }
      }
    }

    return this;
  }

  dispose() {
    if (this._disposed) return;
    for (const actorId of Array.from(this._sessionsByActor.keys())) {
      this.leaveTable(actorId);
    }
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
