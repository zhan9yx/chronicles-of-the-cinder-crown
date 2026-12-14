/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/index.js
 * Wave 8 Round C9 Subagent 10/10 Isolated Lazy Asset Pack:
 * pack_c9_world_event_and_estate_blueprints
 *
 * 28 portable plot_local blueprints & world-event renewal architectural variants:
 * - 6 Pastoral & Estate Manors
 * - 8 Cross-City Commercial Branch Shop Blueprints
 * - 4 Portable Caravan & Expedition Base Camps
 * - 5 Post-War Reconstruction Renewal Variants
 * - 5 Four-Season & Grand Festival Renewal Variants
 *
 * Strict isolation & hygiene compliance:
 * - Zero Unicode emoji, zero spaced middle-dot strings, zero external IP names, zero Mithril
 * - Zero smooth Three.js primitives (100% stepped micro-voxel greedy quad meshes)
 * - Zero top-level Three.js instantiation
 * - Zero hardcoded world coordinates or live-asset fields (100% plot_local PortableBlueprint)
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { ESTATE_AND_BRANCH_ENTRIES } from './estateAndBranchBlueprints.js';
import { RENEWAL_AND_FESTIVAL_ENTRIES } from './renewalAndFestivalVariants.js';
import { countUnsupportedFloatingVoxels } from './blueprintVoxelEngine.js';

export const PACK_ID = 'pack_c9_world_event_and_estate_blueprints';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'settlement_layouts';

export const PACK_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
  'kingdom_greyharbor_south',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'ArchitecturalBuildingBase',
  'ArchitecturalMassingAndDecayBase',
  'LeasablePremisesArchetypeBase',
  'SettlementLayoutPlannerBase',
]);

export const WORLD_EVENT_AND_ESTATE_BLUEPRINT_ENTRIES = Object.freeze([
  ...ESTATE_AND_BRANCH_ENTRIES,
  ...RENEWAL_AND_FESTIVAL_ENTRIES,
]);

export const entries = WORLD_EVENT_AND_ESTATE_BLUEPRINT_ENTRIES;

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: WORLD_EVENT_AND_ESTATE_BLUEPRINT_ENTRIES,

  async load(scope = null) {
    let disposed = false;
    const instances = Object.freeze(
      WORLD_EVENT_AND_ESTATE_BLUEPRINT_ENTRIES.map((entry) => entry.createInstance())
    );
    const disposeLoaded = () => {
      if (disposed) return;
      disposed = true;
    };
    if (scope && typeof scope.onDispose === 'function') {
      scope.onDispose(disposeLoaded);
    }
    return Object.freeze({
      packId: PACK_ID,
      entries: WORLD_EVENT_AND_ESTATE_BLUEPRINT_ENTRIES,
      instances,
      dispose: disposeLoaded,
    });
  },

  dispose() {},
});

export {
  ESTATE_AND_BRANCH_ENTRIES,
  RENEWAL_AND_FESTIVAL_ENTRIES,
  countUnsupportedFloatingVoxels,
};

export default pack;
