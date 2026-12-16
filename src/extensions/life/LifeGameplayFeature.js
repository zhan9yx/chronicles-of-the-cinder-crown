/**
 * @file src/extensions/life/LifeGameplayFeature.js
 * Tier 1 GameFeature (`life-gameplay-loop`) implementing `src/contracts/Features.d.ts`
 * and unifying Farming, Livestock Husbandry, Fishing, Hearth Cooking, Tabletop 3D Dining,
 * and Adventurers Guild Commissions onto the single authoritative WorldClock, EconomyLedger,
 * InventoryService, ProductionService, and InteractionSocketRegistry.
 */

import { validateTextHygiene } from '../../contracts/validators.js';
import { ProductionService } from '../../domain/economy/ProductionService.js';
import { TransactionCoordinator } from '../../domain/economy/TransactionCoordinator.js';
import { createInteractionSocketRegistry } from '../../physics/InteractionSocket.js';
import { TabletopDiningPlatingDirector3D } from '../../systems/TablewareAndDiningPlating3D.js';
import { FarmingAndHusbandrySystem } from '../../systems/FarmingAndHusbandry3D.js';
import {
  FishingAndCookingManager,
  CULINARY_RECIPES,
} from '../../systems/FishingAndCookingSystem.js';
import { AdventurersGuildSystem } from '../../systems/AdventurersGuildSystem.js';
import { DiningSessionCoordinator } from './DiningSessionCoordinator.js';

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

export const LIFE_GAMEPLAY_FEATURE_ID = 'life-gameplay-loop';
export const LIFE_GAMEPLAY_FEATURE_DEPENDENCIES = Object.freeze([
  'coreTime',
  'coreWorld',
  'coreEconomy',
  'coreInventory',
  'coreQuests',
]);

export class LifeGameplayFeature {
  /**
   * @param {object} [options]
   */
  constructor(options = {}) {
    this.id = isNonEmptyString(options.id) ? options.id.trim() : LIFE_GAMEPLAY_FEATURE_ID;
    /** @type {0 | 1 | 2} */
    this.tier = 1;
    this.dependencies = Array.isArray(options.dependencies)
      ? Object.freeze([...options.dependencies])
      : LIFE_GAMEPLAY_FEATURE_DEPENDENCIES;

    /** @type {import('../../contracts/Features.js').FeatureState} */
    this._state = 'UNLOADED';
    this._options = options;
    this._ctx = null;

    this._actorId = isNonEmptyString(options.actorId) ? options.actorId.trim() : 'player';
    this._seed = isNonEmptyString(options.seed) ? options.seed.trim() : 'cinder-crown-v19-life-seed';

    this.clock = null;
    this.inventory = null;
    this.economy = null;
    this.production = null;
    this.transactions = null;
    this.socketRegistry = null;

    this.farming = null;
    this.fishingAndCooking = null;
    this.guild = null;
    this.platingDirector = null;
    this.dining = null;

    this._ownsProduction = false;
    this._ownsTransactions = false;
    this._ownsSocketRegistry = false;
    this._ownsPlatingDirector = false;
  }

  get state() {
    return this._state;
  }

  get cooking() {
    return this.fishingAndCooking ? this.fishingAndCooking.cooking : null;
  }

  get fishing() {
    return this.fishingAndCooking ? this.fishingAndCooking.fishing : null;
  }

