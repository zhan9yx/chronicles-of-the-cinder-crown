/**
 * @file src/dev/showcase/index.js
 * WP-00-06 Standalone Dev Showcase Entry Point & Barrel Module.
 *
 * Production code MUST NOT statically import this file. Instead, `src/main.js`
 * checks `isShowcaseEnabled(...)` from `./dev/showcase/ShowcaseGate.js` and only
 * dynamically loads `./dev/showcase/index.js` when explicitly enabled in dev mode.
 *
 * Importing this module has ZERO global side effects (never mutates `window` or
 * `document` on load).
 */

export {
  SHOWCASE_QUERY_PARAM,
  SHOWCASE_ENV_VAR,
  SHOWCASE_VITE_ENV_VAR,
  SHOWCASE_PRESET_QUERY_PARAMS,
  SHOWCASE_DEBUG_GLOBALS,
  SHOWCASE_FAKE_PEER_IDS,
  SHOWCASE_FAKE_PEER_ID_PREFIXES,
  SHOWCASE_ACTOR_ID_PREFIXES,
  SHOWCASE_KNOWN_ACTOR_IDS,
  SHOWCASE_STAGING_GROUP_NAMES,
  SHOWCASE_DOM_OVERRIDE_ATTRIBUTES,
  isShowcaseEnabled,
  resolveShowcaseGate,
  guardShowcaseExecution,
  isShowcasePeerId,
  isShowcaseActorId,
  isShowcaseStagingGroupName,
  inspectProductionShowcaseContamination,
  assertProductionNoShowcase,
  ProductionShowcaseViolationError,
} from './ShowcaseGate.js';

export {
  SHOWCASE_MANIFEST_VERSION,
  SHOWCASE_PRESETS_16,
  SHOWCASE_PRESET_IDS,
  SHOWCASE_FAKE_REMOTE_PEERS,
  SHOWCASE_STAGED_CAMERAS,
  SHOWCASE_ACTOR_OVERRIDES,
  SHOWCASE_LAYOUT_OVERRIDES,
  resolveShowcasePreset,
  createShowcaseRegistry,
} from './ShowcaseManifest.js';

export {
  BOTTOM_LIGHT_PRESET_OPTIONS,
  SHOWCASE_TOP_CATEGORIES,
  SHOWCASE_TOP_CATEGORY_IDS,
  TOP_CATEGORY_BY_ID,
  classifyTopCategory,
  getCleanAssetTag,
  matchesTopCategory,
  normalizeTopCategoryId,
  resolveGlassToneForPreset,
} from './ShowcaseTaxonomy.js';

export {
  ExpressionSpecController,
  formatExpressionLabelZh,
  resolveAssetExpressionSpec,
} from './ExpressionSpecController.js';

export {
  ANNOTATION_PRESET_BY_CODE,
  ANNOTATION_PRESET_GROUP_IDS,
  ANNOTATION_PRESET_GROUPS,
  GENERAL_ANNOTATION_PRESETS,
  getAnnotationPresetByCode,
  getAnnotationPresetByLabel,
  getPresetCountsByGroup,
  inferSeverityFromPresets,
  resolveAnnotationPresetGroupId,
  resolveAnnotationPresets,
  resolveIssueCodes,
} from './AnnotationCategoryPresets.js';

import {
  SHOWCASE_DEBUG_GLOBALS,
  resolveShowcaseGate,
} from './ShowcaseGate.js';
import { createShowcaseRegistry } from './ShowcaseManifest.js';

/**
 * Create an isolated dev showcase entry controller.
 *
 * When showcase is disabled (production or normal gameplay), the returned handle
 * is inert: it never instantiates the showcase registry, blocks preset execution,
 * and refuses to register any debug globals on `window`.
 *
 * @param {object} [options]
 * @param {string | URLSearchParams} [options.search]
 * @param {Record<string, unknown>} [options.env]
 * @param {boolean} [options.isDev]
 * @param {ReturnType<typeof createShowcaseRegistry>} [options.registry]
 */
