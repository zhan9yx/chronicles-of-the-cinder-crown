/**
 * @file src/content/packs/PackLoader.js
 * Lazy asset pack loader for Track C polymorphic asset packs implementing
 * src/contracts/AssetPackContract.d.ts.
 *
 * Guarantees:
 * - Loads pack modules listed in manifest.json strictly on demand by packId or domain.
 * - Validates every loaded pack descriptor via validateAssetPackDescriptor() from
 *   src/contracts/validators.js and rejects invalid packs without caching or leaking resources.
 * - Deduplicates concurrent loadPack(packId) calls onto a single in-flight Promise.
 * - Tracks allocated pack resources inside a child ResourceScope for deterministic cleanup.
 * - Exposes registerIntoWorldContentRegistry(pack, registry) covering all 26 canonical
 *   PolymorphicBaseClasses without statically importing src/main.js or PolymorphicBaseClasses.js.
 */

import {
  POLYMORPHIC_BASE_CLASSES,
  validateAssetPackDescriptor,
} from '../../contracts/validators.js';
import { ResourceScope } from '../../core/ResourceScope.js';
import { resolveCanonicalAssetRef } from './AssetIdAliases.js';
import { PackRegistry } from './PackRegistry.js';

/**
 * Exact 1-to-1 dispatch map from the 26 canonical PolymorphicBaseClasses to their
 * registration methods on WorldContentRegistry.
 */
export const BASE_CLASS_REGISTRY_METHODS = Object.freeze({
  RaceAndSubraceBase: 'registerRace',
  ClassAndSubclassBase: 'registerClass',
  BiomeAndLandformBase: 'registerBiome',
  ArchitecturalComplexBase: 'registerArchitecturalComplex',
  ArticulatedCreatureSculptBase: 'registerCreatureSculpt',
  FactionTerritoryBase: 'registerFaction',
  QuestChainGraphBase: 'registerQuestChain',
  PolityNationArchetype: 'registerPolity',
  SettlementLayoutPlannerBase: 'registerSettlementPlanner',
  ArchitecturalBuildingBase: 'registerBuildingArchetype',
  IsekaiMonsterEcologyArchetypeBase: 'registerIsekaiMonsterEcology',
  SubterraneanStratumBiomeBase: 'registerSubterraneanStratumBiome',
  LabyrinthInhabitedStructureBase: 'registerLabyrinthInhabitedStructure',
  MonsterCulinaryIngredientAndDishBase: 'registerMonsterCulinaryEntry',
  IsekaiRelicAndGuildArtifactBase: 'registerIsekaiRelicOrArtifact',
  InterconnectedSagaThreadNodeBase: 'registerInterconnectedSagaNode',
  VolumetricWeatherCurtainProfileBase: 'registerVolumetricWeatherProfile',
  ArchitecturalMassingAndDecayBase: 'registerArchitecturalMassingArchetype',
  NaturalFaunaSizeTierArchetypeBase: 'registerNaturalFaunaArchetype',
  TameablePetArchetypeBase: 'registerTameablePetArchetype',
  LeasablePremisesArchetypeBase: 'registerLeasablePremisesArchetype',
  PlaceableInteriorFurnishingBase: 'registerPlaceableInteriorFurnishing',
  HiredNpcStaffContractBase: 'registerHiredNpcStaffContract',
  SeafaringVesselArchetypeBase: 'registerSeafaringVesselArchetype',
  OffshoreIslandAndSeaEncounterBase: 'registerOffshoreIslandOrSeaEncounter',
  SubterraneanSparseEnclaveBase: 'registerSubterraneanSparseEnclave',
});

export class PackLoadError extends Error {
  /**
   * @param {string} code
   * @param {string} message
   * @param {object} [details]
   */
  constructor(code, message, details = {}) {
    super(message);
    this.name = 'PackLoadError';
    this.code = code;
    this.packId = details.packId ?? null;
    this.cause = details.cause ?? null;
  }
}

export class AssetPackValidationError extends PackLoadError {
  /**
   * @param {string} packId
   * @param {Array<{ path: string, code: string, message: string }>} errors
   */
  constructor(packId, errors) {
    const summary = errors.map((e) => `${e.path} (${e.code}): ${e.message}`).join('; ');
    super('INVALID_ASSET_PACK', `Asset pack "${packId}" failed contract validation: ${summary}`, {
      packId,
    });
    this.name = 'AssetPackValidationError';
    this.errors = Object.freeze([...errors]);
  }
}

