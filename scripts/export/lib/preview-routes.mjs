/**
 * @file scripts/export/lib/preview-routes.mjs
 * Nonphysical asset use-kind & preview route resolver reusing WorldAssetPolicy
 * (Blueprint §3.5 403B).
 *
 * `resolve_use(entry, capabilities) -> Physical | Effect | UI | Data | Blocked`
 *
 * Invariants:
 * - Weather (`weather_fx`), water effects (`water_weather_fx`), and facial expressions
 *   (`avatar_expression`) route to real engine drivers (`Effect`).
 * - Story (`story_data`), polities (`polity_ui`), wardrobe (`wardrobe_ui`), layout
 *   planners (`layout`), and maritime encounters (`marine_encounter`) route to
 *   journal / map / try-on / scene event targets (`UI` or `Data`).
 * - Pure data records NEVER resolve to `Physical`.
 * - Missing demonstration/runtime capability resolves to `Blocked` with
 *   `visible_default: false` and explicit `reason`.
 * - Engineering/test stubs NEVER appear on the default visible page.
 */

import { replacementSystem } from '../../../src/core/asset_runtime/WorldAssetPolicy.js';

export const USE_KINDS = Object.freeze({
  PHYSICAL: 'Physical',
  EFFECT: 'Effect',
  UI: 'UI',
  DATA: 'Data',
  BLOCKED: 'Blocked',
});

export const DEFAULT_CAPABILITIES = Object.freeze({
  weather_driver: true,
  water_effect_driver: true,
  facial_driver: true,
  journal_ui: true,
  map_ui: true,
  wardrobe_tryon_ui: true,
  scene_event_director: true,
  physical_mesh: true,
});

export const SYSTEM_ROUTE_TABLE = Object.freeze({
  weather_fx: Object.freeze({
    use_kind: USE_KINDS.EFFECT,
    target: 'weather_driver',
    route: 'effect://weather_driver',
    required_capability: 'weather_driver',
  }),
  water_weather_fx: Object.freeze({
    use_kind: USE_KINDS.EFFECT,
    target: 'water_effect_driver',
    route: 'effect://water_effect_driver',
    required_capability: 'water_effect_driver',
  }),
  avatar_expression: Object.freeze({
    use_kind: USE_KINDS.EFFECT,
    target: 'facial_driver',
    route: 'effect://facial_driver',
    required_capability: 'facial_driver',
  }),
  story_data: Object.freeze({
    use_kind: USE_KINDS.DATA,
    target: 'journal_view',
    route: 'ui://journal_view',
    required_capability: 'journal_ui',
  }),
  polity_ui: Object.freeze({
    use_kind: USE_KINDS.UI,
    target: 'world_map_view',
    route: 'ui://world_map_view',
    required_capability: 'map_ui',
  }),
  wardrobe_ui: Object.freeze({
    use_kind: USE_KINDS.UI,
    target: 'wardrobe_tryon_view',
    route: 'ui://wardrobe_tryon_view',
    required_capability: 'wardrobe_tryon_ui',
  }),
  layout: Object.freeze({
    use_kind: USE_KINDS.DATA,
    target: 'world_map_view',
    route: 'data://layout_planner',
    required_capability: 'map_ui',
  }),
  marine_encounter: Object.freeze({
    use_kind: USE_KINDS.UI,
    target: 'scene_event_director',
    route: 'event://scene_event_director',
    required_capability: 'scene_event_director',
  }),
});

const STUB_ID_RE = /(?:^|_)(?:stub|test_stub|engineering_stub|debug_probe|placeholder_fixture)(?:_|$)/i;
const REAL_CANDLE_STUB_RE = /(?:^|_)(?:beeswax|candle)_stub(?:_|$)/i;

export function isEngineeringStub(entry = {}) {
  if (!entry || typeof entry !== 'object') return false;
  if (entry.isStub === true || entry.is_stub === true || entry.engineering_stub === true) {
    return true;
  }
  const status = String(entry.status || '').toLowerCase();
  if (status === 'stub' || status === 'engineering_stub' || status === 'test_stub') {
    return true;
  }
  const category = String(entry.category || '').toLowerCase();
  if (category === 'stub' || category === 'engineering_stub' || category === 'test_stub') {
    return true;
  }
  const id = String(entry.assetId ?? entry.id ?? '');
  if (REAL_CANDLE_STUB_RE.test(id)) return false;
  return STUB_ID_RE.test(id);
}