export function createDevShowcaseEntry(options = {}) {
  const safeOptions = options && typeof options === 'object' ? options : {};
  const gate = resolveShowcaseGate({
    search: safeOptions.search,
    env: safeOptions.env,
    isDev: safeOptions.isDev,
  });

  const registry = gate.enabled ? (safeOptions.registry || createShowcaseRegistry()) : null;
  let installedTarget = null;
  let installedKeys = [];

  function uninstallDebugGlobals() {
    if (!installedTarget || installedKeys.length === 0) return false;
    for (const key of installedKeys) {
      try {
        delete installedTarget[key];
      } catch (_err) {
        installedTarget[key] = undefined;
      }
    }
    installedTarget = null;
    installedKeys = [];
    return true;
  }

  return {
    gate,
    get enabled() {
      return gate.enabled;
    },
    get registry() {
      return registry;
    },

    listPresets() {
      if (!gate.enabled || !registry) return [];
      return registry.listPresets();
    },

    resolvePreset(presetIdOrNumber) {
      if (!gate.enabled || !registry) return null;
      return registry.getPreset(presetIdOrNumber);
    },

    /**
     * Prepare a deterministic, repeatable dev showcase scene configuration.
     * Strictly blocked when showcase is disabled.
     *
     * @param {number | string} presetIdOrNumber
     * @param {Record<string, unknown>} [overrides]
     */
    preparePreset(presetIdOrNumber, overrides = {}) {
      if (!gate.enabled || !registry) {
        return {
          ok: false,
          blocked: true,
          reason: 'SHOWCASE_DISABLED',
          gate,
        };
      }
      const config = registry.buildSceneConfig(presetIdOrNumber, overrides);
      if (!config) {
        return {
          ok: false,
          blocked: false,
          reason: 'UNKNOWN_SHOWCASE_PRESET',
          requested: presetIdOrNumber,
        };
      }
      return {
        ok: true,
        blocked: false,
        config,
      };
    },

    /**
     * Install showcase debug globals on a target window ONLY when `gate.enabled === true`.
     * Returns a disposer or null when blocked.
     *
     * @param {Record<string, unknown>} targetWindow
     * @param {{ debugApi?: unknown, listPresets?: () => unknown, applyPreset?: (id: unknown, opts?: unknown) => unknown }} [bridge]
     */
    installDebugGlobals(targetWindow, bridge = {}) {
      if (!gate.enabled || !targetWindow || typeof targetWindow !== 'object') {
        return null;
      }
      uninstallDebugGlobals();

      const safeBridge = bridge && typeof bridge === 'object' ? bridge : {};
      const listFn =
        typeof safeBridge.listPresets === 'function'
          ? () => safeBridge.listPresets()
          : () => this.listPresets();
      const applyFn =
        typeof safeBridge.applyPreset === 'function'
          ? (idOrNum = 1, opts = {}) => safeBridge.applyPreset(idOrNum, opts)
          : (idOrNum = 1, opts = {}) => this.preparePreset(idOrNum, opts);

      const debugApi =
        safeBridge.debugApi !== undefined
          ? safeBridge.debugApi
          : {
              listV19ShowcasePresets: listFn,
              applyV19ShowcasePreset: applyFn,
            };

      const bindings = {
        [SHOWCASE_DEBUG_GLOBALS[0]]: debugApi,
        [SHOWCASE_DEBUG_GLOBALS[1]]: listFn,
        [SHOWCASE_DEBUG_GLOBALS[2]]: applyFn,
      };

      installedTarget = targetWindow;
      installedKeys = Object.keys(bindings);
      for (const [key, val] of Object.entries(bindings)) {
        targetWindow[key] = val;
      }

      return {
        installedKeys: [...installedKeys],
        dispose: uninstallDebugGlobals,
      };
    },

    dispose() {
      uninstallDebugGlobals();
    },
  };
}