function defaultErrorLogger(err, context) {
  if (typeof console !== 'undefined' && typeof console.error === 'function') {
    console.error(`[PackLoader] Error for pack "${context.packId}" (${context.phase}):`, err);
  }
}

function extractPackDescriptor(mod) {
  if (!mod || typeof mod !== 'object') return mod;
  if (mod.pack && typeof mod.pack === 'object') return mod.pack;
  if (mod.default && typeof mod.default === 'object') return mod.default;
  return mod;
}

/**
 * Registers all validated entries of a Track C LazyAssetPack (or LoadedPackRecord)
 * into a WorldContentRegistry instance without touching src/main.js.
 *
 * @param {object} pack - LazyAssetPack descriptor or LoadedPackRecord returned by PackLoader.loadPack()
 * @param {object} registry - WorldContentRegistry-compatible instance
 * @returns {Readonly<{ packId: string, domain: string, registeredCount: number, entryIds: readonly string[], byBaseClass: Readonly<Record<string, number>> }>}
 */
export function registerIntoWorldContentRegistry(pack, registry) {
  if (!pack || typeof pack !== 'object') {
    throw new TypeError('registerIntoWorldContentRegistry requires a pack descriptor or loaded pack record');
  }
  if (!registry || typeof registry !== 'object') {
    throw new TypeError('registerIntoWorldContentRegistry requires a valid WorldContentRegistry instance');
  }

  const descriptor = pack.descriptor && typeof pack.descriptor === 'object' ? pack.descriptor : pack;
  const validation = validateAssetPackDescriptor(descriptor);
  if (!validation.ok) {
    throw new AssetPackValidationError(
      typeof descriptor.packId === 'string' ? descriptor.packId : 'unknown_pack',
      validation.errors
    );
  }

  const byBaseClass = {};
  const entryIds = [];

  if (typeof descriptor.registerInto === 'function') {
    const customCount = descriptor.registerInto(registry);
    for (const entry of descriptor.entries) {
      entryIds.push(entry.id);
      byBaseClass[entry.baseClass] = (byBaseClass[entry.baseClass] ?? 0) + 1;
    }
    return Object.freeze({
      packId: descriptor.packId,
      domain: descriptor.domain,
      registeredCount: typeof customCount === 'number' ? customCount : descriptor.entries.length,
      entryIds: Object.freeze(entryIds),
      byBaseClass: Object.freeze(byBaseClass),
    });
  }

  let registeredCount = 0;
  for (const entry of descriptor.entries) {
    const methodName = BASE_CLASS_REGISTRY_METHODS[entry.baseClass];
    if (!methodName || !POLYMORPHIC_BASE_CLASSES.includes(entry.baseClass)) {
      throw new PackLoadError(
        'UNSUPPORTED_BASE_CLASS',
        `No WorldContentRegistry method mapped for baseClass "${entry.baseClass}"`,
        { packId: descriptor.packId }
      );
    }
    if (typeof registry[methodName] !== 'function') {
      throw new PackLoadError(
        'REGISTRY_METHOD_MISSING',
        `Target WorldContentRegistry is missing method "${methodName}" required by baseClass "${entry.baseClass}"`,
        { packId: descriptor.packId }
      );
    }

    const payload =
      typeof entry.createInstance === 'function'
        ? entry.createInstance()
        : {
            id: entry.id,
            name: entry.name,
            nameEn: entry.nameEn,
            lore: entry.lore,
            category: entry.category,
            domain: entry.domain,
            tags: [...entry.tags],
            bounds: entry.bounds,
            colliders: entry.colliders,
            budget: entry.budget,
            iconRecipe: entry.iconRecipe,
          };

    registry[methodName](payload);
    registeredCount += 1;
    entryIds.push(entry.id);
    byBaseClass[entry.baseClass] = (byBaseClass[entry.baseClass] ?? 0) + 1;
  }

  return Object.freeze({
    packId: descriptor.packId,
    domain: descriptor.domain,
    registeredCount,
    entryIds: Object.freeze(entryIds),
    byBaseClass: Object.freeze(byBaseClass),
  });
}

