/**
 * @file src/extensions/commerce/PremisesLeaseAndShopService.js
 * WP-05-05 Authoritative Commerce, Leasable Premises, Shopkeeping & Royal Auction Service.
 *
 * Unifies:
 * 1. Atomic Premises Lease & Periodic Rent Renewal:
 *    Apply -> EconomyLedger debit (deposit + first-period rent) -> unlock BuildingPhysics Portal
 *    door lock & grant owner door-lock permission -> unlock interior furniture placement.
 *    Any failure rolls back 100% of currency and state (zero visual-only rollback retaining debit).
 * 2. Atomic Shopkeeping Inventory & Customer Sales Loop:
 *    Real items transfer from player InventoryService into premises shelf container
 *    (`premises_shelf:<premisesId>`) -> hourly/daily customer purchases consume only real stocked
 *    shelf items -> proceeds settle into strongbox / EconomyLedger -> immutable daily closing statement.
 * 3. Authoritative Royal Auction Loop:
 *    Lot registration & live bidding -> atomic settlement via TransactionCoordinator.settleAuction
 *    (e.g. 9999 GP - 520 GP = 9479 GP + exact item delivery into winner InventoryService; 100%
 *    rollback on INVENTORY_FULL, INSUFFICIENT_FUNDS, or REVISION_CONFLICT).
 *
 * Strict Hygiene: 0 Emoji, 0 spaced middle-dots, contractVersion = 1.
 */

import {
  CONTRACT_VERSION,
  validateCommandResult,
  validateTextHygiene,
} from '../../contracts/validators.js';
import {
  TransactionCoordinator,
  cpToGp,
  gpToCp,
} from '../../domain/economy/index.js';
import {
  LEASABLE_PREMISES_CATALOG,
  LeasablePremisesAndShopkeepingManager3D,
  resolvePremisesFurnishingArchetype,
} from '../../systems/LeasablePremisesAndShopkeeping3D.js';

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function sanitizeText(text, fallback = '') {
  const raw = typeof text === 'string' && text.trim().length > 0 ? text : fallback;
  return String(raw)
    .replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F]/gu, '')
    .replace(/ \u00b7 /g, ' | ');
}

function deepClone(value) {
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map((v) => deepClone(v));
  const out = {};
  for (const [k, v] of Object.entries(value)) {
    out[k] = deepClone(v);
  }
  return out;
}

export function getPremisesShelfActorId(premisesId) {
  return `premises_shelf:${String(premisesId || '').trim()}`;
}

export class PremisesLeaseAndShopService {
  /**
   * @param {object} options
   * @param {import('../../domain/economy/EconomyLedger.js').EconomyLedger} options.economyLedger
   * @param {import('../../domain/inventory/InventoryService.js').InventoryService} options.inventoryService
   * @param {import('../../domain/economy/TransactionCoordinator.js').TransactionCoordinator} [options.transactionCoordinator]
   * @param {LeasablePremisesAndShopkeepingManager3D} [options.premisesManager]
   * @param {import('../../physics/BuildingPhysics.js').BuildingPhysicsRegistry} [options.buildingPhysics]
   * @param {import('../../physics/InteractionSocket.js').InteractionSocketRegistry} [options.interactionSockets]
   * @param {import('../../core/EventBus.js').EventBus} [options.eventBus]
   * @param {string} [options.sessionId='default']
   * @param {string} [options.defaultOwnerActorId='player']
   */
  constructor(options = {}) {
    if (!options.economyLedger || typeof options.economyLedger.transact !== 'function') {
      throw new TypeError('PremisesLeaseAndShopService requires an EconomyLedger instance');
    }
    if (!options.inventoryService || typeof options.inventoryService.transfer !== 'function') {
      throw new TypeError('PremisesLeaseAndShopService requires an InventoryService instance');
    }

    this.contractVersion = CONTRACT_VERSION;
    this._sessionId = isNonEmptyString(options.sessionId)
      ? options.sessionId.trim()
      : (options.economyLedger.sessionId ?? 'default');
    this._defaultOwnerActorId = isNonEmptyString(options.defaultOwnerActorId)
      ? options.defaultOwnerActorId.trim()
      : 'player';

    this._ledger = options.economyLedger;
    this._inventory = options.inventoryService;
    this._eventBus = options.eventBus ?? null;
    this._buildingPhysics = options.buildingPhysics ?? null;
    this._interactionSockets = options.interactionSockets ?? null;

    this._coordinator =
      options.transactionCoordinator ||
      new TransactionCoordinator({
        economyLedger: this._ledger,
        inventoryService: this._inventory,
        eventBus: this._eventBus,
        sessionId: this._sessionId,
      });
    this._ownsCoordinator = !options.transactionCoordinator;

    if (options.premisesManager) {
      this._premisesManager = options.premisesManager;
      this._premisesManager.attachRuntimeServices({
        buildingPhysics: this._buildingPhysics,
        interactionSockets: this._interactionSockets,
        economyLedger: this._ledger,
        inventoryService: this._inventory,
        transactionCoordinator: this._coordinator,
      });
      this._ownsPremisesManager = false;
    } else {
      this._premisesManager = new LeasablePremisesAndShopkeepingManager3D({
        scene: options.scene ?? null,
        buildingPhysics: this._buildingPhysics,
        interactionSockets: this._interactionSockets,
        economyLedger: this._ledger,
        inventoryService: this._inventory,
        transactionCoordinator: this._coordinator,
        defaultOwnerActorId: this._defaultOwnerActorId,
      });
      this._ownsPremisesManager = true;
    }

    /** @type {Map<string, object>} commandId -> idempotent lease/shop receipt */
    this._receipts = new Map();
    /** @type {Map<string, Array<object>>} premisesId -> DailyClosingStatement[] */
    this._closingStatementsByPremises = new Map();
    /** @type {Map<string, object>} lotId -> live auction hall bidding record */
    this._auctionHallLots = new Map();
    /** @type {Array<object>} immutable settled auction records */
    this._auctionSettlementHistory = [];

    this._clockUnsubscribe = null;
    this._seq = 1;
    this._disposed = false;

    if (options.worldClock && typeof options.worldClock.subscribe === 'function') {
      this.bindWorldClock(options.worldClock);
    }
  }

  get economyLedger() {
    return this._ledger;
  }

  get inventoryService() {
    return this._inventory;
  }

  get transactionCoordinator() {
    return this._coordinator;
  }

  get premisesManager() {
    return this._premisesManager;
  }

  get disposed() {
    return this._disposed;
  }

  _nextCommandId(prefix) {
    return `${prefix}_${this._sessionId}_${this._seq++}`;
  }

  _ensureShelfInventoryContainer(premisesId) {
    const shelfActorId = getPremisesShelfActorId(premisesId);
    if (!this._inventory.hasActor(shelfActorId)) {
      this._inventory.configureActor(shelfActorId, {
        maxSlots: 96,
        maxWeightKg: 5000,
      });
    }
    return shelfActorId;
  }

  _makeFailure(commandId, actorId, code, reason, extra = {}) {
    const safeCmdId = isNonEmptyString(commandId) ? commandId.trim() : 'invalid_command';
    const balCp = isNonEmptyString(actorId) ? this._ledger.getBalanceCp(actorId) : 0;
    const res = Object.freeze({
      ok: false,
      code,
      reason: sanitizeText(reason, 'Operation aborted and rolled back'),
      commandId: safeCmdId,
      balanceAfterGp: cpToGp(balCp),
      balanceAfterCp: balCp,
      committedRevision: this._ledger.getRevision(),
      events: Object.freeze([]),
      ...extra,
    });
    return res;
  }

  // ==========================================================================
  // 1. Atomic Premises Lease, Door Lock Ownership & Furniture Placement Loop
  // ==========================================================================

