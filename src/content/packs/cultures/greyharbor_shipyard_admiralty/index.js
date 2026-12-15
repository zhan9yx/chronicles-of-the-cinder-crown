/**
 * @file src/content/packs/cultures/greyharbor_shipyard_admiralty/index.js
 * 灰港皇家干船坞与海事拍卖署文化主题资产包入口（整包十二项七大基类V3精雕全量收官）
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { GREYHARBOR_ADMIRALTY_ENTRIES as RAW_GREYHARBOR_ADMIRALTY_ENTRIES } from './admiraltyEntries.js';
import { DOMAIN_CULTURES, POLITY_GREYHARBOR } from './admiraltyHelpers.js';
import { MASTER, upgradeAdmiraltyEntry } from './admiraltyVoxelMesher.js';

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

export const GREYHARBOR_ADMIRALTY_ENTRIES = Object.freeze(
  RAW_GREYHARBOR_ADMIRALTY_ENTRIES.map((entry) => upgradeAdmiraltyEntry(entry))
);

export const entries = GREYHARBOR_ADMIRALTY_ENTRIES;

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  craftTier: MASTER,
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

export default pack;