  /**
   * Canonical `GameFeature.initialize(ctx)` from `src/contracts/Features.d.ts`.
   * @param {object} [ctx]
   */
  async initialize(ctx = {}) {
    if (this._state === 'DISPOSED') {
      throw new Error(`Cannot initialize disposed feature "${this.id}"`);
    }
    if (this._state === 'READY' || this._state === 'ACTIVE' || this._state === 'SUSPENDED') {
      return this;
    }

    this._state = 'LOADING';
    const merged = { ...this._options, ...(ctx || {}) };
    this._ctx = merged;

    const sessionId = isNonEmptyString(merged.sessionId) ? merged.sessionId.trim() : 'life_session';
    if (isNonEmptyString(merged.actorId)) {
      this._actorId = merged.actorId.trim();
    }

    this.clock = merged.clock || merged.worldClock || null;
    this.inventory = merged.inventory || merged.inventoryService || null;
    this.economy = merged.economy || merged.economyLedger || null;
    const eventBus = merged.events || merged.eventBus || null;

    if (this.inventory && typeof this.inventory.hasActor === 'function') {
      if (!this.inventory.hasActor(this._actorId)) {
        this.inventory.ensureActor(this._actorId, []);
      }
    }

    if (merged.production || merged.productionService) {
      this.production = merged.production || merged.productionService;
      this._ownsProduction = false;
    } else if (this.inventory) {
      this.production = new ProductionService({
        inventoryService: this.inventory,
        eventBus,
        sessionId,
      });
      this._ownsProduction = true;
    }

    if (merged.transactions || merged.transactionCoordinator) {
      this.transactions = merged.transactions || merged.transactionCoordinator;
      this._ownsTransactions = false;
    } else if (this.economy && this.inventory) {
      this.transactions = new TransactionCoordinator({
        economyLedger: this.economy,
        inventoryService: this.inventory,
        productionService: this.production,
        eventBus,
        sessionId,
      });
      this._ownsTransactions = true;
    }

    if (this.transactions && typeof this.transactions.registerMenuRecipe === 'function') {
      for (const rec of CULINARY_RECIPES) {
        const tierPrice = Math.max(8, (Number(rec.tier) || 1) * 12);
        this.transactions.registerMenuRecipe(rec.id, {
          priceGp: tierPrice,
          grantToInventory: false,
        });
      }
    }

    if (merged.socketRegistry) {
      this.socketRegistry = merged.socketRegistry;
      this._ownsSocketRegistry = false;
    } else {
      this.socketRegistry = createInteractionSocketRegistry({
        sessionId,
        spatialWorld: merged.spatial || merged.spatialWorld || null,
      });
      this._ownsSocketRegistry = true;
    }

    this.fishingAndCooking =
      merged.fishingAndCooking ||
      new FishingAndCookingManager({
        seed: `${this._seed}::culinary`,
        macroWorld: merged.macroWorld || null,
      });

    this.farming =
      merged.farming ||
      new FarmingAndHusbandrySystem({
        seed: `${this._seed}::farming`,
        actorId: this._actorId,
        fishingAndCookingManager: this.fishingAndCooking,
        skipStarterPreset: Boolean(merged.skipStarterPreset),
      });

    this.guild =
      merged.guild ||
      new AdventurersGuildSystem({
        worldSeed: `${this._seed}::guild`,
        actorId: this._actorId,
      });

    if (merged.platingDirector) {
      this.platingDirector = merged.platingDirector;
      this._ownsPlatingDirector = false;
    } else {
      this.platingDirector = new TabletopDiningPlatingDirector3D({
        parentGroup: merged.parentGroup || undefined,
      });
      this._ownsPlatingDirector = true;
    }

    // Bind authoritative EconomyLedger, InventoryService & ProductionService across all subsystems
    this.fishingAndCooking.bindDomainServices({
      economyLedger: this.economy,
      inventoryService: this.inventory,
      productionService: this.production,
      actorId: this._actorId,
      seedStarterPantryIntoInventory: Boolean(merged.seedStarterPantryIntoInventory),
    });

    this.farming.linkCookingAndTradeSystems({
      fishingAndCookingManager: this.fishingAndCooking,
    });
    this.farming.bindDomainServices({
      economyLedger: this.economy,
      inventoryService: this.inventory,
      productionService: this.production,
      transactionCoordinator: this.transactions,
      actorId: this._actorId,
    });

    this.guild.bindDomainServices({
      economyLedger: this.economy,
      inventoryService: this.inventory,
      actorId: this._actorId,
    });

    this.dining = new DiningSessionCoordinator({
      sessionId,
      diningAuthority: merged.diningAuthority ?? merged.worldPorts?.dining,
      socketRegistry: this.socketRegistry,
      platingDirector: this.platingDirector,
      transactionCoordinator: this.transactions,
      economyLedger: this.economy,
      inventoryService: this.inventory,
      cookingSystem: this.fishingAndCooking.cooking,
      worldClock: this.clock,
      eventBus,
    });

    // Cross-wire life gameplay loop events into Adventurers Guild commission objectives
    this.fishingAndCooking.fishing.onCatch((catchRes) => {
      if (this.guild && catchRes?.fishId) {
        this.guild.notifyFishCaught(catchRes.fishId, catchRes.lengthCm || 30, {
          isCrownSize: Boolean(catchRes.isCrownSize),
          count: catchRes.fishCaughtCount || 1,
        });
      }
    });

    this.fishingAndCooking.cooking.onDishCooked((cookRes) => {
      if (this.guild && cookRes?.ok && cookRes.dish?.recipeId) {
        this.guild.notifyDishCooked(
          cookRes.dish.recipeId,
          cookRes.isGreatSuccess ? 'great_success' : 'normal'
        );
      }
    });

    this.farming.onProduceCredited((prodEvt) => {
      if (this.guild && prodEvt?.itemId && prodEvt.quantity > 0) {
        this.guild.notifyItemCollected(prodEvt.itemId, prodEvt.quantity);
      }
    });

    if (merged.resources && typeof merged.resources.track === 'function') {
      merged.resources.track({
        dispose: () => {
          this.dispose();
        },
      });
    }

    this._state = 'READY';
    return this;
  }

  /**
   * Compatibility alias for `initialize(ctx)`.
   */
  async register(ctx = {}) {
    return this.initialize(ctx);
  }