  /**
   * Atomically executes:
   *   Apply -> EconomyLedger debit (deposit + first-period rent) -> grant lease ownership
   *   & unlock BuildingPhysics Portal door -> unlock interior furniture placement.
   *
   * Enforces Blueprint Redline: Never revert visuals/ownership while retaining currency debit!
   */
  signLease(request = {}, options = {}) {
    if (this._disposed) {
      return this._makeFailure(request?.commandId, request?.actorId, 'TRANSACTION_ROLLED_BACK', 'Service disposed');
    }
    const actorId = isNonEmptyString(request.actorId) ? request.actorId.trim() : this._defaultOwnerActorId;
    const commandId = isNonEmptyString(request.commandId)
      ? request.commandId.trim()
      : this._nextCommandId('cmd_sign_lease');

    if (this._receipts.has(commandId)) {
      return Object.freeze({
        ...this._receipts.get(commandId),
        idempotentReplay: true,
      });
    }

    const premisesId = isNonEmptyString(request.premisesId) ? request.premisesId.trim() : '';
    const prem = LEASABLE_PREMISES_CATALOG[premisesId];
    if (!prem) {
      return this._makeFailure(commandId, actorId, 'INVALID_PREMISES', `Unknown premisesId "${premisesId}"`);
    }

    const existingContract = this._premisesManager.leaseContracts.get(premisesId);
    if (existingContract?.active) {
      return this._makeFailure(
        commandId,
        actorId,
        'ALREADY_LEASED',
        `Premises "${premisesId}" is already under an active lease`
      );
    }

    const weeksPrepaid = Math.max(1, Math.min(8, Math.round(Number(request.weeksPrepaid ?? 1))));
    const depositGp = prem.securityDepositGp;
    const firstPeriodRentGp = prem.weeklyRentGp * weeksPrepaid;
    const totalDueGp = depositGp + firstPeriodRentGp;
    const totalDueCp = gpToCp(totalDueGp);

    const doorPt = prem.getDoorwayWorldInteractionPoint();
    const actorContext = isPlainObject(request.actorContext)
      ? { ...request.actorContext, actorId }
      : request.requireOnSite === false
        ? {
            actorId,
            position: { x: doorPt.x, y: doorPt.y, z: doorPt.z },
            floorNumber: prem.worldPos.floorNumber,
          }
        : { actorId };

    if (request.requireOnSite !== false) {
      const prox = prem.evaluateOnSiteProximity(actorContext);
      if (!prox.onSite) {
        return this._makeFailure(
          commandId,
          actorId,
          'OUT_OF_RANGE',
          `Actor must stand within ${prox.requiredMaxDistanceM}m of premises doorway`,
          { proximity: prox }
        );
      }
    }

    if (
      request.expectedRevision !== undefined &&
      request.expectedRevision !== this._ledger.getRevision()
    ) {
      return this._makeFailure(
        commandId,
        actorId,
        'REVISION_CONFLICT',
        `Expected ledger revision ${request.expectedRevision}, actual ${this._ledger.getRevision()}`
      );
    }

    const currentBalanceCp = this._ledger.getBalanceCp(actorId);
    if (currentBalanceCp < totalDueCp) {
      return this._makeFailure(
        commandId,
        actorId,
        'INSUFFICIENT_FUNDS',
        `Insufficient funds for lease deposit + rent: need ${totalDueGp} GP, have ${cpToGp(currentBalanceCp)} GP`,
        { requiredGoldGp: totalDueGp, availableGoldGp: cpToGp(currentBalanceCp) }
      );
    }

    const ledgerSp = this._ledger.createSavepoint();
    const invSp = this._inventory.createSavepoint();
    const portalId = this._premisesManager.getPremisesPortalId(premisesId);
    const previousDoorState =
      this._buildingPhysics?.getPortal?.(portalId)?.doorState || 'locked';

    const rollbackAll = () => {
      this._premisesManager.leaseContracts.delete(premisesId);
      const b = this._premisesManager.interiorBuilders.get(premisesId);
      if (b) {
        this._premisesManager.activeInteriorsGroup.remove(b.rootGroup);
        b.dispose();
        this._premisesManager.interiorBuilders.delete(premisesId);
      }
      const d = this._premisesManager.staffDirectors.get(premisesId);
      if (d) {
        d.dispose();
        this._premisesManager.staffDirectors.delete(premisesId);
      }
      this._premisesManager._syncAllPremisesPortalsInPhysics();
      if (this._buildingPhysics && typeof this._buildingPhysics.setPortalState === 'function') {
        this._buildingPhysics.setPortalState(portalId, previousDoorState);
      }
      this._premisesManager._refreshExteriorHub3D(premisesId);
      this._inventory.rollbackToSavepoint(invSp);
      this._ledger.rollbackToSavepoint(ledgerSp);
    };

    try {
      const tx = this._ledger.transact({
        commandId,
        sessionId: this._sessionId,
        actorId,
        counterpartyId: prem.propertyStewardNpc.stewardId,
        kind: 'lease_rent',
        deltaCp: -totalDueCp,
        reason: `Signed lease for ${prem.id} (deposit ${depositGp} GP + rent ${firstPeriodRentGp} GP)`,
        gameSeconds: request.gameSeconds,
        metadata: {
          premisesId,
          depositGp,
          firstPeriodRentGp,
          weeksPrepaid,
        },
      });
      if (!tx.ok) {
        rollbackAll();
        return this._makeFailure(commandId, actorId, tx.code, tx.reason);
      }

      if (options._simulatePostDebitFailure === true) {
        throw new Error('Simulated post-debit premises grant failure');
      }

      const leaseGrant = this._premisesManager.signLeaseAtPremises(premisesId, actorContext, {
        weeksPrepaid,
        customSignboardTitleZh: request.customSignboardTitleZh,
        archetypeMode: request.archetypeMode,
        structuralState: request.structuralState,
        autoRenew: request.autoRenew !== false,
        skipLedgerDebit: true,
        actorId,
      });
      if (!leaseGrant.ok) {
        rollbackAll();
        return this._makeFailure(
          commandId,
          actorId,
          'TRANSACTION_ROLLED_BACK',
          `Premises grant rejected (${leaseGrant.reason}); debit rolled back`
        );
      }

      const contract = this._premisesManager.leaseContracts.get(premisesId);
      if (contract) {
        contract.ownerActorId = actorId;
        contract.autoRenew = request.autoRenew !== false;
        contract.doorState = 'open';
        contract.strongboxPendingCp = 0;
      }

      const shelfActorId = this._ensureShelfInventoryContainer(premisesId);
      const portalRes = this._premisesManager.setPremisesDoorState(premisesId, 'open', { actorId });
      if (!portalRes.ok) {
        rollbackAll();
        return this._makeFailure(commandId, actorId, 'TRANSACTION_ROLLED_BACK', 'Portal unlock failed; debit rolled back');
      }

      const result = Object.freeze({
        ok: true,
        commandId,
        transactionId: tx.transactionId,
        premisesId,
        ownerActorId: actorId,
        shelfActorId,
        portalId,
        doorState: 'open',
        furniturePlacementUnlocked: true,
        depositPaidGp: depositGp,
        rentPaidGp: firstPeriodRentGp,
        totalPaidGp: totalDueGp,
        remainingPaidDays: contract.remainingPaidDays,
        balanceAfterGp: tx.balanceAfterGp,
        balanceAfterCp: tx.balanceAfterCp,
        committedRevision: tx.committedRevision,
        events: tx.events,
        idempotentReplay: false,
      });

      const check = validateCommandResult(result);
      if (!check.ok) {
        rollbackAll();
        return this._makeFailure(commandId, actorId, 'TRANSACTION_ROLLED_BACK', check.errors[0].message);
      }
      const hygiene = validateTextHygiene(result.events);
      if (!hygiene.ok) {
        rollbackAll();
        return this._makeFailure(commandId, actorId, 'TRANSACTION_ROLLED_BACK', hygiene.errors[0].message);
      }

      this._receipts.set(commandId, result);
      return result;
    } catch (err) {
      rollbackAll();
      return this._makeFailure(
        commandId,
        actorId,
        'TRANSACTION_ROLLED_BACK',
        err instanceof Error ? err.message : 'Unexpected lease error'
      );
    }
  }

  /**
   * Toggles the leased premises entrance Portal door lock ('open' | 'closed' | 'locked').
   * Strictly restricted to the active leaseholder or authorized co-op peer.
   */
  setPremisesDoorLockState(request = {}) {
    const premisesId = String(request.premisesId || '').trim();
    const actorId = isNonEmptyString(request.actorId) ? request.actorId.trim() : this._defaultOwnerActorId;
    const doorState = String(request.doorState || 'open').trim();
    return this._premisesManager.setPremisesDoorState(premisesId, doorState, { actorId });
  }

