/**
 * @file src/features/FeatureFlags.js
 * Tiered feature flag registry (Tier 0 Core, Tier 1 Life/Craft/Wardrobe,
 * Tier 2 Gated/Experimental Expansions).
 *
 * Architectural invariants:
 * - Tier 0 features represent the core playable loop and are enabled by default.
 * - Tier 1 features are on-demand life/craft/wardrobe systems loaded via dynamic import().
 * - Tier 2 features (maritime, eightIslands, shopkeeping, auction, floatingIslands,
 *   deepDungeon, multiplayer, etc.) default to disabled until gate conditions pass.
 * - Disabling a feature NEVER deletes or discards its persisted save slice.
 */

export const FEATURE_TIERS = Object.freeze({
  CORE: 0,
  LIFE_CRAFT: 1,
  EXPERIMENTAL: 2,
});

function freezeFlagDef(def) {
  return Object.freeze({
    id: def.id,
    tier: def.tier,
    enabledByDefault: Boolean(def.enabledByDefault),
    saveSliceKey: def.saveSliceKey ?? def.id,
    description: def.description ?? '',
    gateCondition: def.gateCondition ?? null,
  });
}

export const DEFAULT_FEATURE_FLAGS = Object.freeze({
  // Tier 0: Core playable loop (must never depend on Tier 1 or Tier 2)
  coreLifecycle: freezeFlagDef({
    id: 'coreLifecycle',
    tier: 0,
    enabledByDefault: true,
    saveSliceKey: 'lifecycle',
    description: 'Title screen, settings, and deterministic session lifecycle',
  }),
  coreCharacter: freezeFlagDef({
    id: 'coreCharacter',
    tier: 0,
    enabledByDefault: true,
    saveSliceKey: 'character',
    description: 'Single canonical character record, race/class/origin, and morph',
  }),
  coreMovement: freezeFlagDef({
    id: 'coreMovement',
    tier: 0,
    enabledByDefault: true,
    saveSliceKey: 'movement',
    description: 'Character motor, click-to-move, camera, and grounding physics',
  }),
  coreWorld: freezeFlagDef({
    id: 'coreWorld',
    tier: 0,
    enabledByDefault: true,
    saveSliceKey: 'world',
    description: 'Base world generation, buildings, and essential NPCs',
  }),
  coreTime: freezeFlagDef({
    id: 'coreTime',
    tier: 0,
    enabledByDefault: true,
    saveSliceKey: 'clock',
    description: 'Single-source WorldClock, day/night cycle, and base weather',
  }),
  coreDialogue: freezeFlagDef({
    id: 'coreDialogue',
    tier: 0,
    enabledByDefault: true,
    saveSliceKey: 'dialogue',
    description: 'Interactive NPC dialogue director',
  }),
  coreQuests: freezeFlagDef({
    id: 'coreQuests',
    tier: 0,
    enabledByDefault: true,
    saveSliceKey: 'quests',
    description: 'Quest tracking and completion loop',
  }),
  coreCombat: freezeFlagDef({
    id: 'coreCombat',
    tier: 0,
    enabledByDefault: true,
    saveSliceKey: 'combat',
    description: 'Base D&D 5e turn-based combat and loot resolution',
  }),
  coreInventory: freezeFlagDef({
    id: 'coreInventory',
    tier: 0,
    enabledByDefault: true,
    saveSliceKey: 'inventory',
    description: 'Inventory ownership, equipment, and basic trade',
  }),
  coreEconomy: freezeFlagDef({
    id: 'coreEconomy',
    tier: 0,
    enabledByDefault: true,
    saveSliceKey: 'economy',
    description: 'Authoritative EconomyLedger currency transactions',
  }),
  coreRig: freezeFlagDef({
    id: 'coreRig',
    tier: 0,
    enabledByDefault: true,
    saveSliceKey: 'rig',
    description: 'Canonical humanoid rig skeleton and attachment sockets',
  }),
  coreAudio: freezeFlagDef({
    id: 'coreAudio',
    tier: 0,
    enabledByDefault: true,
    saveSliceKey: 'audio',
    description: 'Core music and SFX playback',
  }),
  coreSave: freezeFlagDef({
    id: 'coreSave',
    tier: 0,
    enabledByDefault: true,
    saveSliceKey: 'save',
    description: 'Save slot manager, migration, and atomic restore',
  }),

  // Tier 1: Life, crafting, and wardrobe extensions (lazy-loaded on demand)
  farming: freezeFlagDef({
    id: 'farming',
    tier: 1,
    enabledByDefault: true,
    saveSliceKey: 'productionAndEcologyState',
    description: 'Crop farming plots and seasonal harvest loop',
  }),
  husbandry: freezeFlagDef({
    id: 'husbandry',
    tier: 1,
    enabledByDefault: true,
    saveSliceKey: 'productionAndEcologyState',
    description: 'Livestock pastures and animal husbandry',
  }),
  fishing: freezeFlagDef({
    id: 'fishing',
    tier: 1,
    enabledByDefault: true,
    saveSliceKey: 'productionAndEcologyState',
    description: 'Waterfront fishing spots and catch mechanics',
  }),
  cooking: freezeFlagDef({
    id: 'cooking',
    tier: 1,
    enabledByDefault: true,
    saveSliceKey: 'productionAndEcologyState',
    description: 'Hearth cooking and monster culinary recipes',
  }),
  dining: freezeFlagDef({
    id: 'dining',
    tier: 1,
    enabledByDefault: true,
    saveSliceKey: 'productionAndEcologyState',
    description: 'Tableware plating and tavern dining interactions',
  }),
  mining: freezeFlagDef({
    id: 'mining',
    tier: 1,
    enabledByDefault: true,
    saveSliceKey: 'productionAndEcologyState',
    description: 'Ore vein discovery and mining extraction',
  }),
  metallurgy: freezeFlagDef({
    id: 'metallurgy',
    tier: 1,
    enabledByDefault: true,
    saveSliceKey: 'productionAndEcologyState',
    description: 'Smelting and weapon/armor forging',
  }),
  alchemy: freezeFlagDef({
    id: 'alchemy',
    tier: 1,
    enabledByDefault: true,
    saveSliceKey: 'productionAndEcologyState',
    description: 'Potion brewing and reagent alchemy',
  }),
  guilds: freezeFlagDef({
    id: 'guilds',
    tier: 1,
    enabledByDefault: true,
    saveSliceKey: 'quests',
    description: 'Adventurers Guild contracts and rank progression',
  }),
  wardrobe: freezeFlagDef({
    id: 'wardrobe',
    tier: 1,
    enabledByDefault: true,
    saveSliceKey: 'wardrobe',
    description: 'Layered garment wardrobe and dual-channel dyeing',
  }),
  mounts: freezeFlagDef({
    id: 'mounts',
    tier: 1,
    enabledByDefault: true,
    saveSliceKey: 'companions',
    description: 'Ground and aerial mounts',
  }),
  regionalTrade: freezeFlagDef({
    id: 'regionalTrade',
    tier: 1,
    enabledByDefault: true,
    saveSliceKey: 'economy',
    description: 'Inter-settlement caravan trade routes and prices',
  }),
  'life-gameplay-loop': freezeFlagDef({
    id: 'life-gameplay-loop',
    tier: 1,
    enabledByDefault: true,
    saveSliceKey: 'lifeGameplay',
    description: 'Unified Tier-1 farming, livestock, fishing, cooking, dining, and guild loop',
  }),
  'crafting-mining-alchemy': freezeFlagDef({
    id: 'crafting-mining-alchemy',
    tier: 1,
    enabledByDefault: true,
    saveSliceKey: 'craftingMiningAlchemy',
    description: 'Unified Tier-1 mining, metallurgy smelting, anvil forging, and alchemy loop',
  }),

  // Tier 2: High-coupling / gated extensions (disabled by default until verified)
  'exploration-domains': freezeFlagDef({
    id: 'exploration-domains',
    tier: 2,
    enabledByDefault: false,
    saveSliceKey: 'explorationDomains',
    description: 'Unified pelagic eight-islands, floating archipelago, and subterranean domain coordinator',
    gateCondition: 'Eight-island explicit IDs, subterranean fog isolation, and in-place save restore verified',
  }),
  maritime: freezeFlagDef({
    id: 'maritime',
    tier: 2,
    enabledByDefault: false,
    saveSliceKey: 'maritime',
    description: 'Seafaring ships, helmsman control, and ocean voyages',
    gateCondition: 'Hull collision, helm sockets, chart sync, and maritime save loop verified',
  }),
  eightIslands: freezeFlagDef({
    id: 'eightIslands',
    tier: 2,
    enabledByDefault: false,
    saveSliceKey: 'maritime',
    description: 'Eight-island archipelago routes and encounters',
    gateCondition: 'Complete mapping between all eight island IDs and navigable sea routes',
  }),
  shopkeeping: freezeFlagDef({
    id: 'shopkeeping',
    tier: 2,
    enabledByDefault: false,
    saveSliceKey: 'leasedPremises',
    description: 'Leased commercial premises, hired staff, and interior furnishings',
    gateCondition: 'Rent, staff payroll, display stock, furniture, and reload parity verified',
  }),
  auction: freezeFlagDef({
    id: 'auction',
    tier: 2,
    enabledByDefault: false,
    saveSliceKey: 'economy',
    description: 'Atomic auction house bidding and settlement',
    gateCondition: 'Atomic debit, item transfer, and rollback on partial failure verified',
  }),
  companions: freezeFlagDef({
    id: 'companions',
    tier: 2,
    enabledByDefault: false,
    saveSliceKey: 'companions',
    description: 'Tameable companion pets and bonding AI',
    gateCondition: 'Single update owner, bonding state, and local avoidance verified',
  }),
  instruments: freezeFlagDef({
    id: 'instruments',
    tier: 2,
    enabledByDefault: false,
    saveSliceKey: 'wardrobe',
    description: 'Bardic musical instruments and hand-socket performance',
    gateCondition: 'Hand socket alignment, pose transitions, and audio sync verified',
  }),
  floatingIslands: freezeFlagDef({
    id: 'floatingIslands',
    tier: 2,
    enabledByDefault: false,
    saveSliceKey: 'world',
    description: 'Sky archipelago spatial domain and aerial navigation',
    gateCondition: 'Dedicated sky spatial domain and flight collision boundaries verified',
  }),
  deepDungeon: freezeFlagDef({
    id: 'deepDungeon',
    tier: 2,
    enabledByDefault: false,
    saveSliceKey: 'world',
    description: 'Multi-floor procedural labyrinth and subterranean strata',
    gateCondition: 'Floor index navigation, minimap sync, loot tables, and save restore verified',
  }),
  multiplayer: freezeFlagDef({
    id: 'multiplayer',
    tier: 2,
    enabledByDefault: false,
    saveSliceKey: 'multiplayerSessionPrefs',
    description: 'Experimental peer-to-peer cooperative multiplayer',
    gateCondition: 'Multi-client authoritative sync and clean disconnect teardown verified',
  }),
});

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

