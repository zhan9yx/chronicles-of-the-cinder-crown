/**
 * @file src/features/FeatureRegistry.js
 * Static feature metadata catalog with dynamic-only import() loaders, topological
 * dependency resolution, circular dependency detection, and Tier 0 isolation checks.
 *
 * CRITICAL REDLINE:
 * This module MUST NOT contain any static import of src/systems/**, src/world/**,
 * src/dungeons/**, src/platform/**, src/ui/**, or src/engine/** expansion modules.
 * Every expansion loader MUST be a lazy `() => import(...)` thunk.
 */

import { DEFAULT_FEATURE_FLAGS } from './FeatureFlags.js';

export const FEATURE_STATES = Object.freeze({
  DISABLED: 'DISABLED',
  UNLOADED: 'UNLOADED',
  LOADING: 'LOADING',
  READY: 'READY',
  ACTIVE: 'ACTIVE',
  SUSPENDED: 'SUSPENDED',
  FAILED: 'FAILED',
  DISPOSED: 'DISPOSED',
});

export class FeatureDependencyError extends Error {
  /**
   * @param {'UNKNOWN_FEATURE' | 'MISSING_DEPENDENCY' | 'CIRCULAR_DEPENDENCY' | 'TIER_VIOLATION'} code
   * @param {string} message
   * @param {object} [details]
   */
  constructor(code, message, details = {}) {
    super(message);
    this.name = 'FeatureDependencyError';
    this.code = code;
    this.featureId = details.featureId ?? null;
    this.missingId = details.missingId ?? null;
    this.cycle = details.cycle ?? null;
    this.offendingDependencyId = details.offendingDependencyId ?? null;
  }
}

function makeCoreFeatureLoader(id) {
  return async () => ({
    default: {
      id,
      async initialize() {},
      async activate() {},
      suspend() {},
      serialize() {
        return null;
      },
      async restore() {},
      async dispose() {},
    },
  });
}

function makeDefinition(id, dependencies, load, extra = {}) {
  const flagDef = DEFAULT_FEATURE_FLAGS[id];
  return Object.freeze({
    id,
    tier: flagDef.tier,
    dependencies: Object.freeze([...dependencies]),
    enabledByDefault: flagDef.enabledByDefault,
    saveSliceKey: flagDef.saveSliceKey,
    load,
    ...(typeof extra.createInstance === 'function' ? { createInstance: extra.createInstance } : {}),
  });
}

/**
 * Canonical Tier 0 / Tier 1 / Tier 2 feature definitions.
 * All Tier 1 and Tier 2 expansion references strictly use dynamic import() thunks.
 */