  /**
   * Renews rent for an active leased premises atomically through EconomyLedger.
   */
  renewLeaseRent(request = {}) {
    const actorId = isNonEmptyString(request.actorId) ? request.actorId.trim() : this._defaultOwnerActorId;
    const commandId = isNonEmptyString(request.commandId)
      ? request.commandId.trim()
      : this._nextCommandId('cmd_renew_rent');
    if (this._receipts.has(commandId)) {
      return Object.freeze({ ...this._receipts.get(commandId), idempotentReplay: true });
    }

    const premisesId = String(request.premisesId || '').trim();
    const prem = LEASABLE_PREMISES_CATALOG[premisesId];
    const contract = this._premisesManager.leaseContracts.get(premisesId);
    if (!prem || !contract?.active) {
      return this._makeFailure(commandId, actorId, 'PREMISES_NOT_LEASED', `Premises "${premisesId}" is not actively leased`);
    }

    const weeks = Math.max(1, Math.min(8, Math.round(Number(request.weeksToPay ?? 1))));
    const rentGp = prem.weeklyRentGp * weeks;
    const rentCp = gpToCp(rentGp);

    const tx = this._ledger.transact({
      commandId,
      sessionId: this._sessionId,
      actorId,
      counterpartyId: prem.propertyStewardNpc.stewardId,
      kind: 'lease_rent',
      deltaCp: -rentCp,
      expectedRevision: request.expectedRevision,
      reason: `Renewed lease rent for ${premisesId} (${weeks} week(s))`,
      gameSeconds: request.gameSeconds,
    });
    if (!tx.ok) {
      return this._makeFailure(commandId, actorId, tx.code, tx.reason, { requiredGoldGp: rentGp });
    }

    contract.remainingPaidDays += weeks * 7;
    contract.cumulativeRentPaidGp += rentGp;
    contract.rentOverdue = false;

    const result = Object.freeze({
      ok: true,
      commandId,
      transactionId: tx.transactionId,
      premisesId,
      rentPaidGp: rentGp,
      remainingPaidDays: contract.remainingPaidDays,
      balanceAfterGp: tx.balanceAfterGp,
      balanceAfterCp: tx.balanceAfterCp,
      committedRevision: tx.committedRevision,
      events: tx.events,
      idempotentReplay: false,
    });
    this._receipts.set(commandId, result);
    return result;
  }

  /**
   * Places an interior furnishing atomically:
   *   1. Verifies active lease ownership
   *   2. Validates room bounds + 0.95m portal clearance + furniture OBB non-overlap + live actor capsule clearance
   *   3. Atomically debits furnishing cost in EconomyLedger and registers 3D mesh + BuildingPhysics OBB + InteractionSocket
   */
  placeFurnishing(request = {}, options = {}) {
    const actorId = isNonEmptyString(request.actorId) ? request.actorId.trim() : this._defaultOwnerActorId;
    const commandId = isNonEmptyString(request.commandId)
      ? request.commandId.trim()
      : this._nextCommandId('cmd_place_furnishing');
    if (this._receipts.has(commandId)) {
      return Object.freeze({ ...this._receipts.get(commandId), idempotentReplay: true });
    }

    const premisesId = String(request.premisesId || '').trim();
    const contract = this._premisesManager.leaseContracts.get(premisesId);
    if (!contract?.active) {
      return this._makeFailure(commandId, actorId, 'PREMISES_NOT_LEASED', `Premises "${premisesId}" is not leased`);
    }
    if (contract.ownerActorId && contract.ownerActorId !== actorId && !(contract.coopAuthorizedPeers || []).includes(actorId)) {
      return this._makeFailure(commandId, actorId, 'UNAUTHORIZED_OWNER', 'Actor is not authorized to furnish this premises');
    }

    const arch = resolvePremisesFurnishingArchetype(request.archetypeId);
    if (!arch) {
      return this._makeFailure(commandId, actorId, 'UNKNOWN_FURNISHING', `Unknown furnishing "${request.archetypeId}"`);
    }

    const { builder } = this._premisesManager._ensureInteriorAndStaffDirector(premisesId);
    const placementContext = {
      occupiedActors: request.occupiedActors,
      portals: request.portals,
      customPlacementId: request.customPlacementId,
    };
    const preCheck = builder.validatePlacement(
      arch.id,
      request.gridX,
      request.gridZ,
      request.rotationDeg ?? 0,
      request.customPlacementId || null,
      placementContext
    );
    if (!preCheck.ok) {
      return this._makeFailure(
        commandId,
        actorId,
        preCheck.code || preCheck.reason,
        preCheck.reason,
        { validation: preCheck }
      );
    }

    const ledgerSp = this._ledger.createSavepoint();
    const costCp = gpToCp(arch.costGp);

    const tx = this._ledger.transact({
      commandId,
      sessionId: this._sessionId,
      actorId,
      counterpartyId: `carpenter_guild:${premisesId}`,
      kind: 'trade_buy',
      deltaCp: -costCp,
      expectedRevision: request.expectedRevision,
      reason: `Placed furnishing ${arch.id} in ${premisesId}`,
      gameSeconds: request.gameSeconds,
    });
    if (!tx.ok) {
      this._ledger.rollbackToSavepoint(ledgerSp);
      return this._makeFailure(commandId, actorId, tx.code, tx.reason, { requiredGoldGp: arch.costGp });
    }

    if (options._simulatePlacementCrash === true) {
      this._ledger.rollbackToSavepoint(ledgerSp);
      return this._makeFailure(commandId, actorId, 'TRANSACTION_ROLLED_BACK', 'Simulated placement failure rolled back debit');
    }

    const placed = builder.placeFurnishing(
      arch.id,
      request.gridX,
      request.gridZ,
      request.rotationDeg ?? 0,
      placementContext
    );
    if (!placed.ok) {
      this._ledger.rollbackToSavepoint(ledgerSp);
      return this._makeFailure(commandId, actorId, placed.code || placed.reason, placed.reason);
    }

    const result = Object.freeze({
      ok: true,
      commandId,
      transactionId: tx.transactionId,
      premisesId,
      placementId: placed.placementId,
      archetypeId: placed.archetypeId,
      colliderId: placed.colliderId,
      socketEntityId: placed.socketEntityId,
      socketIds: Object.freeze([...(placed.socketIds || [])]),
      bounds: placed.bounds,
      costPaidGp: arch.costGp,
      balanceAfterGp: tx.balanceAfterGp,
      balanceAfterCp: tx.balanceAfterCp,
      committedRevision: tx.committedRevision,
      events: tx.events,
      idempotentReplay: false,
    });
    this._receipts.set(commandId, result);
    return result;
  }

  /**
   * Undoes the most recent furnishing placement in `premisesId`, removing 3D mesh,
   * BuildingPhysics OBB collider, and InteractionSockets in lockstep while refunding
   * the furnishing purchase cost and returning any stocked items back to player inventory.
   */
  undoLastFurnishing(request = {}) {
    const actorId = isNonEmptyString(request.actorId) ? request.actorId.trim() : this._defaultOwnerActorId;
    const commandId = isNonEmptyString(request.commandId)
      ? request.commandId.trim()
      : this._nextCommandId('cmd_undo_furnishing');
    const premisesId = String(request.premisesId || '').trim();
    const builder = this._premisesManager.interiorBuilders.get(premisesId);
    if (!builder || builder._placementUndoStack.length === 0) {
      return this._makeFailure(commandId, actorId, 'NOTHING_TO_UNDO', 'No furnishing placement available to undo');
    }

    const topPlacementId = builder._placementUndoStack[builder._placementUndoStack.length - 1];
    return this.demolishFurnishing({
      commandId,
      actorId,
      premisesId,
      placementId: topPlacementId,
      fullUndoRefund: request.fullUndoRefund !== false,
      gameSeconds: request.gameSeconds,
    });
  }