/**
 * Resolves the authoritative runtime use kind and preview route for an asset entry.
 *
 * @param {object} entry - Asset entry with `packId`, `assetId`/`id`, `category`, `baseClass`, etc.
 * @param {object} [capabilities=DEFAULT_CAPABILITIES] - Runtime capability flags.
 * @returns {object} Resolution descriptor `{ use_kind, system, target, route, required_capability, visible_default, reason }`.
 */
export function resolve_use(entry = {}, capabilities = DEFAULT_CAPABILITIES) {
  const caps = capabilities && typeof capabilities === 'object' ? capabilities : {};
  const assetId = String(entry.assetId ?? entry.id ?? '');
  const packId = String(entry.packId ?? entry.pack_id ?? '');

  if (isEngineeringStub(entry)) {
    return {
      asset_id: assetId,
      pack_id: packId,
      use_kind: USE_KINDS.BLOCKED,
      system: 'engineering_stub',
      target: 'none',
      route: 'hidden://engineering_stub',
      required_capability: null,
      visible_default: false,
      reason: 'EngineeringStubHiddenFromDefaultPage',
    };
  }

  const sys = replacementSystem(packId, entry);
  if (sys && SYSTEM_ROUTE_TABLE[sys]) {
    const spec = SYSTEM_ROUTE_TABLE[sys];
    if (caps[spec.required_capability] !== true) {
      return {
        asset_id: assetId,
        pack_id: packId,
        use_kind: USE_KINDS.BLOCKED,
        system: sys,
        target: spec.target,
        route: 'hidden://missing_capability',
        required_capability: spec.required_capability,
        visible_default: false,
        reason: `MissingCapability:${spec.required_capability}`,
      };
    }
    return {
      asset_id: assetId,
      pack_id: packId,
      use_kind: spec.use_kind,
      system: sys,
      target: spec.target,
      route: spec.route,
      required_capability: spec.required_capability,
      visible_default: true,
      reason: '',
    };
  }

  // Pure data records must never be promoted to Physical world meshes.
  if (
    entry.pure_record === true ||
    entry.is_record === true ||
    String(entry.category || '').toLowerCase() === 'data_record'
  ) {
    const cap = 'journal_ui';
    if (caps[cap] !== true) {
      return {
        asset_id: assetId,
        pack_id: packId,
        use_kind: USE_KINDS.BLOCKED,
        system: 'data_record',
        target: 'journal_view',
        route: 'hidden://missing_capability',
        required_capability: cap,
        visible_default: false,
        reason: `MissingCapability:${cap}`,
      };
    }
    return {
      asset_id: assetId,
      pack_id: packId,
      use_kind: USE_KINDS.DATA,
      system: 'data_record',
      target: 'journal_view',
      route: 'data://record_store',
      required_capability: cap,
      visible_default: true,
      reason: '',
    };
  }

  if (caps.physical_mesh !== true) {
    return {
      asset_id: assetId,
      pack_id: packId,
      use_kind: USE_KINDS.BLOCKED,
      system: 'physical',
      target: 'world_mesh',
      route: 'hidden://missing_capability',
      required_capability: 'physical_mesh',
      visible_default: false,
      reason: 'MissingCapability:physical_mesh',
    };
  }

  return {
    asset_id: assetId,
    pack_id: packId,
    use_kind: USE_KINDS.PHYSICAL,
    system: 'physical',
    target: 'world_mesh',
    route: 'world://physical_mesh',
    required_capability: 'physical_mesh',
    visible_default: true,
    reason: '',
  };
}

export const resolveUse = resolve_use;

export function filterDefaultPreviewEntries(entries = [], capabilities = DEFAULT_CAPABILITIES) {
  return entries
    .map((entry) => resolve_use(entry, capabilities))
    .filter((res) => res.visible_default === true && res.use_kind !== USE_KINDS.BLOCKED);
}