export class FeatureFlags {
  /**
   * @param {Record<string, boolean>} [initialOverrides={}]
   * @param {Record<string, object>} [definitions=DEFAULT_FEATURE_FLAGS]
   */
  constructor(initialOverrides = {}, definitions = DEFAULT_FEATURE_FLAGS) {
    /** @type {Map<string, Readonly<object>>} */
    this._definitions = new Map();
    /** @type {Map<string, boolean>} */
    this._states = new Map();
    /** @type {Set<(change: { featureId: string, enabled: boolean, previous: boolean, tier: number }) => void>} */
    this._listeners = new Set();

    if (definitions && typeof definitions === 'object') {
      for (const def of Object.values(definitions)) {
        if (def && isNonEmptyString(def.id)) {
          this.registerFlag(def);
        }
      }
    }

    if (initialOverrides && typeof initialOverrides === 'object') {
      this.applyOverrides(initialOverrides);
    }
  }

  /**
   * Register a feature flag definition.
   */
  registerFlag(definition) {
    if (!definition || typeof definition !== 'object' || !isNonEmptyString(definition.id)) {
      throw new TypeError('FeatureFlags.registerFlag requires a definition with non-empty id');
    }
    const tier = definition.tier;
    if (tier !== 0 && tier !== 1 && tier !== 2) {
      throw new TypeError(`Feature flag "${definition.id}" tier must be 0, 1, or 2`);
    }
    const frozen = freezeFlagDef(definition);
    this._definitions.set(frozen.id, frozen);
    if (!this._states.has(frozen.id)) {
      this._states.set(frozen.id, frozen.enabledByDefault);
    }
    return frozen;
  }