  /**
   * Activates WorldClock `TimeInterval` subscriptions across Farming, Husbandry,
   * Fishing, Meal Buffs, and Adventurers Guild Commissions.
   */
  async activate() {
    if (this._state === 'DISPOSED') {
      throw new Error(`Cannot activate disposed feature "${this.id}"`);
    }
    if (this._state === 'UNLOADED') {
      await this.initialize(this._options);
    }
    if (this.clock) {
      this.farming.bindWorldClock(this.clock);
      this.fishingAndCooking.bindWorldClock(this.clock);
      this.guild.bindWorldClock(this.clock);
    }
    this._state = 'ACTIVE';
    return this;
  }

  /**
   * Suspends runtime subscriptions without losing authoritative state or save slices.
   */
  suspend() {
    if (this._state !== 'ACTIVE' && this._state !== 'READY') {
      return;
    }
    if (this.farming) this.farming.unbindWorldClock();
    if (this.fishingAndCooking) this.fishingAndCooking.unbindWorldClock();
    if (this.guild) this.guild.unbindWorldClock();
    this._state = 'SUSPENDED';
  }

  /**
   * Compatibility alias for `suspend()`.
   */
  deactivate() {
    this.suspend();
  }

  /**
   * Produces a lossless, text-hygiene-validated JSON snapshot of the entire life gameplay loop.
   */
  serialize() {
    const rawSnapshot = {
      schemaVersion: 1,
      featureId: this.id,
      actorId: this._actorId,
      farming: this.farming ? this.farming.serialize() : null,
      fishingAndCooking: this.fishingAndCooking ? this.fishingAndCooking.serialize() : null,
      guild: this.guild ? this.guild.serializeState() : null,
      dining: this.dining ? this.dining.serialize() : null,
    };

    const sanitized = sanitizeSpacedMiddleDotsDeep(rawSnapshot);
    const hygiene = validateTextHygiene(sanitized, 'LifeGameplayFeature.serialize');
    if (!hygiene.ok) {
      throw new Error(
        `LifeGameplayFeature snapshot failed text hygiene at ${hygiene.errors[0].path}: ${hygiene.errors[0].message}`
      );
    }
    return sanitized;
  }

  /**
   * Restores the entire life gameplay loop losslessly from a serialized snapshot.
   */
  async restore(snapshot) {
    if (!snapshot || typeof snapshot !== 'object') return this;
    if (this._state === 'UNLOADED') {
      await this.initialize(this._options);
    }
    // Reject broken serving history before replacing the matching cooking slice.
    if (snapshot.dining?.servings) this.dining?.validateServings(snapshot.dining,
      snapshot.fishingAndCooking?.cooking?.cookedDishes ?? this.cooking?.cookedDishes);
    if (snapshot.farming && this.farming) {
      this.farming.deserialize(snapshot.farming);
    }
    if (snapshot.fishingAndCooking && this.fishingAndCooking) {
      this.fishingAndCooking.deserialize(snapshot.fishingAndCooking);
    }
    if (snapshot.guild && this.guild) {
      this.guild.deserializeState(snapshot.guild);
    }
    if (snapshot.dining && this.dining) {
      this.dining.restore(snapshot.dining);
    }
    return this;
  }

  /**
   * Compatibility alias for `restore(snapshot)`.
   */
  async hydrate(snapshot) {
    return this.restore(snapshot);
  }

  /**
   * Deterministically tears down all clock subscriptions, dining chair reservations,
   * and 3D tableware geometries with zero leaks.
   */
  async dispose() {
    if (this._state === 'DISPOSED') return;

    if (this.dining) {
      this.dining.dispose();
    }
    if (this.farming) {
      this.farming.dispose();
    }
    if (this.fishingAndCooking) {
      this.fishingAndCooking.dispose();
    }
    if (this.guild) {
      this.guild.dispose();
    }
    if (this._ownsPlatingDirector && this.platingDirector) {
      this.platingDirector.dispose();
    }
    if (this._ownsSocketRegistry && this.socketRegistry) {
      this.socketRegistry.dispose();
    }
    if (this._ownsTransactions && this.transactions && typeof this.transactions.dispose === 'function') {
      this.transactions.dispose();
    }
    if (this._ownsProduction && this.production && typeof this.production.dispose === 'function') {
      this.production.dispose();
    }

    this._state = 'DISPOSED';
  }
}

function sanitizeSpacedMiddleDotsDeep(value) {
  if (typeof value === 'string') {
    return value.includes(' \u00B7 ') ? value.replace(/\s+\u00B7\s+/g, '\u00B7') : value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeSpacedMiddleDotsDeep(item));
  }
  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = sanitizeSpacedMiddleDotsDeep(v);
    }
    return out;
  }
  return value;
}

export function createLifeGameplayFeature(options = {}) {
  return new LifeGameplayFeature(options);
}

export function createFeature(ctx = {}) {
  return new LifeGameplayFeature(ctx);
}

export default LifeGameplayFeature;