export class PackLoader {
  /**
   * @param {object} [options]
   * @param {PackRegistry} [options.registry]
   * @param {ResourceScope | null} [options.resourceScope=null]
   * @param {string} [options.sessionId='default']
   * @param {(modulePath: string, manifestEntry: object) => Promise<object>} [options.moduleImporter=null]
   * @param {(err: unknown, context: { packId: string, phase: string }) => void} [options.onError]
   */
  constructor(options = {}) {
    this._registry = options.registry instanceof PackRegistry
      ? options.registry
      : new PackRegistry();
    this._sessionId =
      typeof options.sessionId === 'string' && options.sessionId.trim().length > 0
        ? options.sessionId
        : 'default';
    this._moduleImporter = typeof options.moduleImporter === 'function' ? options.moduleImporter : null;
    this._onError = typeof options.onError === 'function' ? options.onError : defaultErrorLogger;

    if (options.resourceScope instanceof ResourceScope) {
      this._ownsScope = false;
      this._rootScope = options.resourceScope;
    } else {
      this._ownsScope = true;
      this._rootScope = new ResourceScope(`packs:${this._sessionId}`, {
        sessionId: this._sessionId,
        onError: (err, ctx) => this._onError(err, { packId: ctx.scopeId, phase: 'resource_dispose' }),
      });
    }

    /** @type {Map<string, Readonly<object>>} */
    this._loaded = new Map();
    /** @type {Map<string, Promise<Readonly<object>>>} */
    this._inFlight = new Map();
    this._loadSeq = 0;
    this._disposed = false;
  }

  get registry() {
    return this._registry;
  }

  get resourceScope() {
    return this._rootScope;
  }

  get disposed() {
    return this._disposed;
  }

  isLoaded(packId) {
    return this._loaded.has(packId);
  }

  getLoaded(packId) {
    return this._loaded.get(packId) ?? null;
  }

  listLoaded() {
    return Array.from(this._loaded.values());
  }

  getResourceStats() {
    return this._rootScope.getStats();
  }

  /**
   * Lazy-loads a single asset pack by packId, validates it via validateAssetPackDescriptor(),
   * tracks its allocated resources in a child ResourceScope, and deduplicates concurrent loads.
   *
   * @param {string} packId
   * @returns {Promise<Readonly<object>>}
   */
  loadPack(packId) {
    if (this._disposed) {
      return Promise.reject(
        new PackLoadError('LOADER_DISPOSED', `Cannot load pack "${packId}" on a disposed PackLoader`, {
          packId,
        })
      );
    }

    if (this._loaded.has(packId)) {
      return Promise.resolve(this._loaded.get(packId));
    }

    // Deduplicate concurrent loads onto the exact same in-flight Promise.
    if (this._inFlight.has(packId)) {
      return this._inFlight.get(packId);
    }

    const entry = this._registry.get(packId);
    if (!entry) {
      return Promise.reject(
        new PackLoadError('UNKNOWN_PACK', `Asset pack "${packId}" is not registered in PackRegistry`, {
          packId,
        })
      );
    }
    if (entry.enabled === false) {
      return Promise.reject(
        new PackLoadError('PACK_DISABLED', `Asset pack "${packId}" is disabled in manifest`, {
          packId,
        })
      );
    }

    this._loadSeq += 1;
    const seq = this._loadSeq;

    const promise = (async () => {
      let packScope = null;
      try {
        let mod;
        if (typeof entry.loader === 'function') {
          mod = await entry.loader();
        } else if (this._moduleImporter) {
          mod = await this._moduleImporter(entry.modulePath, entry);
        } else if (entry.resolvedUrl) {
          mod = await import(/* @vite-ignore */ entry.resolvedUrl);
        } else {
          throw new PackLoadError(
            'NO_PACK_LOADER',
            `Asset pack "${packId}" has neither a loader function nor a resolved module URL`,
            { packId }
          );
        }

        const descriptor = extractPackDescriptor(mod);
        const validation = validateAssetPackDescriptor(descriptor);
        const errors = [...validation.errors];

        if (descriptor && typeof descriptor === 'object') {
          if (descriptor.packId !== entry.packId) {
            errors.push({
              path: 'packId',
              code: 'MANIFEST_PACK_ID_MISMATCH',
              message: `Loaded descriptor packId "${descriptor.packId}" does not match manifest packId "${entry.packId}"`,
            });
          }
          if (descriptor.domain !== entry.domain) {
            errors.push({
              path: 'domain',
              code: 'MANIFEST_DOMAIN_MISMATCH',
              message: `Loaded descriptor domain "${descriptor.domain}" does not match manifest domain "${entry.domain}"`,
            });
          }
        }

        if (errors.length > 0) {
          throw new AssetPackValidationError(packId, errors);
        }

        if (this._disposed) {
          throw new PackLoadError('LOADER_DISPOSED', `PackLoader disposed while loading "${packId}"`, {
            packId,
          });
        }

        packScope = this._rootScope.createChildScope(`pack:${packId}:${seq}`, {
          sessionId: this._sessionId,
          featureId: `pack:${packId}`,
        });

        let loadedPack;
        if (typeof descriptor.load === 'function') {
          loadedPack = await descriptor.load(packScope);
          if (loadedPack && typeof loadedPack.dispose === 'function') {
            packScope.onDispose(() => loadedPack.dispose());
          }
        } else {
          const instances = [];
          for (const assetEntry of descriptor.entries) {
            if (typeof assetEntry.createInstance === 'function') {
              instances.push(assetEntry.createInstance());
            }
          }
          loadedPack = Object.freeze({
            packId: descriptor.packId,
            entries: descriptor.entries,
            instances: Object.freeze(instances),
            dispose: () => packScope.dispose(),
          });
        }

        if (typeof descriptor.dispose === 'function') {
          packScope.onDispose(() => descriptor.dispose());
        }

        const record = Object.freeze({
          packId: descriptor.packId,
          domain: descriptor.domain,
          packVersion: descriptor.packVersion,
          descriptor,
          loaded: loadedPack,
          scope: packScope,
          entries: descriptor.entries,
          registerInto: (worldContentRegistry) =>
            registerIntoWorldContentRegistry({ descriptor, loaded: loadedPack }, worldContentRegistry),
          dispose: () => this.unloadPack(packId),
        });

        this._loaded.set(packId, record);
        return record;
      } catch (err) {
        if (packScope && !packScope.disposed) {
          packScope.dispose();
        }
        this._onError(err, { packId, phase: 'loadPack' });
        throw err;
      } finally {
        this._inFlight.delete(packId);
      }
    })();

    this._inFlight.set(packId, promise);
    return promise;
  }

