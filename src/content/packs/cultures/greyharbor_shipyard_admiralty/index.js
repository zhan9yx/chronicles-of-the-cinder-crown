/**
 * @file src/content/packs/cultures/greyharbor_shipyard_admiralty/index.js
 * Track C C4-06 Isolated Cultural Theme Asset Pack:
 * pack_c4_culture_greyharbor_shipyard_admiralty (Greyharbor South Royal Drydock,
 * Maritime Prize Auction Rotunda, Armed Merchant Brigantine & Scarlet Macaw — 12 assets).
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { GREYHARBOR_ADMIRALTY_ENTRIES } from './admiraltyEntries.js';
import { DOMAIN_CULTURES, POLITY_GREYHARBOR } from './admiraltyHelpers.js';

export const PACK_ID = 'pack_c4_culture_greyharbor_shipyard_admiralty';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = DOMAIN_CULTURES;

export const PACK_POLITY_IDS = Object.freeze([
  POLITY_GREYHARBOR,
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'ArchitecturalMassingAndDecayBase',
  'ArchitecturalBuildingBase',
  'PlaceableInteriorFurnishingBase',
  'IsekaiRelicAndGuildArtifactBase',
  'MonsterCulinaryIngredientAndDishBase',
  'SeafaringVesselArchetypeBase',
  'TameablePetArchetypeBase',
]);

export const entries = GREYHARBOR_ADMIRALTY_ENTRIES;

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries,
  async load(scope) {
    let disposed = false;
    const instances = Object.freeze(entries.map((entry) => entry.createInstance()));
    const dispose = () => {
      if (disposed) return;
      disposed = true;
    };
    if (scope && typeof scope.onDispose === 'function') {
      scope.onDispose(dispose);
    }
    return Object.freeze({
      packId: PACK_ID,
      entries,
      instances,
      dispose,
    });
  },
  dispose() {},
});

export { GREYHARBOR_ADMIRALTY_ENTRIES };

export default pack;