export const DEFAULT_FEATURE_DEFINITIONS = Object.freeze({
  // Tier 0: Core playable loop (zero dependencies on Tier 1 or Tier 2)
  coreLifecycle: makeDefinition('coreLifecycle', [], makeCoreFeatureLoader('coreLifecycle')),
  coreTime: makeDefinition('coreTime', ['coreLifecycle'], makeCoreFeatureLoader('coreTime')),
  coreSave: makeDefinition('coreSave', ['coreLifecycle'], makeCoreFeatureLoader('coreSave')),
  coreAudio: makeDefinition('coreAudio', ['coreLifecycle'], makeCoreFeatureLoader('coreAudio')),
  coreRig: makeDefinition('coreRig', ['coreLifecycle'], makeCoreFeatureLoader('coreRig')),
  coreCharacter: makeDefinition('coreCharacter', ['coreLifecycle', 'coreRig'], makeCoreFeatureLoader('coreCharacter')),
  coreWorld: makeDefinition('coreWorld', ['coreLifecycle', 'coreTime'], makeCoreFeatureLoader('coreWorld')),
  coreMovement: makeDefinition('coreMovement', ['coreWorld', 'coreCharacter'], makeCoreFeatureLoader('coreMovement')),
  coreEconomy: makeDefinition('coreEconomy', ['coreLifecycle', 'coreCharacter'], makeCoreFeatureLoader('coreEconomy')),
  coreInventory: makeDefinition('coreInventory', ['coreCharacter', 'coreEconomy'], makeCoreFeatureLoader('coreInventory')),
  coreDialogue: makeDefinition('coreDialogue', ['coreWorld', 'coreCharacter'], makeCoreFeatureLoader('coreDialogue')),
  coreQuests: makeDefinition('coreQuests', ['coreDialogue', 'coreInventory'], makeCoreFeatureLoader('coreQuests')),
  coreCombat: makeDefinition('coreCombat', ['coreMovement', 'coreInventory'], makeCoreFeatureLoader('coreCombat')),

  // Tier 1: On-demand life, crafting, and wardrobe extensions (dynamic import only)
  farming: makeDefinition(
    'farming',
    ['coreTime', 'coreInventory'],
    () => import('../systems/FarmingAndHusbandry3D.js')
  ),
  husbandry: makeDefinition(
    'husbandry',
    ['farming', 'coreLifecycle'],
    () => import('../systems/FarmingAndHusbandry3D.js')
  ),
  fishing: makeDefinition(
    'fishing',
    ['coreWorld', 'coreInventory'],
    () => import('../systems/FishingAndCookingSystem.js')
  ),
  cooking: makeDefinition(
    'cooking',
    ['coreInventory'],
    () => import('../systems/FishingAndCookingSystem.js')
  ),
  dining: makeDefinition(
    'dining',
    ['coreEconomy', 'cooking'],
    () => import('../systems/TablewareAndDiningPlating3D.js')
  ),
  mining: makeDefinition(
    'mining',
    ['coreWorld', 'coreInventory'],
    () => import('../systems/MiningMetallurgyAndAlchemy3D.js')
  ),
  metallurgy: makeDefinition(
    'metallurgy',
    ['mining'],
    () => import('../systems/MiningMetallurgyAndAlchemy3D.js')
  ),
  alchemy: makeDefinition(
    'alchemy',
    ['coreInventory'],
    () => import('../systems/MiningMetallurgyAndAlchemy3D.js')
  ),
  guilds: makeDefinition(
    'guilds',
    ['coreQuests', 'coreEconomy'],
    () => import('../systems/AdventurersGuildSystem.js')
  ),
  wardrobe: makeDefinition(
    'wardrobe',
    ['coreRig', 'coreInventory'],
    () => import('../systems/WardrobeFashionAndDyeSystem3D.js')
  ),
  mounts: makeDefinition(
    'mounts',
    ['coreMovement'],
    () => import('../systems/MountingAndAerialFlight3D.js')
  ),
  regionalTrade: makeDefinition(
    'regionalTrade',
    ['coreEconomy'],
    () => import('../systems/RegionalTradeAndCaravans.js')
  ),
  'life-gameplay-loop': makeDefinition(
    'life-gameplay-loop',
    ['coreTime', 'coreWorld', 'coreEconomy', 'coreInventory', 'coreQuests'],
    () => import('../extensions/life/index.js'),
    {
      createInstance: (mod, ctx) =>
        typeof mod?.createLifeGameplayFeature === 'function'
          ? mod.createLifeGameplayFeature(ctx)
          : new mod.LifeGameplayFeature(ctx),
    }
  ),
  'crafting-mining-alchemy': makeDefinition(
    'crafting-mining-alchemy',
    ['coreTime', 'coreWorld', 'coreInventory', 'coreEconomy'],
    () => import('../extensions/crafting/index.js'),
    {
      createInstance: (mod, ctx) =>
        typeof mod?.createFeature === 'function'
          ? mod.createFeature(ctx)
          : new mod.CraftingAndMiningFeature(ctx),
    }
  ),

  // Tier 2: Gated / high-coupling extensions (dynamic import only)
  'exploration-domains': makeDefinition(
    'exploration-domains',
    ['coreWorld', 'coreMovement', 'coreCombat'],
    () => import('../extensions/exploration/index.js'),
    {
      createInstance: (mod, ctx) =>
        typeof mod?.createExplorationDomainsFeature === 'function'
          ? mod.createExplorationDomainsFeature(ctx)
          : new mod.ExplorationDomainsFeature(ctx),
    }
  ),
  maritime: makeDefinition(
    'maritime',
    ['coreMovement', 'coreInventory'],
    () => import('../systems/MaritimeSeafaringAndShips3D.js')
  ),
  eightIslands: makeDefinition(
    'eightIslands',
    ['maritime'],
    () => import('../systems/MaritimeSeafaringAndShips3D.js')
  ),
  shopkeeping: makeDefinition(
    'shopkeeping',
    ['coreEconomy', 'coreInventory'],
    () => import('../extensions/commerce/index.js'),
    {
      createInstance: (mod, ctx) =>
        typeof mod?.createCommerceAndPremisesFeature === 'function'
          ? mod.createCommerceAndPremisesFeature(ctx)
          : new mod.CommerceAndPremisesFeature(ctx),
    }
  ),
  auction: makeDefinition(
    'auction',
    ['coreEconomy', 'coreInventory'],
    () => import('../systems/RegionalEconomyAndTradeGoods.js')
  ),
  companions: makeDefinition(
    'companions',
    ['coreMovement', 'coreDialogue', 'coreInventory', 'coreAudio'],
    () => import('../extensions/companions/index.js'),
    {
      createInstance: (mod, ctx) =>
        typeof mod?.createFeature === 'function'
          ? mod.createFeature(ctx)
          : new mod.CompanionsAndAffinityFeature(ctx),
    }
  ),
  instruments: makeDefinition(
    'instruments',
    ['coreAudio', 'coreRig'],
    () => import('../systems/BardicMusicAndInstruments3D.js')
  ),
  floatingIslands: makeDefinition(
    'floatingIslands',
    ['mounts', 'coreWorld'],
    () => import('../world/FloatingIslandsAndMounts3D.js')
  ),
  deepDungeon: makeDefinition(
    'deepDungeon',
    ['coreCombat', 'coreWorld'],
    () => import('../dungeons/ProceduralAincradLabyrinth3D.js')
  ),
  multiplayer: makeDefinition(
    'multiplayer',
    ['coreLifecycle', 'coreSave'],
    () => import('../network/index.js'),
    {
      createInstance: (mod, ctx) => {
        const runtime = mod.createMultiplayerRuntime({
          localPeerId: ctx?.localPeerId || `peer_${ctx?.sessionId || 'local'}`,
          localActorId: ctx?.actorId || 'player',
          sceneRoot: ctx?.sceneRoot || null,
          experimental: mod.MULTIPLAYER_EXPERIMENTAL_DEFAULT_ENABLED,
        });
        return {
          id: 'multiplayer',
          tier: 2,
          dependencies: ['coreLifecycle', 'coreSave'],
          runtime,
          async initialize() {},
          async activate() {},
          suspend() {},
          serialize() {
            return {
              state: runtime.state,
              role: runtime.role,
              experimentalDefaultEnabled: mod.MULTIPLAYER_EXPERIMENTAL_DEFAULT_ENABLED,
            };
          },
          async restore() {},
          async dispose() {
            await runtime.dispose?.();
          },
        };
      },
    }
  ),
});

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