  /**
   * Demolishes a placed furnishing, atomically returning any stocked shelf merchandise
   * back to the owner's InventoryService, removing its BuildingPhysics collider and
   * InteractionSockets, and refunding currency to EconomyLedger.
   */
  demolishFurnishing(request = {}) {
    const actorId = isNonEmptyString(request.actorId) ? request.actorId.trim() : this._defaultOwnerActorId;
    const commandId = isNonEmptyString(request.commandId)
      ? request.commandId.trim()
      : this._nextCommandId('cmd_demolish_furnishing');
    const premisesId = String(request.premisesId || '').trim();
    const placementId = String(request.placementId || '').trim();

    const builder = this._premisesManager.interiorBuilders.get(premisesId);
    const rec = builder?.placements.get(placementId);
    if (!builder || !rec) {
      return this._makeFailure(commandId, actorId, 'PLACEMENT_NOT_FOUND', `Placement "${placementId}" not found`);
    }

    const invSp = this._inventory.createSavepoint();
    const ledgerSp = this._ledger.createSavepoint();

    // Return any stocked shelf items from premises_shelf:<id> back to owner's inventory first
    const shelfActorId = getPremisesShelfActorId(premisesId);
    const stockedItems = rec.stockedMerchandise.filter((m) => m.quantity > 0);
    if (stockedItems.length > 0 && this._inventory.hasActor(shelfActorId)) {
      const xferBack = this._inventory.transfer({
        fromActorId: shelfActorId,
        toActorId: actorId,
        items: stockedItems.map((m) => ({ itemId: m.itemId, quantity: m.quantity })),
      });
      if (!xferBack.ok) {
        this._inventory.rollbackToSavepoint(invSp);
        return this._makeFailure(
          commandId,
          actorId,
          xferBack.code,
          `Cannot demolish rack while owner inventory cannot receive stocked items: ${xferBack.reason}`
        );
      }
    }

    const dem = builder.demolishFurnishing(placementId);
    if (!dem.ok) {
      this._inventory.rollbackToSavepoint(invSp);
      this._ledger.rollbackToSavepoint(ledgerSp);
      return this._makeFailure(commandId, actorId, dem.code || dem.reason, dem.reason);
    }

    const refundGp = request.fullUndoRefund === true ? dem.costGp : dem.refundGp;
    const tx = this._ledger.transact({
      commandId,
      sessionId: this._sessionId,
      actorId,
      counterpartyId: `carpenter_guild:${premisesId}`,
      kind: 'refund',
      deltaCp: gpToCp(refundGp),
      allowZero: true,
      reason: `Removed furnishing ${placementId} from ${premisesId}`,
      gameSeconds: request.gameSeconds,
    });
    if (!tx.ok) {
      this._inventory.rollbackToSavepoint(invSp);
      this._ledger.rollbackToSavepoint(ledgerSp);
      return this._makeFailure(commandId, actorId, tx.code, tx.reason);
    }

    return Object.freeze({
      ok: true,
      commandId,
      transactionId: tx.transactionId,
      premisesId,
      demolishedPlacementId: placementId,
      refundedGp: refundGp,
      returnedMerchandise: dem.returnedMerchandise,
      balanceAfterGp: tx.balanceAfterGp,
      balanceAfterCp: tx.balanceAfterCp,
      committedRevision: tx.committedRevision,
      events: tx.events,
    });
  }

  // ==========================================================================
  // 2. Atomic Shopkeeping Real-Inventory Stocking, Customer Sales & Settlement
  // ==========================================================================

  /**
   * Atomically transfers real items from the player's InventoryService into the shop's
   * shelf container (`premises_shelf:<premisesId>`) and mounts 3D display meshes on the rack.
   * Strictly forbids thin-air item fabrication!
   */
  stockShelfFromInventory(request = {}) {
    if (this._disposed) {
      return this._makeFailure(request?.commandId, request?.actorId, 'TRANSACTION_ROLLED_BACK', 'Service disposed');
    }
    const actorId = isNonEmptyString(request.actorId) ? request.actorId.trim() : this._defaultOwnerActorId;
    const commandId = isNonEmptyString(request.commandId)
      ? request.commandId.trim()
      : this._nextCommandId('cmd_stock_shelf');
    if (this._receipts.has(commandId)) {
      return Object.freeze({ ...this._receipts.get(commandId), idempotentReplay: true });
    }

    const premisesId = String(request.premisesId || '').trim();
    const contract = this._premisesManager.leaseContracts.get(premisesId);
    if (!contract?.active) {
      return this._makeFailure(commandId, actorId, 'PREMISES_NOT_LEASED', `Premises "${premisesId}" is not leased`);
    }

    const itemId = isNonEmptyString(request.itemId) ? request.itemId.trim() : '';
    const quantity = Math.trunc(Number(request.quantity ?? 0));
    if (!itemId || !Number.isInteger(quantity) || quantity <= 0) {
      return this._makeFailure(commandId, actorId, 'INVALID_AMOUNT', 'Valid itemId and positive integer quantity required');
    }

    const unitPriceGp = Number(request.unitPriceGp);
    if (!Number.isFinite(unitPriceGp) || unitPriceGp <= 0 || gpToCp(unitPriceGp) === null) {
      return this._makeFailure(commandId, actorId, 'INVALID_AMOUNT', 'Valid positive unitPriceGp required');
    }

    // Strict verification that player actually owns the items in InventoryService
    if (!this._inventory.hasItem(actorId, itemId, quantity)) {
      return this._makeFailure(
        commandId,
        actorId,
        'INSUFFICIENT_ITEMS',
        `Actor "${actorId}" does not have ${quantity}x "${itemId}" in inventory`
      );
    }

    const { builder } = this._premisesManager._ensureInteriorAndStaffDirector(premisesId);
    let placementId = isNonEmptyString(request.placementId) ? request.placementId.trim() : null;
    if (!placementId) {
      for (const rec of builder.placements.values()) {
        const arch = resolvePremisesFurnishingArchetype(rec.archetypeId);
        if (arch && arch.displaySlots.length > 0) {
          placementId = rec.placementId;
          break;
        }
      }
    }
    if (!placementId) {
      return this._makeFailure(commandId, actorId, 'NO_DISPLAY_RACK', 'No display shelf or counter placed in premises');
    }

    // Grab item metadata from player's real inventory entry before transfer so display name is preserved
    const playerItems = this._inventory.getInventory(actorId);
    const sourceEntry = playerItems.find((e) => (e.id || e.itemId) === itemId) || null;
    const resolvedNameZh = sanitizeText(
      request.nameZh || sourceEntry?.nameZh || sourceEntry?.displayNameZh || itemId,
      itemId
    );

    const shelfActorId = this._ensureShelfInventoryContainer(premisesId);
    const invSp = this._inventory.createSavepoint();

    const xfer = this._inventory.transfer({
      fromActorId: actorId,
      toActorId: shelfActorId,
      items: [{ itemId, quantity }],
      sessionId: this._sessionId,
    });
    if (!xfer.ok) {
      this._inventory.rollbackToSavepoint(invSp);
      return this._makeFailure(commandId, actorId, xfer.code, xfer.reason);
    }

    const rackRes = builder.stockMerchandiseOnRack(placementId, {
      itemId,
      nameZh: resolvedNameZh,
      merchCategory: request.merchCategory || sourceEntry?.category || 'adventurer_supply',
      baseValueGp: request.baseValueGp ?? unitPriceGp,
      unitPriceGp,
      quantity,
    });
    if (!rackRes.ok) {
      this._inventory.rollbackToSavepoint(invSp);
      return this._makeFailure(commandId, actorId, rackRes.reason, rackRes.reason);
    }

    // Ensure exact stated unitPriceGp is preserved without silent clamping distortion
    const rec = builder.placements.get(placementId);
    const slot = rec?.stockedMerchandise.find((s) => s.itemId === itemId);
    if (slot) {
      slot.unitPriceGp = unitPriceGp;
    }

    const result = Object.freeze({
      ok: true,
      commandId,
      premisesId,
      placementId,
      shelfActorId,
      itemId,
      nameZh: resolvedNameZh,
      quantityStocked: quantity,
      unitPriceGp,
      playerRemainingCount: this._inventory.getItemCount(actorId, itemId),
      shelfTotalCount: this._inventory.getItemCount(shelfActorId, itemId),
      committedRevision: this._ledger.getRevision(),
      balanceAfterGp: this._ledger.getBalanceGp(actorId),
      balanceAfterCp: this._ledger.getBalanceCp(actorId),
      events: xfer.events || Object.freeze([]),
      idempotentReplay: false,
    });
    this._receipts.set(commandId, result);
    return result;
  }

