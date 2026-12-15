/**
 * @file src/features/SerialFeatureActivator.js
 * Blueprint I5 Serial Feature Activation Pipeline.
 *
 * Architectural guarantees:
 * 1. Activates feature stages strictly in serial order:
 *      Stage 0: Tier 0 Core Playable Baseline
 *      Stage 1: Tier 1 Farming, Gathering & Crafting (`life-gameplay-loop`, `crafting-mining-alchemy`)
 *      Stage 2: Tier 1 Wardrobe, Guilds, Mounts & Regional Trade
 *      Stage 3: Tier 2 Leased Shopkeeping & Auction (`shopkeeping`)
 *      Stage 4: Tier 2 Maritime Eight-Islands, Floating Islands & Deep Dungeon (`exploration-domains`)
 *      Stage 5: Tier 2 Companion Pets & Bardic Instruments (`companions`)
 *      Stage 6: Experimental 4-Client Multiplayer (`multiplayer`, default disabled)
 * 2. Runs an optional stage gate verifier (`verifyStage`) after each domain activates.
 * 3. If any expansion stage fails loading or fails its gate check, disables/suspends
 *    ONLY that failed feature while preserving all prior active features AND preserving
 *    its persisted save slice verbatim (zero data loss).
 * 4. Contains ZERO static imports of expansion modules (`/systems/`, `/world/`, `/dungeons/`,
 *    `/platform/`, `/ui/`, `/engine/`, or `three`).
 */

import { FeatureFlags } from './FeatureFlags.js';
import { FeatureRegistry } from './FeatureRegistry.js';
import { FeatureLoader } from './FeatureLoader.js';

export const SERIAL_ACTIVATION_STAGES = Object.freeze([
  Object.freeze({
    stageId: 'stage_0_tier0_core',
    order: 0,
    tier: 0,
    label: 'Tier 0 Core Playable Baseline',
    mandatory: true,
    featureIds: Object.freeze([
      'coreLifecycle',
      'coreTime',
      'coreSave',
      'coreAudio',
      'coreRig',
      'coreCharacter',
      'coreWorld',
      'coreMovement',
      'coreEconomy',
      'coreInventory',
      'coreDialogue',
      'coreQuests',
      'coreCombat',
    ]),
  }),
  Object.freeze({
    stageId: 'stage_1_tier1_life_and_crafting',
    order: 1,
    tier: 1,
    label: 'Tier 1 Farming, Gathering & Crafting',
    mandatory: false,
    featureIds: Object.freeze([
      'life-gameplay-loop',
      'crafting-mining-alchemy',
    ]),
  }),
  Object.freeze({
    stageId: 'stage_2_tier1_wardrobe_guilds_mounts_trade',
    order: 2,
    tier: 1,
    label: 'Tier 1 Wardrobe, Guilds, Mounts & Trade',
    mandatory: false,
    featureIds: Object.freeze([
      'wardrobe',
      'guilds',
      'mounts',
      'regionalTrade',
    ]),
  }),
  Object.freeze({
    stageId: 'stage_3_tier2_commerce_premises_auction',
    order: 3,
    tier: 2,
    label: 'Tier 2 Leased Shopkeeping & Auction',
    mandatory: false,
    featureIds: Object.freeze(['shopkeeping']),
  }),
  Object.freeze({
    stageId: 'stage_4_tier2_exploration_domains',
    order: 4,
    tier: 2,
    label: 'Tier 2 Maritime Eight-Islands, Floating Islands & Deep Dungeon',
    mandatory: false,
    featureIds: Object.freeze(['exploration-domains']),
  }),
  Object.freeze({
    stageId: 'stage_5_tier2_companions_and_instruments',
    order: 5,
    tier: 2,
    label: 'Tier 2 Companion Pets & Bardic Instruments',
    mandatory: false,
    featureIds: Object.freeze(['companions']),
  }),
  Object.freeze({
    stageId: 'stage_6_experimental_multiplayer',
    order: 6,
    tier: 2,
    label: 'Experimental 4-Client Multiplayer',
    mandatory: false,
    experimentalOnly: true,
    featureIds: Object.freeze(['multiplayer']),
  }),
]);

function cloneSliceSafe(value) {
  if (value === null || value === undefined) return value;
  return JSON.parse(JSON.stringify(value));
}