export class FeatureRegistry {
  /**
   * @param {object} [options]
   * @param {boolean} [options.includeDefaults=true]
   * @param {Record<string, object> | object[] | null} [options.definitions=null]
   */
  constructor(options = {}) {
    /** @type {Map<string, Readonly<object>>} */
    this._definitions = new Map();

    if (options.includeDefaults !== false) {
      for (const def of Object.values(DEFAULT_FEATURE_DEFINITIONS)) {
        this.register(def);
      }
    }

    if (options.definitions) {
      const list = Array.isArray(options.definitions)
        ? options.definitions
        : Object.values(options.definitions);
      for (const def of list) {
        this.register(def, { override: true });
      }
    }
  }

  /**
   * Register a lazy-loadable feature definition.
   *
   * @param {object} definition
   * @param {{ override?: boolean }} [options]
   */
  register(definition, options = {}) {
    if (!definition || typeof definition !== 'object' || !isNonEmptyString(definition.id)) {
      throw new TypeError('FeatureRegistry.register requires a definition with non-empty id');
    }
    const id = definition.id;
    const tier = definition.tier ?? 1;
    if (tier !== 0 && tier !== 1 && tier !== 2) {
      throw new TypeError(`Feature "${id}" tier must be 0, 1, or 2`);
    }
    if (typeof definition.load !== 'function') {
      throw new TypeError(`Feature "${id}" must provide a dynamic import() loader function`);
    }
    const deps = definition.dependencies ?? [];
    if (!Array.isArray(deps) || !deps.every((d) => isNonEmptyString(d))) {
      throw new TypeError(`Feature "${id}" dependencies must be an array of non-empty feature IDs`);
    }
    if (this._definitions.has(id) && options.override !== true) {
      throw new Error(`Feature "${id}" is already registered`);
    }

    const frozen = Object.freeze({
      id,
      tier,
      dependencies: Object.freeze([...new Set(deps)]),
      enabledByDefault: definition.enabledByDefault ?? (tier !== 2),
      saveSliceKey: definition.saveSliceKey ?? id,
      load: definition.load,
      createInstance: typeof definition.createInstance === 'function' ? definition.createInstance : null,
    });

    this._definitions.set(id, frozen);
    return frozen;
  }

  unregister(featureId) {
    return this._definitions.delete(featureId);
  }

  has(featureId) {
    return this._definitions.has(featureId);
  }

  get(featureId) {
    return this._definitions.get(featureId) ?? null;
  }

  list(filter = {}) {
    const out = [];
    for (const def of this._definitions.values()) {
      if (filter.tier !== undefined && def.tier !== filter.tier) continue;
      out.push(def);
    }
    return out;
  }

  getDependencies(featureId) {
    return this._definitions.get(featureId)?.dependencies ?? Object.freeze([]);
  }

  /**
   * Returns all registered features that directly depend on featureId.
   */
  getDependents(featureId) {
    const dependents = [];
    for (const def of this._definitions.values()) {
      if (def.dependencies.includes(featureId)) {
        dependents.push(def.id);
      }
    }
    return dependents;
  }