  /**
   * Simulates walk-in customer foot traffic purchasing ONLY real items stocked on the shelves
   * (`premises_shelf:<premisesId>`). Zero thin-air item fabrication!
   */
  simulateCustomerSalesCycle(request = {}) {
    const premisesId = String(request.premisesId || '').trim();
    const contract = this._premisesManager.leaseContracts.get(premisesId);
    const prem = LEASABLE_PREMISES_CATALOG[premisesId];
    if (!prem || !contract?.active) {
      return { ok: false, code: 'PREMISES_NOT_LEASED', reason: 'Premises is not actively leased', premisesId };
    }

    const ownerActorId = String(contract.ownerActorId || this._defaultOwnerActorId);
    const shelfActorId = this._ensureShelfInventoryContainer(premisesId);
    const { builder, director } = this._premisesManager._ensureInteriorAndStaffDirector(premisesId);
    const ratings = builder.getInteriorRatings();

    const maxCustomerPurchases = Math.max(
      1,
      Math.min(
        24,
        Math.round(
          Number(
            request.customerPurchasesCount ??
              Math.max(2, Math.round((prem.baseDailyFootTraffic + ratings.totalAppeal * 0.4) * 0.35))
          )
        )
      )
    );

    const racksWithStock = Array.from(builder.placements.values()).filter((r) =>
      r.stockedMerchandise.some((m) => m.quantity > 0)
    );

    const soldLineMap = new Map();
    let unitsSoldCount = 0;
    let grossRevenueCp = 0;

    for (let c = 0; c < maxCustomerPurchases; c++) {
      let purchased = false;
      for (let rIdx = 0; rIdx < racksWithStock.length; rIdx++) {
        const rack = racksWithStock[(c + rIdx) % racksWithStock.length];
        const slot = rack.stockedMerchandise.find(
          (m) => m.quantity > 0 && this._inventory.hasItem(shelfActorId, m.itemId, 1)
        );
        if (!slot) continue;

        const unitPriceCp = gpToCp(slot.unitPriceGp);
        if (unitPriceCp === null || unitPriceCp <= 0) continue;

        const remRes = this._inventory.removeItems(shelfActorId, [{ itemId: slot.itemId, quantity: 1 }], {
          sessionId: this._sessionId,
        });
        if (!remRes.ok) continue;

        slot.quantity -= 1;
        unitsSoldCount += 1;
        grossRevenueCp += unitPriceCp;

        const prevLine = soldLineMap.get(slot.itemId) || {
          itemId: slot.itemId,
          nameZh: slot.nameZh,
          quantitySold: 0,
          unitPriceGp: slot.unitPriceGp,
          subtotalCp: 0,
        };
        prevLine.quantitySold += 1;
        prevLine.subtotalCp += unitPriceCp;
        soldLineMap.set(slot.itemId, prevLine);
        purchased = true;
        break;
      }
      if (!purchased) break;
    }

    for (const rack of racksWithStock) {
      builder._rebuildRackDisplayMeshes(rack);
    }

    if (unitsSoldCount > 0) {
      director.spawnWalkInCustomerVisual(`${premisesId}_sales_${this._seq}`);
      director.updateShopFloorActors3D(0.15, Number(request.hourOfDay ?? 12.0));
    }

    const settleDirectlyToLedger = request.settleDirectlyToLedger === true;
    let ledgerTx = null;
    if (grossRevenueCp > 0) {
      if (settleDirectlyToLedger) {
        ledgerTx = this._ledger.transact({
          commandId: isNonEmptyString(request.commandId)
            ? request.commandId.trim()
            : this._nextCommandId(`cmd_shop_sales_${premisesId}`),
          sessionId: this._sessionId,
          actorId: ownerActorId,
          counterpartyId: `walkin_customers:${premisesId}`,
          kind: 'trade_sell',
          deltaCp: grossRevenueCp,
          reason: `Customer retail sales at ${premisesId}`,
          gameSeconds: request.gameSeconds,
        });
      } else {
        contract.strongboxPendingCp = Number(contract.strongboxPendingCp || 0) + grossRevenueCp;
        contract.strongboxPendingGoldGp = cpToGp(contract.strongboxPendingCp);
      }
    }

    contract.cumulativeGrossRevenueGp = Number(
      (Number(contract.cumulativeGrossRevenueGp || 0) + cpToGp(grossRevenueCp)).toFixed(2)
    );

    const itemsSold = Array.from(soldLineMap.values()).map((line) =>
      Object.freeze({
        ...line,
        subtotalGp: cpToGp(line.subtotalCp),
      })
    );

    return Object.freeze({
      ok: true,
      premisesId,
      ownerActorId,
      unitsSoldCount,
      itemsSold: Object.freeze(itemsSold),
      grossRevenueCp,
      grossRevenueGp: cpToGp(grossRevenueCp),
      settledDirectlyToLedger: settleDirectlyToLedger,
      transactionId: ledgerTx?.transactionId || null,
      strongboxPendingGoldGp: cpToGp(Number(contract.strongboxPendingCp || 0)),
      ownerBalanceAfterGp: this._ledger.getBalanceGp(ownerActorId),
      ownerBalanceAfterCp: this._ledger.getBalanceCp(ownerActorId),
      remainingShelfItems: this._inventory.getInventory(shelfActorId),
    });
  }

  /**
   * Withdraws accumulated shop strongbox proceeds atomically into the owner's EconomyLedger.
   */
  collectStrongboxProceeds(request = {}) {
    const premisesId = String(request.premisesId || '').trim();
    const contract = this._premisesManager.leaseContracts.get(premisesId);
    const prem = LEASABLE_PREMISES_CATALOG[premisesId];
    const actorId = isNonEmptyString(request.actorId)
      ? request.actorId.trim()
      : String(contract?.ownerActorId || this._defaultOwnerActorId);
    const commandId = isNonEmptyString(request.commandId)
      ? request.commandId.trim()
      : this._nextCommandId('cmd_collect_strongbox');

    if (this._receipts.has(commandId)) {
      return Object.freeze({ ...this._receipts.get(commandId), idempotentReplay: true });
    }
    if (!prem || !contract?.active) {
      return this._makeFailure(commandId, actorId, 'PREMISES_NOT_LEASED', `Premises "${premisesId}" is not leased`);
    }

    if (request.requireOnSite === true && request.actorContext) {
      const prox = prem.evaluateOnSiteProximity(request.actorContext, 12.5);
      if (!prox.onSite) {
        return this._makeFailure(commandId, actorId, 'OUT_OF_RANGE', 'Must open strongbox on site at premises');
      }
    }

    const pendingCp =
      Number(contract.strongboxPendingCp || 0) > 0
        ? Number(contract.strongboxPendingCp)
        : gpToCp(Number(contract.strongboxPendingGoldGp || 0)) || 0;

    const tx = this._ledger.transact({
      commandId,
      sessionId: this._sessionId,
      actorId,
      counterpartyId: `strongbox:${premisesId}`,
      kind: 'trade_sell',
      deltaCp: pendingCp,
      allowZero: true,
      reason: `Withdrew strongbox revenue from ${premisesId}`,
      gameSeconds: request.gameSeconds,
    });
    if (!tx.ok) {
      return this._makeFailure(commandId, actorId, tx.code, tx.reason);
    }

    contract.strongboxPendingCp = 0;
    contract.strongboxPendingGoldGp = 0;

    const result = Object.freeze({
      ok: true,
      commandId,
      transactionId: tx.transactionId,
      premisesId,
      withdrawnGp: cpToGp(pendingCp),
      withdrawnCp: pendingCp,
      strongboxRemainingGp: 0,
      balanceAfterGp: tx.balanceAfterGp,
      balanceAfterCp: tx.balanceAfterCp,
      committedRevision: tx.committedRevision,
      events: tx.events,
      idempotentReplay: false,
    });
    this._receipts.set(commandId, result);
    return result;
  }