export class SerialFeatureActivator {
  /**
   * @param {object} [options]
   * @param {FeatureFlags} [options.flags]
   * @param {FeatureRegistry} [options.registry]
   * @param {FeatureLoader} [options.loader]
   * @param {readonly object[]} [options.stages]
   */
  constructor(options = {}) {
    this._flags = options.flags instanceof FeatureFlags ? options.flags : new FeatureFlags();
    this._registry =
      options.registry instanceof FeatureRegistry ? options.registry : new FeatureRegistry();
    this._loader =
      options.loader instanceof FeatureLoader
        ? options.loader
        : new FeatureLoader({
            registry: this._registry,
            flags: this._flags,
            sessionId: options.sessionId || 'serial_activation',
            eventBus: options.eventBus || null,
            resourceScope: options.resourceScope || null,
            createContext: options.createContext || null,
          });
    this._stages = Array.isArray(options.stages) ? options.stages : SERIAL_ACTIVATION_STAGES;
    /** @type {Map<string, unknown>} */
    this._preservedSlices = new Map();
    /** @type {Array<object>} */
    this._lastReport = [];
  }

  get flags() {
    return this._flags;
  }

  get registry() {
    return this._registry;
  }

  get loader() {
    return this._loader;
  }

  get stages() {
    return this._stages;
  }

  getLastReport() {
    return this._lastReport.map((entry) => ({ ...entry }));
  }

  /**
   * Seeds existing saved feature slices so disabled or rolled-back features
   * preserve their persisted state verbatim across subsequent save rounds.
   *
   * @param {Record<string, unknown> | null} savedSlices
   */
  seedSavedSlices(savedSlices) {
    if (!savedSlices || typeof savedSlices !== 'object') return;
    for (const [key, value] of Object.entries(savedSlices)) {
      if (value !== undefined) {
        this._preservedSlices.set(key, cloneSliceSafe(value));
      }
    }
  }

  _resolveSliceKey(featureId) {
    const def = this._registry.get(featureId);
    const preferred = def?.saveSliceKey || featureId;
    if (preferred === featureId) return preferred;
    // Prevent a sibling feature (e.g. Tier 1 `mounts`) from colliding with and overwriting
    // a disabled Tier 2 feature's slice (e.g. `companions`) that shares the coarse domain key.
    if (this._registry.has(preferred) && preferred !== featureId) {
      return featureId;
    }
    return preferred;
  }

