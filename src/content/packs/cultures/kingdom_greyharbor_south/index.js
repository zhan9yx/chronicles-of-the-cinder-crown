/**
 * @file src/content/packs/cultures/kingdom_greyharbor_south/index.js
 * 灰港南洋自由海商同盟文化主题资产包入口（整包十二项V3精雕全量收口）
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { GREYHARBOR_CULTURE_ENTRIES as RAW_GREYHARBOR_CULTURE_ENTRIES } from './greyharborEntries.js';
import {
  PACK_DOMAIN_CULTURES,
  POLITY_GREYHARBOR_SOUTH,
} from './greyharborHelpers.js';
import {
  MASTER,
  upgradeGreyharborEntry,
} from './greyharborVoxelMesher.js';

export const PACK_ID = 'pack_c3_culture_greyharbor_south';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = PACK_DOMAIN_CULTURES;

export const PACK_POLITY_IDS = Object.freeze([
  POLITY_GREYHARBOR_SOUTH,
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'ArchitecturalMassingAndDecayBase',
  'PlaceableInteriorFurnishingBase',
  'IsekaiRelicAndGuildArtifactBase',
  'MonsterCulinaryIngredientAndDishBase',
  'SeafaringVesselArchetypeBase',
]);

export const GREYHARBOR_CULTURE_ENTRIES = Object.freeze(
  RAW_GREYHARBOR_CULTURE_ENTRIES.map((entry) => upgradeGreyharborEntry(entry))
);

export const entries = GREYHARBOR_CULTURE_ENTRIES;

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