  has(featureId) {
    return this._definitions.has(featureId);
  }

  getFlagDefinition(featureId) {
    return this._definitions.get(featureId) ?? null;
  }

  getTier(featureId) {
    return this._definitions.get(featureId)?.tier ?? null;
  }

  isEnabled(featureId) {
    return this._states.get(featureId) === true;
  }

  /**
   * Always returns true: disabling any feature MUST preserve its persisted save slice.
   */
  shouldPreserveSaveSlice(_featureId) {
    return true;
  }

  /**
   * Enable or disable a feature flag. Tier 0 core flags reject disabling unless { force: true }.
   *
   * @param {string} featureId
   * @param {boolean} enabled
   * @param {{ force?: boolean }} [options]
   * @returns {boolean} Whether the flag state changed.
   */
  setEnabled(featureId, enabled, options = {}) {
    if (!isNonEmptyString(featureId)) {
      throw new TypeError('FeatureFlags.setEnabled requires a non-empty featureId');
    }
    const def = this._definitions.get(featureId);
    if (!def) {
      throw new Error(`Unknown feature flag "${featureId}"`);
    }
    const next = Boolean(enabled);
    if (def.tier === 0 && !next && options.force !== true) {
      throw new Error(`Cannot disable Tier 0 core feature "${featureId}" without force: true`);
    }
    const previous = this._states.get(featureId) === true;
    if (previous === next) return false;

    this._states.set(featureId, next);
    const change = Object.freeze({
      featureId,
      enabled: next,
      previous,
      tier: def.tier,
    });
    for (const listener of Array.from(this._listeners)) {
      try {
        listener(change);
      } catch (_err) {
        // Listener errors must never prevent flag updates.
      }
    }
    return true;
  }