  /**
   * Executes end-of-day business settlement (invoked automatically on WorldClock.onDayRollover
   * or manually), running daily shelf sales, staff wage settlement, periodic weekly rent renewal,
   * and emitting an immutable DailyClosingStatement per leased premises.
   */
  settleBusinessDay(options = {}) {
    const dayNumber = Math.max(1, Math.trunc(Number(options.dayNumber ?? 1)));
    const gameSeconds = Number.isFinite(Number(options.gameSeconds)) ? Number(options.gameSeconds) : undefined;
    const settleDirectlyToLedger = options.settleDirectlyToLedger === true;
    const statements = [];

    for (const [premisesId, contract] of this._premisesManager.leaseContracts.entries()) {
      if (!contract.active) continue;
      const prem = LEASABLE_PREMISES_CATALOG[premisesId];
      if (!prem) continue;

      const ownerActorId = String(contract.ownerActorId || this._defaultOwnerActorId);
      const { director } = this._premisesManager._ensureInteriorAndStaffDirector(premisesId);

      contract.totalDaysOperated = Number(contract.totalDaysOperated || 0) + 1;
      contract.remainingPaidDays = Number(contract.remainingPaidDays || 0) - 1;

      // 1) Customer purchases of real stocked shelf merchandise
      const sales = this.simulateCustomerSalesCycle({
        premisesId,
        hourOfDay: 18.0,
        customerPurchasesCount: options.customerPurchasesCount,
        settleDirectlyToLedger: false,
        gameSeconds,
      });

      // 2) Staff daily wages deducted from strongbox first, then owner's EconomyLedger
      let totalWagesGp = 0;
      for (const s of director.staffRoster.values()) {
        totalWagesGp += Number(s.dailyWageGp || 0);
      }
      const totalWagesCp = gpToCp(totalWagesGp) || 0;
      let wagesPaidCp = 0;
      if (totalWagesCp > 0) {
        const currentStrongboxCp = Number(contract.strongboxPendingCp || 0);
        const fromBoxCp = Math.min(currentStrongboxCp, totalWagesCp);
        contract.strongboxPendingCp = currentStrongboxCp - fromBoxCp;
        contract.strongboxPendingGoldGp = cpToGp(contract.strongboxPendingCp);
        wagesPaidCp += fromBoxCp;

        const remainderWageCp = totalWagesCp - fromBoxCp;
        if (remainderWageCp > 0 && this._ledger.getBalanceCp(ownerActorId) >= remainderWageCp) {
          const wageTx = this._ledger.transact({
            commandId: this._nextCommandId(`cmd_wage_${premisesId}_d${dayNumber}`),
            sessionId: this._sessionId,
            actorId: ownerActorId,
            counterpartyId: `staff_payroll:${premisesId}`,
            kind: 'staff_wage',
            deltaCp: -remainderWageCp,
            reason: `Daily staff payroll for ${premisesId} (day ${dayNumber})`,
            gameSeconds,
          });
          if (wageTx.ok) {
            wagesPaidCp += remainderWageCp;
          }
        }
        contract.cumulativeWagesPaidGp = Number(
          (Number(contract.cumulativeWagesPaidGp || 0) + cpToGp(wagesPaidCp)).toFixed(2)
        );
      }

      // 3) Periodic weekly rent countdown & renewal when remainingPaidDays <= 0
      let rentRenewedCp = 0;
      if (contract.remainingPaidDays <= 0) {
        const weeklyRentCp = gpToCp(prem.weeklyRentGp);
        if (contract.autoRenew !== false) {
          if (Number(contract.strongboxPendingCp || 0) >= weeklyRentCp) {
            contract.strongboxPendingCp -= weeklyRentCp;
            contract.strongboxPendingGoldGp = cpToGp(contract.strongboxPendingCp);
            rentRenewedCp = weeklyRentCp;
            contract.remainingPaidDays += 7;
            contract.cumulativeRentPaidGp = Number(contract.cumulativeRentPaidGp || 0) + prem.weeklyRentGp;
            contract.rentOverdue = false;
          } else if (this._ledger.getBalanceCp(ownerActorId) >= weeklyRentCp) {
            const rentTx = this._ledger.transact({
              commandId: this._nextCommandId(`cmd_autorent_${premisesId}_d${dayNumber}`),
              sessionId: this._sessionId,
              actorId: ownerActorId,
              counterpartyId: prem.propertyStewardNpc.stewardId,
              kind: 'lease_rent',
              deltaCp: -weeklyRentCp,
              reason: `Periodic weekly lease rent renewal for ${premisesId} (day ${dayNumber})`,
              gameSeconds,
            });
            if (rentTx.ok) {
              rentRenewedCp = weeklyRentCp;
              contract.remainingPaidDays += 7;
              contract.cumulativeRentPaidGp = Number(contract.cumulativeRentPaidGp || 0) + prem.weeklyRentGp;
              contract.rentOverdue = false;
            }
          } else {
            contract.rentOverdue = true;
          }
        } else {
          contract.rentOverdue = true;
        }
      }

      // 4) Optional direct end-of-day sweep from strongbox into EconomyLedger
      let sweptToLedgerCp = 0;
      if (settleDirectlyToLedger && Number(contract.strongboxPendingCp || 0) > 0) {
        const sweepRes = this.collectStrongboxProceeds({
          actorId: ownerActorId,
          premisesId,
          gameSeconds,
        });
        if (sweepRes.ok) {
          sweptToLedgerCp = sweepRes.withdrawnCp;
        }
      }

      const shelfActorId = getPremisesShelfActorId(premisesId);
      const statement = Object.freeze({
        statementId: `stmt_${premisesId}_day_${dayNumber}_${this._seq++}`,
        premisesId,
        ownerActorId,
        dayNumber,
        gameSeconds: gameSeconds ?? 0,
        itemsSold: sales.itemsSold,
        unitsSoldCount: sales.unitsSoldCount,
        grossRevenueCp: sales.grossRevenueCp,
        grossRevenueGp: sales.grossRevenueGp,
        staffWagesPaidCp: wagesPaidCp,
        staffWagesPaidGp: cpToGp(wagesPaidCp),
        rentRenewedCp,
        rentRenewedGp: cpToGp(rentRenewedCp),
        netOperatingProceedsCp: sales.grossRevenueCp - wagesPaidCp - rentRenewedCp,
        netOperatingProceedsGp: cpToGp(sales.grossRevenueCp - wagesPaidCp - rentRenewedCp),
        creditedToLedgerGp: cpToGp(sweptToLedgerCp),
        strongboxBalanceAfterGp: cpToGp(Number(contract.strongboxPendingCp || 0)),
        ownerBalanceAfterGp: this._ledger.getBalanceGp(ownerActorId),
        remainingPaidDays: contract.remainingPaidDays,
        rentOverdue: Boolean(contract.rentOverdue),
        remainingShelfSkuCount: this._inventory.hasActor(shelfActorId)
          ? this._inventory.getInventory(shelfActorId).length
          : 0,
      });

      if (!this._closingStatementsByPremises.has(premisesId)) {
        this._closingStatementsByPremises.set(premisesId, []);
      }
      const list = this._closingStatementsByPremises.get(premisesId);
      list.push(statement);
      contract.ledgerHistory.push(statement);
      if (contract.ledgerHistory.length > 28) {
        contract.ledgerHistory.shift();
      }
      statements.push(statement);
    }

    return Object.freeze({
      ok: true,
      dayNumber,
      settledPremisesCount: statements.length,
      statements: Object.freeze(statements),
    });
  }

  getClosingStatements(premisesId) {
    const list = this._closingStatementsByPremises.get(String(premisesId || '').trim()) || [];
    return Object.freeze([...list]);
  }

  // ==========================================================================
  // 3. Authoritative Royal Auction Transaction Loop (9999 - 520 = 9479 GP)
  // ==========================================================================

