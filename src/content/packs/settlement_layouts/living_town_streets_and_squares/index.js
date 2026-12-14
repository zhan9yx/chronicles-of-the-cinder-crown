/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/index.js
 * Wave 8 Round C8 Agent 2 Isolated Lazy Asset Pack:
 * pack_c8_living_town_streets_and_squares
 * 28 living town streetscape, civic plaza, dawn market stall, and neighborhood
 * smoke-and-hearth micro-scene modules.
 *
 * Strict isolation & hygiene compliance:
 * - Zero Unicode emoji, zero spaced middle-dot strings, zero Mithril, zero external IP names
 * - Zero smooth Three.js primitives (100% stepped micro-voxel greedy quad meshes)
 * - Zero top-level Three.js instantiation
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { PLAZA_AND_MARKET_SCENE_ENTRIES } from './plazaAndMarketScenes.js';
import { ALLEYWAY_CORNER_ENTRIES } from './alleywayCorners.js';
import { countUnsupportedFloatingVoxels } from './streetVoxelEngine.js';

export const PACK_ID = 'pack_c8_living_town_streets_and_squares';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'settlement_layouts';

export const PACK_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'kingdom_greyharbor_south',
  'marches_ironthorn',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'SettlementLayoutPlannerBase',
  'ArchitecturalBuildingBase',
  'PlaceableInteriorFurnishingBase',
]);

export const LIVING_TOWN_STREET_ENTRIES = Object.freeze([
  ...PLAZA_AND_MARKET_SCENE_ENTRIES,
  ...ALLEYWAY_CORNER_ENTRIES,
]);

export const entries = LIVING_TOWN_STREET_ENTRIES;

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: LIVING_TOWN_STREET_ENTRIES,

  async load(scope = null) {
    let disposed = false;
    const instances = Object.freeze(
      LIVING_TOWN_STREET_ENTRIES.map((entry) => entry.createInstance())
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
      entries: LIVING_TOWN_STREET_ENTRIES,
      instances,
      dispose: disposeLoaded,
    });
  },

  dispose() {},
});

export {
  PLAZA_AND_MARKET_SCENE_ENTRIES,
  ALLEYWAY_CORNER_ENTRIES,
  countUnsupportedFloatingVoxels,
};

export default pack;
