/**
 * @file src/extensions/commerce/CommerceAndPremisesFeature.js
 * WP-05-05 Tier-2 GameFeature wrapper implementing `src/contracts/Features.d.ts` (`GameFeature`)
 * for Leasable Premises, Interior Furnishing Physics/Sockets, Shopkeeping Operations,
 * and Royal Auction Settlement.
 *
 * Lifecycle State Machine:
 *   'UNLOADED' -> 'LOADING' -> 'READY' -> 'ACTIVE' <-> 'SUSPENDED' -> 'DISPOSED'
 *   (or 'FAILED' on initialization failure; 'DISABLED' when explicitly disabled)
 *
 * Strict Hygiene: 0 Emoji, 0 spaced middle-dots, keepNames-safe class definition.
 */

import { bindFeaturePorts } from '../../features/FeaturePorts.js';
import { CONTRACT_VERSION } from '../../contracts/validators.js';
import { PremisesLeaseAndShopService } from './PremisesLeaseAndShopService.js';

export const COMMERCE_FEATURE_ID = 'shopkeeping';
export const COMMERCE_FEATURE_TIER = 2;
export const COMMERCE_FEATURE_DEPENDENCIES = Object.freeze([
  'coreEconomy',
  'coreInventory',
]);

export class CommerceAndPremisesFeature {
  /**
   * @param {object} [options]
   * @param {string} [options.id='shopkeeping']
   * @param {0 | 1 | 2} [options.tier=2]
   * @param {readonly string[]} [options.dependencies]
   * @param {boolean} [options.disabled=false]
   * @param {object} [options.premisesManager]
   * @param {object} [options.transactionCoordinator]
   * @param {object} [options.interactionSockets]
   */
  constructor(options = {}) {
    this.id = typeof options.id === 'string' && options.id.trim().length > 0
      ? options.id.trim()
      : COMMERCE_FEATURE_ID;
    this.tier = options.tier === 0 || options.tier === 1 || options.tier === 2
      ? options.tier
      : COMMERCE_FEATURE_TIER;
    this.dependencies = Array.isArray(options.dependencies)
      ? Object.freeze([...options.dependencies])
      : COMMERCE_FEATURE_DEPENDENCIES;

    /** @type {import('../../contracts/Features.d.ts').FeatureState} */
    this._state = options.disabled === true ? 'DISABLED' : 'UNLOADED';
    this._options = options;
    this._ctx = null;
    this._service = null;
    this._initPromise = null;
    this._pendingRestoreSnapshot = null;
    this._releasePorts = null;
  }

  /**
   * @returns {import('../../contracts/Features.d.ts').FeatureState}
   */
  get state() {
    return this._state;
  }

  /**
   * @returns {PremisesLeaseAndShopService | null}
   */
  get service() {
    return this._service;
  }

  /**
   * Initializes the feature with `FeatureContext`, coalescing concurrent calls onto one Promise.
   * @param {import('../../contracts/Features.d.ts').FeatureContext} ctx
   * @returns {Promise<void>}
   */
  async initialize(ctx) {
    if (this._state === 'DISABLED') {
      return;
    }
    if (this._state === 'DISPOSED') {
      throw new Error(`Cannot initialize disposed GameFeature "${this.id}"`);
    }
    if (this._state === 'READY' || this._state === 'ACTIVE' || this._state === 'SUSPENDED') {
      return;
    }
    if (this._initPromise) {
      return this._initPromise;
    }

    this._state = 'LOADING';
    this._initPromise = (async () => {
      try {
        if (!ctx || typeof ctx !== 'object') {
          throw new TypeError(`GameFeature "${this.id}" initialize() requires a FeatureContext object`);
        }
        const economyLedger = ctx.economy?.economyLedger || ctx.economy;
        const inventoryService = ctx.inventory?.inventoryService || ctx.inventory;
        if (!economyLedger || typeof economyLedger.transact !== 'function') {
          throw new TypeError(`GameFeature "${this.id}" requires ctx.economy (EconomyLedger)`);
        }
        if (!inventoryService || typeof inventoryService.transfer !== 'function') {
          throw new TypeError(`GameFeature "${this.id}" requires ctx.inventory (InventoryService)`);
        }

        const buildingPhysics =
          this._options.buildingPhysics ||
          ctx.spatial?.buildingPhysics ||
          (typeof ctx.spatial?.registerFurnitureCollider === 'function' ? ctx.spatial : null);
        const interactionSockets =
          this._options.interactionSockets ||
          ctx.spatial?.interactionSockets ||
          null;

        this._ctx = ctx;
        this._service = new PremisesLeaseAndShopService({
          sessionId: ctx.sessionId || 'default',
          economyLedger,
          inventoryService,
          transactionCoordinator:
            this._options.transactionCoordinator || ctx.economy?.transactionCoordinator || null,
          premisesManager: this._options.premisesManager || null,
          buildingPhysics,
          interactionSockets,
          eventBus: ctx.events || null,
          defaultOwnerActorId: this._options.defaultOwnerActorId || 'player',
        });

        if (this._pendingRestoreSnapshot) {
          this._service.restore(this._pendingRestoreSnapshot);
          this._pendingRestoreSnapshot = null;
        }

        this._state = 'READY';
      } catch (err) {
        this._state = 'FAILED';
        throw err;
      } finally {
        this._initPromise = null;
      }
    })();

    return this._initPromise;
  }