  /**
   * Registers a Royal Auction lot in both the auction hall bid board and TransactionCoordinator.
   */
  registerAuctionLot(lotSpec = {}) {
    if (!isPlainObject(lotSpec) || !isNonEmptyString(lotSpec.lotId)) {
      throw new TypeError('registerAuctionLot requires a non-empty lotId');
    }
    if (!isPlainObject(lotSpec.item) || !isNonEmptyString(lotSpec.item.itemId || lotSpec.item.id)) {
      throw new TypeError(`Auction lot "${lotSpec.lotId}" requires a valid item payload`);
    }

    const lotId = lotSpec.lotId.trim();
    const reservePriceGp = Math.max(0, Number(lotSpec.reservePriceGp ?? lotSpec.startingBidGp ?? 0));
    const startingBidGp = Math.max(1, Number(lotSpec.startingBidGp ?? (reservePriceGp || 10)));
    const buyoutPriceGp =
      lotSpec.buyoutPriceGp !== undefined && lotSpec.buyoutPriceGp !== null
        ? Number(lotSpec.buyoutPriceGp)
        : null;

    const normalizedItem = {
      ...deepClone(lotSpec.item),
      id: String(lotSpec.item.id || lotSpec.item.itemId).trim(),
      itemId: String(lotSpec.item.itemId || lotSpec.item.id).trim(),
      quantity: Math.max(1, Math.trunc(Number(lotSpec.item.quantity ?? 1))),
    };

    this._coordinator.registerAuctionLot({
      lotId,
      item: normalizedItem,
      sellerId: isNonEmptyString(lotSpec.sellerId) ? lotSpec.sellerId.trim() : null,
      reservePriceGp,
      eligibleBidders: Array.isArray(lotSpec.eligibleBidders) ? lotSpec.eligibleBidders : null,
      escrowed: lotSpec.escrowed !== false,
    });

    const record = {
      lotId,
      titleZh: sanitizeText(lotSpec.titleZh || normalizedItem.nameZh || normalizedItem.itemId, lotId),
      item: normalizedItem,
      sellerId: isNonEmptyString(lotSpec.sellerId) ? lotSpec.sellerId.trim() : null,
      startingBidGp,
      startingBidCp: gpToCp(startingBidGp),
      reservePriceGp,
      reservePriceCp: gpToCp(reservePriceGp),
      buyoutPriceGp,
      buyoutPriceCp: buyoutPriceGp !== null ? gpToCp(buyoutPriceGp) : null,
      eligibleBidders: Array.isArray(lotSpec.eligibleBidders) ? [...lotSpec.eligibleBidders] : null,
      escrowed: lotSpec.escrowed !== false,
      status: 'open',
      highestBidderId: null,
      highestBidCp: null,
      highestBidGp: null,
      bidHistory: [],
      settledTransactionId: null,
      settledCommandId: null,
    };
    this._auctionHallLots.set(lotId, record);
    return Object.freeze(deepClone(record));
  }

  /**
   * Places a live validated bid on an open auction lot (verifying bidder's authoritative ledger balance).
   */
  placeAuctionBid(request = {}) {
    const lotId = isNonEmptyString(request.lotId) ? request.lotId.trim() : '';
    const bidderId = isNonEmptyString(request.bidderId) ? request.bidderId.trim() : '';
    const lot = this._auctionHallLots.get(lotId);

    if (!lot || lot.status !== 'open') {
      return Object.freeze({
        ok: false,
        code: 'LOT_UNAVAILABLE',
        reason: `Auction lot "${lotId}" is not open for bidding`,
      });
    }
    if (!bidderId) {
      return Object.freeze({
        ok: false,
        code: 'INVALID_BIDDER',
        reason: 'bidderId is required',
      });
    }
    if (lot.eligibleBidders && !lot.eligibleBidders.includes(bidderId)) {
      return Object.freeze({
        ok: false,
        code: 'BIDDER_NOT_ELIGIBLE',
        reason: `Bidder "${bidderId}" is not eligible for lot "${lotId}"`,
      });
    }

    const bidCp =
      request.bidAmountCp !== undefined
        ? Number(request.bidAmountCp)
        : gpToCp(Number(request.bidAmountGp));
    if (bidCp === null || !Number.isInteger(bidCp) || bidCp <= 0) {
      return Object.freeze({
        ok: false,
        code: 'INVALID_AMOUNT',
        reason: 'Bid amount must be a positive exact currency value',
      });
    }
    if (bidCp < lot.startingBidCp || bidCp < lot.reservePriceCp) {
      return Object.freeze({
        ok: false,
        code: 'BID_BELOW_RESERVE',
        reason: `Bid ${cpToGp(bidCp)} GP is below starting/reserve price`,
      });
    }
    if (lot.highestBidCp !== null && bidCp <= lot.highestBidCp) {
      return Object.freeze({
        ok: false,
        code: 'BID_TOO_LOW',
        reason: `Bid ${cpToGp(bidCp)} GP must exceed current highest bid ${lot.highestBidGp} GP`,
      });
    }

    const bidderBalanceCp = this._ledger.getBalanceCp(bidderId);
    if (bidderBalanceCp < bidCp) {
      return Object.freeze({
        ok: false,
        code: 'INSUFFICIENT_FUNDS',
        reason: `Bidder "${bidderId}" lacks funds for ${cpToGp(bidCp)} GP bid (balance ${cpToGp(bidderBalanceCp)} GP)`,
      });
    }

    lot.highestBidderId = bidderId;
    lot.highestBidCp = bidCp;
    lot.highestBidGp = cpToGp(bidCp);
    lot.bidHistory.push({
      bidderId,
      bidCp,
      bidGp: cpToGp(bidCp),
      revisionAtBid: this._ledger.getRevision(),
    });

    return Object.freeze({
      ok: true,
      lotId,
      highestBidderId: lot.highestBidderId,
      highestBidGp: lot.highestBidGp,
      highestBidCp: lot.highestBidCp,
      bidCount: lot.bidHistory.length,
    });
  }

  /**
   * Settles a Royal Auction lot atomically via `TransactionCoordinator.settleAuction`:
   *   - Initial 9999 GP, hammer price 520 GP -> exact 9479 GP (947900 cp) balanceAfter
   *   - Winner's InventoryService receives the auction item and immutable settlement record
   *   - Full atomic rollback if winner inventory is full, funds insufficient, or revision conflicts
   */
  settleAuctionLot(request = {}) {
    if (this._disposed) {
      return this._makeFailure(request?.commandId, request?.winnerId, 'TRANSACTION_ROLLED_BACK', 'Service disposed');
    }
    const lotId = isNonEmptyString(request.lotId) ? request.lotId.trim() : '';
    const hallLot = this._auctionHallLots.get(lotId) || null;
    const winnerId = isNonEmptyString(request.winnerId)
      ? request.winnerId.trim()
      : (hallLot?.highestBidderId || '');
    const commandId = isNonEmptyString(request.commandId)
      ? request.commandId.trim()
      : this._nextCommandId(`cmd_settle_auction_${lotId || 'lot'}`);

    const finalPriceCp =
      request.finalPriceCp !== undefined
        ? request.finalPriceCp
        : request.finalPriceGp !== undefined
          ? undefined
          : (hallLot?.highestBidCp ?? undefined);
    const finalPriceGp =
      request.finalPriceGp !== undefined
        ? request.finalPriceGp
        : finalPriceCp === undefined && hallLot?.highestBidGp !== null && hallLot?.highestBidGp !== undefined
          ? hallLot.highestBidGp
          : undefined;

    const txRes = this._coordinator.settleAuction({
      commandId,
      sessionId: this._sessionId,
      lotId,
      winnerId,
      item: request.item || hallLot?.item,
      sellerId: request.sellerId ?? hallLot?.sellerId ?? undefined,
      escrowed: request.escrowed ?? hallLot?.escrowed,
      finalPriceGp,
      finalPriceCp,
      expectedRevision: request.expectedRevision,
      gameSeconds: request.gameSeconds,
    });

    if (txRes.ok) {
      const resolvedItem = request.item || hallLot?.item || this._coordinator.getAuctionLot(lotId)?.item || null;
      if (hallLot) {
        hallLot.status = 'settled';
        hallLot.highestBidderId = winnerId;
        hallLot.highestBidCp = finalPriceCp !== undefined ? finalPriceCp : gpToCp(finalPriceGp);
        hallLot.highestBidGp = cpToGp(hallLot.highestBidCp);
        hallLot.settledTransactionId = txRes.transactionId;
        hallLot.settledCommandId = commandId;
      }
      if (!txRes.idempotentReplay) {
        this._auctionSettlementHistory.push(
          Object.freeze({
            settlementId: `auc_settle_${lotId}_${txRes.committedRevision}`,
            commandId,
            transactionId: txRes.transactionId,
            lotId,
            winnerId,
            item: deepClone(resolvedItem),
            finalPriceGp: finalPriceGp ?? cpToGp(finalPriceCp),
            finalPriceCp: finalPriceCp ?? gpToCp(finalPriceGp),
            balanceAfterGp: txRes.balanceAfterGp,
            balanceAfterCp: txRes.balanceAfterCp,
            committedRevision: txRes.committedRevision,
          })
        );
      }
    }

    return txRes;
  }

