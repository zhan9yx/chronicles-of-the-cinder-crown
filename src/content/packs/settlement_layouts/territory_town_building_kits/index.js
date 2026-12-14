/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/index.js
 * Wave 7 Round C7 Agent 6 Isolated Lazy Asset Pack (Resculpt Wave R4-06 V2 Upgrade):
 * pack_c7_territory_town_building_kits
 * 30 modular territory buildings and Tier 1-to-3 upgrade variants for land purchase,
 * town building, fortification, commerce, and resident recruitment.
 *
 * Strict isolation & hygiene compliance:
 * - Zero Unicode emoji, zero spaced middle-dot strings, zero external IP names, zero Mithril
 * - Zero smooth Three.js primitives (100% stepped micro-voxel greedy quad meshes with V2 Baked AO)
 * - Zero top-level Three.js instantiation
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { MANOR_PRODUCTION_KIT_ENTRIES } from './manorProductionKits.js';
import { DEFENSE_MARKET_HOUSING_KIT_ENTRIES } from './defenseMarketHousingKits.js';
import { countUnsupportedFloatingVoxels } from './townVoxelEngine.js';

export const PACK_ID = 'pack_c7_territory_town_building_kits';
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
  'ArchitecturalComplexBase',
  'SettlementLayoutPlannerBase',
]);

export const TERRITORY_TOWN_KIT_ENTRIES = Object.freeze([
  ...MANOR_PRODUCTION_KIT_ENTRIES,
  ...DEFENSE_MARKET_HOUSING_KIT_ENTRIES,
]);

export const entries = TERRITORY_TOWN_KIT_ENTRIES;

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  craftTier: 'v2_sculpted',
  domain: PACK_DOMAIN,
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: TERRITORY_TOWN_KIT_ENTRIES,

  async load(scope = null) {
    let disposed = false;
    const instances = Object.freeze(
      TERRITORY_TOWN_KIT_ENTRIES.map((entry) => entry.createInstance())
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
      entries: TERRITORY_TOWN_KIT_ENTRIES,
      instances,
      dispose: disposeLoaded,
    });
  },

  dispose() {},
});

export {
  MANOR_PRODUCTION_KIT_ENTRIES,
  DEFENSE_MARKET_HOUSING_KIT_ENTRIES,
  countUnsupportedFloatingVoxels,
};

export default pack;
