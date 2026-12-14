/**
 * @file src/content/packs/maritime/index.js
 * Track C2-09 Lazy Asset Pack: `pack_c2_maritime_vessels_islands`
 * Domain: `maritime`
 *
 * Exports 14 polymorphic maritime entries:
 *   A. 6 Multicultural Seafaring Vessels (`SeafaringVesselArchetypeBase`, `vessel`)
 *   B. 8 Offshore Islands, Sunken Wrecks & Open-Sea Encounters (`OffshoreIslandAndSeaEncounterBase`, `biome_wonder`)
 */

import { CONTRACT_VERSION } from '../../../contracts/validators.js';
import { NINE_CANONICAL_POLITY_IDS } from './voxelMesher.js';
import {
  CinderMaritimeVesselArchetype,
  VESSEL_ENTRIES,
} from './vessels.js';
import {
  CinderOffshoreSiteArchetype,
  ISLAND_AND_ENCOUNTER_ENTRIES,
} from './islandsAndEncounters.js';

export {
  NINE_CANONICAL_POLITY_IDS,
  CinderMaritimeVesselArchetype,
  VESSEL_ENTRIES,
  CinderOffshoreSiteArchetype,
  ISLAND_AND_ENCOUNTER_ENTRIES,
};

const ALL_ENTRIES = Object.freeze([
  ...VESSEL_ENTRIES,
  ...ISLAND_AND_ENCOUNTER_ENTRIES,
]);

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c2_maritime_vessels_islands',
  packVersion: '1.0.0',
  domain: 'maritime',
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: Object.freeze([
    'SeafaringVesselArchetypeBase',
    'OffshoreIslandAndSeaEncounterBase',
  ]),
  lazyLoadable: true,
  entries: ALL_ENTRIES,

  async load(scope = null) {
    const instances = ALL_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    const disposeLoaded = () => {
      if (disposed) return;
      disposed = true;
    };
    if (scope && typeof scope.onDispose === 'function') {
      scope.onDispose(disposeLoaded);
    }
    return Object.freeze({
      packId: 'pack_c2_maritime_vessels_islands',
      entries: ALL_ENTRIES,
      instances: Object.freeze(instances),
      dispose: disposeLoaded,
    });
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('registerInto requires a WorldContentRegistry instance');
    }
    let count = 0;
    for (const entry of ALL_ENTRIES) {
      const inst = entry.createInstance();
      if (entry.baseClass === 'SeafaringVesselArchetypeBase') {
        registry.registerSeafaringVesselArchetype(inst);
      } else if (entry.baseClass === 'OffshoreIslandAndSeaEncounterBase') {
        registry.registerOffshoreIslandOrSeaEncounter(inst);
      }
      count += 1;
    }
    return count;
  },

  dispose() {},
});

export default pack;