  enable(featureId) {
    return this.setEnabled(featureId, true);
  }

  disable(featureId, options = {}) {
    return this.setEnabled(featureId, false, options);
  }

  applyOverrides(overrides = {}, options = {}) {
    if (!overrides || typeof overrides !== 'object') return;
    for (const [id, value] of Object.entries(overrides)) {
      if (this._definitions.has(id) && typeof value === 'boolean') {
        this.setEnabled(id, value, options);
      }
    }
  }

  listByTier(tier) {
    const ids = [];
    for (const def of this._definitions.values()) {
      if (def.tier === tier) ids.push(def.id);
    }
    return ids;
  }

  getEnabledFeatures(tier = undefined) {
    const ids = [];
    for (const def of this._definitions.values()) {
      if (tier !== undefined && def.tier !== tier) continue;
      if (this._states.get(def.id) === true) ids.push(def.id);
    }
    return ids;
  }

  getDisabledFeatures(tier = undefined) {
    const ids = [];
    for (const def of this._definitions.values()) {
      if (tier !== undefined && def.tier !== tier) continue;
      if (this._states.get(def.id) !== true) ids.push(def.id);
    }
    return ids;
  }

  /**
   * Subscribe to flag state changes. Returns an idempotent unsubscribe handle.
   */
  onChange(listener) {
    if (typeof listener !== 'function') {
      throw new TypeError('FeatureFlags.onChange requires a listener function');
    }
    this._listeners.add(listener);
    let active = true;
    return () => {
      if (!active) return;
      active = false;
      this._listeners.delete(listener);
    };
  }

  /**
   * Plain JSON-serializable snapshot of all feature flag states.
   */
  snapshot() {
    const out = {};
    for (const [id, enabled] of this._states.entries()) {
      out[id] = enabled;
    }
    return out;
  }

  reset() {
    for (const def of this._definitions.values()) {
      this._states.set(def.id, def.enabledByDefault);
    }
  }

  dispose() {
    this._listeners.clear();
  }
}

export function createFeatureFlags(initialOverrides = {}, definitions = DEFAULT_FEATURE_FLAGS) {
  return new FeatureFlags(initialOverrides, definitions);
}