  /**
   * Detects circular dependencies starting from rootId (or across the full registry if omitted).
   *
   * @param {string | null} [rootId=null]
   * @returns {{ hasCycle: boolean, cycle: string[] }}
   */
  detectCycles(rootId = null) {
    const WHITE = 0;
    const GRAY = 1;
    const BLACK = 2;

    const color = new Map();
    const stack = [];

    const visit = (id) => {
      color.set(id, GRAY);
      stack.push(id);

      const def = this._definitions.get(id);
      if (def) {
        for (const depId of def.dependencies) {
          const depColor = color.get(depId) ?? WHITE;
          if (depColor === GRAY) {
            const cycleStart = stack.indexOf(depId);
            return [...stack.slice(cycleStart), depId];
          }
          if (depColor === WHITE && this._definitions.has(depId)) {
            const found = visit(depId);
            if (found) return found;
          }
        }
      }

      stack.pop();
      color.set(id, BLACK);
      return null;
    };

    if (rootId !== null) {
      if (!this._definitions.has(rootId)) {
        return { hasCycle: false, cycle: [] };
      }
      const cycle = visit(rootId);
      return { hasCycle: Boolean(cycle), cycle: cycle ?? [] };
    }

    for (const id of this._definitions.keys()) {
      if ((color.get(id) ?? WHITE) === WHITE) {
        const cycle = visit(id);
        if (cycle) {
          return { hasCycle: true, cycle };
        }
      }
    }
    return { hasCycle: false, cycle: [] };
  }

  /**
   * Resolves the topological load order for featureId (all transitive dependencies first,
   * ending with featureId). Throws FeatureDependencyError on unknown feature, missing
   * dependency, circular dependency, or Tier 0 depending on Tier 1/2.
   *
   * @param {string} featureId
   * @returns {string[]}
   */
  resolveDependencies(featureId) {
    if (!this._definitions.has(featureId)) {
      throw new FeatureDependencyError(
        'UNKNOWN_FEATURE',
        `Feature "${featureId}" is not registered in FeatureRegistry`,
        { featureId }
      );
    }

    const WHITE = 0;
    const GRAY = 1;
    const BLACK = 2;

    const color = new Map();
    const stack = [];
    const order = [];

    const visit = (id) => {
      const def = this._definitions.get(id);
      if (!def) {
        throw new FeatureDependencyError(
          'UNKNOWN_FEATURE',
          `Feature "${id}" is not registered`,
          { featureId: id }
        );
      }

      color.set(id, GRAY);
      stack.push(id);

      for (const depId of def.dependencies) {
        if (!this._definitions.has(depId)) {
          throw new FeatureDependencyError(
            'MISSING_DEPENDENCY',
            `Feature "${id}" depends on unregistered feature "${depId}"`,
            { featureId: id, missingId: depId }
          );
        }

        const depDef = this._definitions.get(depId);
        if (def.tier === 0 && depDef.tier > 0) {
          throw new FeatureDependencyError(
            'TIER_VIOLATION',
            `Tier 0 feature "${id}" MUST NOT depend on Tier ${depDef.tier} feature "${depId}"`,
            { featureId: id, offendingDependencyId: depId }
          );
        }

        const depColor = color.get(depId) ?? WHITE;
        if (depColor === GRAY) {
          const cycleStart = stack.indexOf(depId);
          const cycle = [...stack.slice(cycleStart), depId];
          throw new FeatureDependencyError(
            'CIRCULAR_DEPENDENCY',
            `Circular feature dependency detected: ${cycle.join(' -> ')}`,
            { featureId, cycle }
          );
        }

        if (depColor === WHITE) {
          visit(depId);
        }
      }

      stack.pop();
      color.set(id, BLACK);
      order.push(id);
    };

    visit(featureId);
    return order;
  }

  /**
   * Validates the entire registered dependency graph for missing deps, cycles, and tier rules.
   *
   * @returns {{ ok: boolean, errors: Array<{ featureId: string, code: string, message: string, cycle?: string[] }> }}
   */
  validateGraph() {
    const errors = [];
    for (const id of this._definitions.keys()) {
      try {
        this.resolveDependencies(id);
      } catch (err) {
        if (err instanceof FeatureDependencyError) {
          errors.push({
            featureId: id,
            code: err.code,
            message: err.message,
            ...(err.cycle ? { cycle: err.cycle } : {}),
            ...(err.missingId ? { missingId: err.missingId } : {}),
          });
        } else {
          errors.push({
            featureId: id,
            code: 'INTERNAL_ERROR',
            message: err instanceof Error ? err.message : String(err),
          });
        }
      }
    }
    return {
      ok: errors.length === 0,
      errors,
    };
  }
}

export function createFeatureRegistry(options = {}) {
  return new FeatureRegistry(options);
}
