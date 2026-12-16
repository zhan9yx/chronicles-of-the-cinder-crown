/**
 * @file src/content/packs/settlement_layouts/index.js
 * Track C1-09 Lazy Asset Pack: `pack_c1_settlement_layouts_landmarks`
 * Domain: `settlement_layouts`
 *
 * Exports 20 polymorphic entries:
 *   A. 9 Polity Nation Archetypes & 3D Heraldic Crest Pillars (`PolityNationArchetype`, `prop`)
 *   B. 5 Urban & Defensive Settlement Layout Planners & Sand-Table Dioramas (`SettlementLayoutPlannerBase`, `complex`)
 *   C. 6 Bridges, Jetty, Lighthouse, Barbican Gatehouse, Wayfarer Pavilion & Plaza Obelisk (`ArchitecturalBuildingBase`, `building`)
 */

import { CONTRACT_VERSION } from '../../../contracts/validators.js';
import {
  NINE_CANONICAL_POLITY_IDS,
  CinderCrownPolityArchetype,
  POLITY_ENTRIES,
  getAllPolityArchetypes,
  resolvePolityArchetype,
} from './polities.js';
import {
  PastoralHamletLayoutPlanner,
  CrossroadMarketTownLayoutPlanner,
  ConcentricRoyalCapitalLayoutPlanner,
  CoastalHarborPortLayoutPlanner,
  MountainBastionCitadelLayoutPlanner,
  PLANNER_ENTRIES,
} from './planners.js';
import {
  InfrastructureLandmarkArchetype,
  LANDMARK_ENTRIES,
  PALACE_BARBICAN_GATE_MONUMENT_SPEC,
  buildPalaceBarbicanGateMonumentSlice,
} from './landmarks.js';

export {
  NINE_CANONICAL_POLITY_IDS,
  CinderCrownPolityArchetype,
  POLITY_ENTRIES,
  getAllPolityArchetypes,
  resolvePolityArchetype,
  PastoralHamletLayoutPlanner,
  CrossroadMarketTownLayoutPlanner,
  ConcentricRoyalCapitalLayoutPlanner,
  CoastalHarborPortLayoutPlanner,
  MountainBastionCitadelLayoutPlanner,
  PLANNER_ENTRIES,
  InfrastructureLandmarkArchetype,
  LANDMARK_ENTRIES,
  PALACE_BARBICAN_GATE_MONUMENT_SPEC,
  buildPalaceBarbicanGateMonumentSlice,
};

const ALL_ENTRIES = Object.freeze([
  ...POLITY_ENTRIES,
  ...PLANNER_ENTRIES,
  ...LANDMARK_ENTRIES,
]);

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c1_settlement_layouts_landmarks',
  packVersion: '1.0.0',
  domain: 'settlement_layouts',
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: Object.freeze([
    'PolityNationArchetype',
    'SettlementLayoutPlannerBase',
    'ArchitecturalBuildingBase',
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
      packId: 'pack_c1_settlement_layouts_landmarks',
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
      if (entry.baseClass === 'PolityNationArchetype') {
        registry.registerPolity(inst);
      } else if (entry.baseClass === 'SettlementLayoutPlannerBase') {
        registry.registerSettlementPlanner(inst);
      } else if (entry.baseClass === 'ArchitecturalBuildingBase') {
        registry.registerBuildingArchetype(inst);
      }
      count += 1;
    }
    return count;
  },

  dispose() {},
});

export default pack;