  /**
   * Lazy-loads all enabled asset packs registered under a given domain.
   *
   * @param {string} domain
   * @returns {Promise<Array<Readonly<object>>>}
   */
  loadByDomain(domain) {
    if (this._disposed) {
      return Promise.reject(
        new PackLoadError('LOADER_DISPOSED', `Cannot load domain "${domain}" on a disposed PackLoader`)
      );
    }
    const entries = this._registry.listByDomain(domain).filter((e) => e.enabled !== false);
    if (entries.length === 0) {
      return Promise.resolve([]);
    }
    return Promise.all(entries.map((entry) => this.loadPack(entry.packId)));
  }

  async loadAssetEntry(packId, assetId) {
    const ref = resolveCanonicalAssetRef(packId, assetId);
    const pack = await this.loadPack(ref.packId);
    return pack.entries.find((entry) => (entry.assetId ?? entry.id) === ref.assetId) ?? null;
  }

  /**
   * Register a loaded pack (by packId or record) or raw LazyAssetPack into a WorldContentRegistry.
   */
  registerIntoWorldContentRegistry(packOrId, worldContentRegistry) {
    const target = typeof packOrId === 'string' ? this._loaded.get(packOrId) : packOrId;
    if (!target) {
      throw new PackLoadError(
        'PACK_NOT_LOADED',
        `Asset pack "${packOrId}" must be loaded before registering into WorldContentRegistry`,
        { packId: typeof packOrId === 'string' ? packOrId : null }
      );
    }
    return registerIntoWorldContentRegistry(target, worldContentRegistry);
  }

  /**
   * Unloads a single loaded asset pack and disposes its ResourceScope.
   */
  unloadPack(packId) {
    const record = this._loaded.get(packId);
    if (!record) return false;
    this._loaded.delete(packId);
    if (record.scope && !record.scope.disposed) {
      record.scope.dispose();
    }
    return true;
  }

  /**
   * Unloads all loaded packs and releases all tracked resources.
   */
  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    for (const packId of Array.from(this._loaded.keys())) {
      this.unloadPack(packId);
    }
    this._inFlight.clear();
    if (this._ownsScope && !this._rootScope.disposed) {
      this._rootScope.dispose();
    }
  }
}

export function createPackLoader(options = {}) {
  return new PackLoader(options);
}