  getAuctionLot(lotId) {
    const cleanId = String(lotId || '').trim();
    const hall = this._auctionHallLots.get(cleanId);
    const coord = this._coordinator.getAuctionLot(cleanId);
    if (!hall && !coord) return null;
    return Object.freeze(
      deepClone({
        ...(coord || {}),
        ...(hall || {}),
        status: coord?.status || hall?.status || 'open',
      })
    );
  }

  listAuctionLots() {
    return Object.freeze(
      Array.from(this._auctionHallLots.keys()).map((id) => this.getAuctionLot(id))
    );
  }

  getAuctionSettlementHistory() {
    return Object.freeze([...this._auctionSettlementHistory]);
  }

  // ==========================================================================
  // 4. WorldClock Lifecycle Subscription & Save/Load Serialization
  // ==========================================================================

  bindWorldClock(worldClock) {
    this.unbindWorldClock();
    if (!worldClock || typeof worldClock.subscribe !== 'function') {
      return () => {};
    }
    this._clockUnsubscribe = worldClock.subscribe({
      id: `commerce_premises_${this._sessionId}`,
      onHourChange: (payload = {}) => {
        if (this._disposed) return;
        const hour = Number(payload.date?.hour ?? payload.hour ?? 12);
        const totalGameSeconds = Number(payload.interval?.toSec ?? payload.totalGameSeconds ?? 0);
        this._premisesManager.update3D(0.1, hour);
        if ((payload.crossedHours ?? 1) <= 2 && (hour === 12 || hour === 19)) {
          for (const [premisesId, contract] of this._premisesManager.leaseContracts.entries()) {
            if (contract?.active) {
              this.simulateCustomerSalesCycle({
                premisesId,
                hourOfDay: hour,
                customerPurchasesCount: 1,
                gameSeconds: totalGameSeconds,
              });
            }
          }
        }
      },
      onDayRollover: (payload = {}) => {
        if (this._disposed) return;
        const crossed = Math.max(1, Math.trunc(Number(payload.crossedDays ?? 1)));
        const baseDay = Number(payload.previousDay ?? (Number(payload.nextDay ?? payload.newDayNumber ?? 1) - crossed));
        const totalGameSeconds = Number(payload.interval?.toSec ?? payload.totalGameSeconds ?? 0);
        for (let d = 1; d <= crossed; d++) {
          this.settleBusinessDay({
            dayNumber: Math.max(1, baseDay + d),
            gameSeconds: totalGameSeconds,
          });
        }
      },
    });
    return this._clockUnsubscribe;
  }

  unbindWorldClock() {
    if (typeof this._clockUnsubscribe === 'function') {
      this._clockUnsubscribe();
      this._clockUnsubscribe = null;
    }
  }

  serialize() {
    const shelfContainers = {};
    for (const [premisesId, contract] of this._premisesManager.leaseContracts.entries()) {
      if (!contract?.active) continue;
      const shelfActorId = getPremisesShelfActorId(premisesId);
      if (this._inventory.hasActor(shelfActorId)) {
        shelfContainers[premisesId] = this._inventory.getInventory(shelfActorId);
      }
    }

    const closingStatements = {};
    for (const [pid, list] of this._closingStatementsByPremises.entries()) {
      closingStatements[pid] = deepClone(list);
    }

    return {
      contractVersion: CONTRACT_VERSION,
      schemaVersion: 19,
      sessionId: this._sessionId,
      seq: this._seq,
      premisesState: this._premisesManager.serializeLeasedPremisesState(),
      shelfContainers,
      closingStatements,
      auctionHallLots: Array.from(this._auctionHallLots.values()).map((l) => deepClone(l)),
      auctionSettlementHistory: deepClone(this._auctionSettlementHistory),
    };
  }

  restore(snapshot = {}) {
    if (!isPlainObject(snapshot)) {
      throw new TypeError('PremisesLeaseAndShopService.restore requires a snapshot object');
    }
    if (
      snapshot.contractVersion !== undefined &&
      snapshot.contractVersion !== CONTRACT_VERSION
    ) {
      throw new RangeError(
        `Unsupported commerce snapshot contractVersion ${snapshot.contractVersion} (expected ${CONTRACT_VERSION})`
      );
    }

    if (Number.isInteger(snapshot.seq) && snapshot.seq > 0) {
      this._seq = snapshot.seq;
    }

    // 1) Restore leased premises contracts, 3D placements, BuildingPhysics colliders, Portal locks & InteractionSockets
    if (isPlainObject(snapshot.premisesState)) {
      this._premisesManager.restoreLeasedPremisesState(snapshot.premisesState);
    }

    // 2) Restore shelf inventory containers 1-to-1 with active shelf merchandise
    if (isPlainObject(snapshot.shelfContainers)) {
      for (const [premisesId, entries] of Object.entries(snapshot.shelfContainers)) {
        const shelfActorId = this._ensureShelfInventoryContainer(premisesId);
        const existing = this._inventory.getInventory(shelfActorId);
        if (existing.length > 0) {
          this._inventory.removeItems(
            shelfActorId,
            existing.map((e) => ({ id: e.id || e.itemId, itemId: e.id || e.itemId, quantity: e.quantity }))
          );
        }
        if (Array.isArray(entries) && entries.length > 0) {
          this._inventory.addItems(shelfActorId, entries);
        }
      }
    } else {
      for (const [premisesId, builder] of this._premisesManager.interiorBuilders.entries()) {
        const shelfActorId = this._ensureShelfInventoryContainer(premisesId);
        const existing = this._inventory.getInventory(shelfActorId);
        if (existing.length > 0) {
          this._inventory.removeItems(
            shelfActorId,
            existing.map((e) => ({ id: e.id || e.itemId, itemId: e.id || e.itemId, quantity: e.quantity }))
          );
        }
        const aggregated = [];
        for (const rec of builder.placements.values()) {
          for (const m of rec.stockedMerchandise) {
            if (m.quantity > 0) {
              aggregated.push({ itemId: m.itemId, nameZh: m.nameZh, quantity: m.quantity });
            }
          }
        }
        if (aggregated.length > 0) {
          this._inventory.addItems(shelfActorId, aggregated);
        }
      }
    }

    // 3) Restore daily closing statements
    this._closingStatementsByPremises.clear();
    if (isPlainObject(snapshot.closingStatements)) {
      for (const [pid, list] of Object.entries(snapshot.closingStatements)) {
        if (Array.isArray(list)) {
          this._closingStatementsByPremises.set(pid, list.map((s) => Object.freeze(deepClone(s))));
        }
      }
    }

    // 4) Restore Royal Auction lots & settlement history
    this._auctionHallLots.clear();
    if (Array.isArray(snapshot.auctionHallLots)) {
      for (const rawLot of snapshot.auctionHallLots) {
        if (!isPlainObject(rawLot) || !isNonEmptyString(rawLot.lotId)) continue;
        this._auctionHallLots.set(rawLot.lotId, deepClone(rawLot));
        this._coordinator.registerAuctionLot({
          lotId: rawLot.lotId,
          item: rawLot.item,
          sellerId: rawLot.sellerId,
          reservePriceGp: rawLot.reservePriceGp ?? 0,
          eligibleBidders: rawLot.eligibleBidders ?? null,
          escrowed: rawLot.escrowed !== false,
          status: rawLot.status === 'settled' ? 'settled' : rawLot.status === 'cancelled' ? 'cancelled' : 'open',
        });
      }
    }

    this._auctionSettlementHistory = Array.isArray(snapshot.auctionSettlementHistory)
      ? snapshot.auctionSettlementHistory.map((h) => Object.freeze(deepClone(h)))
      : [];

    return {
      ok: true,
      restoredLeasesCount: this._premisesManager.leaseContracts.size,
      restoredAuctionLotsCount: this._auctionHallLots.size,
    };
  }

  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    this.unbindWorldClock();
    if (this._ownsPremisesManager && this._premisesManager) {
      this._premisesManager.dispose();
    }
    if (this._ownsCoordinator && this._coordinator && typeof this._coordinator.dispose === 'function') {
      this._coordinator.dispose();
    }
    this._receipts.clear();
  }
}

export function createPremisesLeaseAndShopService(options = {}) {
  return new PremisesLeaseAndShopService(options);
}
