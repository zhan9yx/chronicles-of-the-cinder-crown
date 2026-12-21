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
import { applyPhase2Pack } from '../phase2Wire.js';
import * as _w7Ves0 from './standalone/w7_vessel_c2_sea_vessel_emeraldbough_heartwood_trimaran.js';
import * as _w7Ves1 from './standalone/w7_vessel_c2_sea_vessel_greyharbor_lateen_caravel.js';
import * as _w7Ves2 from './standalone/w7_vessel_c2_sea_vessel_ironthorn_icebreaker_longship.js';
import * as _w7Ves3 from './standalone/w7_vessel_c2_sea_vessel_morningstar_royal_square_brig.js';
import * as _w7Ves4 from './standalone/w7_vessel_c2_sea_vessel_river_twin_oar_skiff.js';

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

const _phase2BasePack = Object.freeze({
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

const _PHASE2_OVERRIDES = Object.freeze({
  c2_sea_vessel_emeraldbough_heartwood_trimaran: Object.freeze({ mod: _w7Ves0, vs: 0.0625, span: Object.freeze([113, 243, 288]), bounds: Object.freeze({ min: Object.freeze({ x: -3.5313, y: 0, z: -9 }), max: Object.freeze({ x: 3.5313, y: 15.1875, z: 9 }) }) }),
  c2_sea_vessel_greyharbor_lateen_caravel: Object.freeze({ mod: _w7Ves1, vs: 0.0625, span: Object.freeze([85, 255, 312]), bounds: Object.freeze({ min: Object.freeze({ x: -2.6563, y: 0, z: -9.75 }), max: Object.freeze({ x: 2.6563, y: 15.9375, z: 9.75 }) }) }),
  c2_sea_vessel_ironthorn_icebreaker_longship: Object.freeze({ mod: _w7Ves2, vs: 0.0625, span: Object.freeze([145, 282, 456]), bounds: Object.freeze({ min: Object.freeze({ x: -4.5313, y: 0, z: -14.25 }), max: Object.freeze({ x: 4.5313, y: 17.625, z: 14.25 }) }) }),
  c2_sea_vessel_morningstar_royal_square_brig: Object.freeze({ mod: _w7Ves3, vs: 0.0625, span: Object.freeze([213, 377, 760]), bounds: Object.freeze({ min: Object.freeze({ x: -6.6563, y: 0, z: -21 }), max: Object.freeze({ x: 6.6563, y: 23.5625, z: 26.5 }) }) }),
  c2_sea_vessel_river_twin_oar_skiff: Object.freeze({ mod: _w7Ves4, vs: 0.0625, span: Object.freeze([45, 61, 128]), bounds: Object.freeze({ min: Object.freeze({ x: -1.4063, y: 0, z: -4 }), max: Object.freeze({ x: 1.4063, y: 3.8125, z: 4 }) }) }),
});

export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