  /**
   * Activates live WorldClock and EventBus subscriptions.
   * @returns {Promise<void>}
   */
  async activate() {
    if (this._state === 'DISABLED') return;
    if (this._state === 'ACTIVE') return;
    if (this._state !== 'READY' && this._state !== 'SUSPENDED') {
      throw new Error(
        `Cannot activate GameFeature "${this.id}" from state "${this._state}" (expected READY or SUSPENDED)`
      );
    }

    try {
      if (typeof this._ctx?.events?.subscribe === 'function') {
        this._releasePorts = bindFeaturePorts({
          ...this._ctx, featureId:this.id, sessionId:this._ctx.sessionId || this._ctx.events.sessionId || 'default',
        }, {version:1,listeners:{
          'commerce.settle_day_requested': evt => {
            if (this._state !== 'ACTIVE' || !this._service) return;
            this._service.settleBusinessDay({
              dayNumber: evt?.payload?.dayNumber ?? 1,
              gameSeconds: evt?.gameSeconds,
            });
          },
        }});
      }
      if (typeof this._ctx?.clock?.subscribe === 'function') this._service.bindWorldClock(this._ctx.clock);
    } catch (error) {
      this._clearSubscriptions();
      throw error;
    }

    this._state = 'ACTIVE';
  }

  /**
   * Suspends active clock/event subscriptions without losing runtime state.
   */
  suspend() {
    if (this._state !== 'ACTIVE') return;
    this._clearSubscriptions();
    this._state = 'SUSPENDED';
  }

  _clearSubscriptions() {
    if (this._service) {
      this._service.unbindWorldClock();
    }
    this._releasePorts?.();
    this._releasePorts = null;
  }

  /**
   * Produces a JSON-serializable snapshot of all leases, placements, shelf stock,
   * daily closing statements, and Royal Auction state.
   * @returns {unknown}
   */
  serialize() {
    if (!this._service) {
      return (
        this._pendingRestoreSnapshot || {
          contractVersion: CONTRACT_VERSION,
          schemaVersion: 19,
          featureId: this.id,
          premisesState: { schemaVersion: 19, leasedPremisesCount: 0, leases: [] },
          shelfContainers: {},
          closingStatements: {},
          auctionHallLots: [],
          auctionSettlementHistory: [],
        }
      );
    }
    return {
      featureId: this.id,
      ...this._service.serialize(),
    };
  }

  /**
   * Restores feature state from a previously serialized snapshot.
   * @param {unknown} snapshot
   * @returns {Promise<void>}
   */
  async restore(snapshot) {
    if (!snapshot || typeof snapshot !== 'object' || Array.isArray(snapshot)) {
      throw new TypeError(`GameFeature "${this.id}" restore() expects a plain snapshot object`);
    }
    if (!this._service) {
      this._pendingRestoreSnapshot = snapshot;
      return;
    }
    this._service.restore(snapshot);
  }

  /**
   * Releases all clock/event subscriptions, 3D groups, and service resources.
   * @returns {Promise<void>}
   */
  async dispose() {
    if (this._state === 'DISPOSED') return;
    this._clearSubscriptions();
    if (this._service) {
      this._service.dispose();
      this._service = null;
    }
    this._ctx = null;
    this._pendingRestoreSnapshot = null;
    this._state = 'DISPOSED';
  }
}

export function createCommerceAndPremisesFeature(options = {}) {
  return new CommerceAndPremisesFeature(options);
}

export default CommerceAndPremisesFeature;