  /**
   * Activates stages strictly in serial order up to `maxStageOrder`.
   *
   * @param {object} [options]
   * @param {Set<string>} [options.onlyFeatureIds] Selected roots and their dependency closure.
   * @param {number} [options.maxStageOrder=6]
   * @param {boolean} [options.includeDisabledFlags=false]
   * @param {boolean} [options.allowExperimentalMultiplayer=false]
   * @param {Record<string, unknown> | null} [options.savedSlices=null]
   * @param {(info: { stage: object, featureId: string, instance: object }) => Promise<{ ok: boolean, reason?: string } | boolean> | { ok: boolean, reason?: string } | boolean} [options.verifyStage]
   * @returns {Promise<{ ok: boolean, stages: object[], activatedFeatures: string[], skippedFeatures: string[], rolledBackFeatures: string[], preservedSliceKeys: string[] }>}
   */
  async activateAllSerially(options = {}) {
    const maxStageOrder =
      Number.isFinite(options.maxStageOrder) ? Number(options.maxStageOrder) : 6;
    const includeDisabledFlags = options.includeDisabledFlags === true;
    const allowExperimentalMultiplayer = options.allowExperimentalMultiplayer === true;
    const verifyStage = typeof options.verifyStage === 'function' ? options.verifyStage : null;

    if (options.savedSlices) {
      this.seedSavedSlices(options.savedSlices);
    }

    const stageResults = [];
    const activatedFeatures = [];
    const skippedFeatures = [];
    const rolledBackFeatures = [];
    let allMandatoryOk = true;

    for (const stage of this._stages) {
      if (stage.order > maxStageOrder) {
        stageResults.push({
          stageId: stage.stageId,
          order: stage.order,
          tier: stage.tier,
          status: 'SKIPPED_STAGE_LIMIT',
          features: [],
        });
        continue;
      }

      const featureEntries = [];
      let stageStatus = 'ACTIVATED';

      for (const featureId of stage.featureIds) {
        if (options.onlyFeatureIds && !options.onlyFeatureIds.has(featureId)) continue;
        const def = this._registry.get(featureId);
        const sliceKey = this._resolveSliceKey(featureId);
        const flagEnabled = this._flags.has(featureId)
          ? this._flags.isEnabled(featureId)
          : def?.enabledByDefault !== false;

        if (stage.experimentalOnly && !allowExperimentalMultiplayer && !flagEnabled) {
          skippedFeatures.push(featureId);
          featureEntries.push({
            featureId,
            sliceKey,
            status: 'GATED_DISABLED',
            preservedSlice: this._preservedSlices.has(sliceKey),
          });
          stageStatus = 'GATED_DISABLED';
          continue;
        }

        if (!flagEnabled && !includeDisabledFlags) {
          skippedFeatures.push(featureId);
          featureEntries.push({
            featureId,
            sliceKey,
            status: 'DISABLED_SLICE_PRESERVED',
            preservedSlice: this._preservedSlices.has(sliceKey),
          });
          if (stageStatus === 'ACTIVATED') stageStatus = 'SKIPPED_DISABLED';
          continue;
        }

        if (!flagEnabled && includeDisabledFlags && this._flags.has(featureId)) {
          this._flags.enable(featureId);
        }

        try {
          const instance = await this._loader.load(featureId, { activate: true });
          if (this._preservedSlices.has(sliceKey) && typeof instance?.restore === 'function') {
            await instance.restore(cloneSliceSafe(this._preservedSlices.get(sliceKey)));
          }

          if (verifyStage) {
            const gateOutcome = await verifyStage({ stage, featureId, instance });
            const gatePassed =
              gateOutcome === true ||
              (gateOutcome && typeof gateOutcome === 'object' && gateOutcome.ok === true);
            if (!gatePassed) {
              const reason =
                (gateOutcome && typeof gateOutcome === 'object' && gateOutcome.reason) ||
                'Stage gate verification failed';
              await this._rollbackExpansionFeature(featureId, sliceKey, instance);
              rolledBackFeatures.push(featureId);
              featureEntries.push({
                featureId,
                sliceKey,
                status: 'ROLLED_BACK_GATE_FAILED',
                reason,
                preservedSlice: this._preservedSlices.has(sliceKey),
              });
              stageStatus = 'ROLLED_BACK';
              if (stage.mandatory) allMandatoryOk = false;
              continue;
            }
          }

          activatedFeatures.push(featureId);
          featureEntries.push({
            featureId,
            sliceKey,
            status: 'ACTIVE',
            preservedSlice: this._preservedSlices.has(sliceKey),
          });
        } catch (err) {
          const message = err instanceof Error ? err.message : String(err);
          await this._rollbackExpansionFeature(featureId, sliceKey, null);
          rolledBackFeatures.push(featureId);
          featureEntries.push({
            featureId,
            sliceKey,
            status: 'ROLLED_BACK_ERROR',
            reason: message,
            preservedSlice: this._preservedSlices.has(sliceKey),
          });
          stageStatus = 'ROLLED_BACK';
          if (stage.mandatory) allMandatoryOk = false;
        }
      }

      stageResults.push({
        stageId: stage.stageId,
        order: stage.order,
        tier: stage.tier,
        label: stage.label,
        status: stageStatus,
        features: featureEntries,
      });
    }

    this._lastReport = stageResults;
    return {
      ok: allMandatoryOk,
      stages: stageResults,
      activatedFeatures,
      skippedFeatures,
      rolledBackFeatures,
      preservedSliceKeys: Array.from(this._preservedSlices.keys()),
    };
  }

  async _rollbackExpansionFeature(featureId, sliceKey, instance) {
    // Capture slice before tearing down so persisted data is never lost.
    if (instance && typeof instance.serialize === 'function' && !this._preservedSlices.has(sliceKey)) {
      try {
        const snap = instance.serialize();
        if (snap !== null && snap !== undefined) {
          this._preservedSlices.set(sliceKey, cloneSliceSafe(snap));
        }
      } catch (_e) {}
    }

    const tier = this._flags.getTier(featureId);
    if (tier !== null && tier > 0) {
      try {
        this._flags.disable(featureId);
      } catch (_e) {}
    }
    try {
      await this._loader.dispose(featureId);
    } catch (_e) {}
  }

  /**
   * Collects live serialized slices from active features merged with preserved
   * slices from disabled or rolled-back features.
   *
   * @returns {Record<string, unknown>}
   */
  collectSerializedSlices() {
    const out = {};
    for (const [key, val] of this._preservedSlices.entries()) {
      out[key] = cloneSliceSafe(val);
    }

    for (const stage of this._stages) {
      for (const featureId of stage.featureIds) {
        const sliceKey = this._resolveSliceKey(featureId);
        const instance = this._loader.getInstance(featureId);
        if (instance && typeof instance.serialize === 'function') {
          try {
            const snap = instance.serialize();
            if (snap !== null && snap !== undefined) {
              out[sliceKey] = cloneSliceSafe(snap);
              this._preservedSlices.set(sliceKey, cloneSliceSafe(snap));
            }
          } catch (_e) {}
        }
      }
    }

    return out;
  }

  async dispose() {
    await this._loader.disposeAll();
  }
}

export function createSerialFeatureActivator(options = {}) {
  return new SerialFeatureActivator(options);
}
