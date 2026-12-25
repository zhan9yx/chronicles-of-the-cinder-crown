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
import { applyPhase2Pack } from '../phase2Wire.js';
import * as _p45Mod0 from './p4s2_deepwater_timber_jetty.js';
import * as _p45Mod1 from './p4s2_octagonal_coastal_lighthouse.js';
import * as _p45Mod2 from './p4s2_roadside_wayfarer_pavilion.js';
import * as _p45Mod3 from './p4s2_stepped_plaza_fountain_obelisk.js';
import * as _p45Mod4 from './p4s2_three_arch_stone_bridge.js';
import * as _p45Mod5 from './p4s2_twin_tower_barbican_gatehouse.js';
import * as _p45Mod6 from './p4s2_coastal_harbor_port.js';
import * as _p45Mod7 from './p4s2_concentric_royal_capital.js';
import * as _p45Mod8 from './p4s2_crossroad_market_town.js';
import * as _p45Mod9 from './p4s2_mountain_bastion_citadel.js';
import * as _p45Mod10 from './p4s2_pastoral_hamlet.js';
import * as _w8aMod0 from './standalone/w8_atomic_c1_settle_polity_astral_order.js';
import * as _w8aMod1 from './standalone/w8_atomic_c1_settle_polity_clockwork_society.js';
import * as _w8aMod2 from './standalone/w8_atomic_c1_settle_polity_copperanvil.js';
import * as _w8aMod3 from './standalone/w8_atomic_c1_settle_polity_emerald_bough.js';
import * as _w8aMod4 from './standalone/w8_atomic_c1_settle_polity_greyharbor_south.js';
import * as _w8aMod5 from './standalone/w8_atomic_c1_settle_polity_ironthorn.js';
import * as _w8aMod6 from './standalone/w8_atomic_c1_settle_polity_mistfen_coven.js';
import * as _w8aMod7 from './standalone/w8_atomic_c1_settle_polity_morningstar.js';
import * as _w8aMod8 from './standalone/w8_atomic_c1_settle_polity_steppe_khanate.js';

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

const _phase2BasePack = Object.freeze({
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

// WorldAssetPolicy routes c1_settle_planner_* to 'layout' (nonphysical), so AssetRoutes forbids descriptor atomicSpec.
const _layoutOnly = (m) => Object.freeze({ ...m, atomicSpec: undefined, default: m.default ? Object.freeze({ ...m.default, atomicSpec: undefined }) : undefined });
const _PHASE2_OVERRIDES = Object.freeze({
  c1_settle_landmark_deepwater_timber_jetty: Object.freeze({ mod: _p45Mod0, vs: 0.1, span: Object.freeze([128, 120, 156]), bounds: Object.freeze({ min: Object.freeze({ x: -5.85, y: 0.0, z: -7.25 }), max: Object.freeze({ x: 5.85, y: 7.9, z: 7.25 }) }) }),
  c1_settle_landmark_octagonal_coastal_lighthouse: Object.freeze({ mod: _p45Mod1, vs: 0.08, span: Object.freeze([176, 216, 124]), bounds: Object.freeze({ min: Object.freeze({ x: -6.72, y: 0.0, z: -4.64 }), max: Object.freeze({ x: 6.72, y: 15.04, z: 4.64 }) }) }),
  c1_settle_landmark_roadside_wayfarer_pavilion: Object.freeze({ mod: _p45Mod2, vs: 0.0625, span: Object.freeze([153, 150, 105]), bounds: Object.freeze({ min: Object.freeze({ x: -4.7813, y: -1.0, z: -3.2813 }), max: Object.freeze({ x: 4.7813, y: 8.375, z: 3.2813 }) }), kineticParts: _p45Mod2.kineticParts, furnishingMeta: _p45Mod2.furnishingMeta }),
  c1_settle_landmark_stepped_plaza_fountain_obelisk: Object.freeze({ mod: _p45Mod3, vs: 0.1, span: Object.freeze([120, 122, 120]), bounds: Object.freeze({ min: Object.freeze({ x: -5.6, y: 0.0, z: -5.6 }), max: Object.freeze({ x: 5.6, y: 11.4, z: 5.6 }) }) }),
  c1_settle_landmark_three_arch_stone_bridge: Object.freeze({ mod: _p45Mod4, vs: 0.1, span: Object.freeze([96, 96, 164]), bounds: Object.freeze({ min: Object.freeze({ x: -4.2, y: 0.0, z: -7.8 }), max: Object.freeze({ x: 4.2, y: 8.0, z: 7.8 }) }) }),
  c1_settle_landmark_twin_tower_barbican_gatehouse: Object.freeze({ mod: _p45Mod5, vs: 0.0625, span: Object.freeze([235, 225, 103]), bounds: Object.freeze({ min: Object.freeze({ x: -7.3438, y: -1.0, z: -3.2188 }), max: Object.freeze({ x: 7.3438, y: 13.0625, z: 3.2188 }) }), kineticParts: _p45Mod5.kineticParts, furnishingMeta: _p45Mod5.furnishingMeta }),
  c1_settle_planner_coastal_harbor_port: Object.freeze({ mod: _layoutOnly(_p45Mod6), vs: 0.0625, span: Object.freeze([180, 148, 144]), bounds: Object.freeze({ min: Object.freeze({ x: -8.6, y: 0.0, z: -6.9 }), max: Object.freeze({ x: 8.6, y: 14.5, z: 6.9 }) }) }),
  c1_settle_planner_concentric_royal_capital: Object.freeze({ mod: _layoutOnly(_p45Mod7), vs: 0.0625, span: Object.freeze([160, 164, 140]), bounds: Object.freeze({ min: Object.freeze({ x: -7.25, y: 0.0, z: -6.45 }), max: Object.freeze({ x: 7.25, y: 14.5, z: 6.45 }) }) }),
  c1_settle_planner_crossroad_market_town: Object.freeze({ mod: _layoutOnly(_p45Mod8), vs: 0.0625, span: Object.freeze([152, 144, 152]), bounds: Object.freeze({ min: Object.freeze({ x: -7.2, y: 0.0, z: -7.2 }), max: Object.freeze({ x: 7.2, y: 13.7, z: 7.2 }) }) }),
  c1_settle_planner_mountain_bastion_citadel: Object.freeze({ mod: _layoutOnly(_p45Mod9), vs: 0.0625, span: Object.freeze([160, 164, 152]), bounds: Object.freeze({ min: Object.freeze({ x: -5.96, y: 0.0, z: -5.64 }), max: Object.freeze({ x: 5.96, y: 12.8, z: 5.64 }) }) }),
  c1_settle_planner_pastoral_hamlet: Object.freeze({ mod: _layoutOnly(_p45Mod10), vs: 0.0625, span: Object.freeze([160, 120, 144]), bounds: Object.freeze({ min: Object.freeze({ x: -7.6, y: 0.0, z: -6.8 }), max: Object.freeze({ x: 7.6, y: 11.2, z: 6.8 }) }) }),
  c1_settle_polity_astral_order: Object.freeze({ mod: _w8aMod0, vs: 0.02, span: Object.freeze([49, 84, 49]), bounds: Object.freeze({ min: Object.freeze({ x: -0.49, y: 0, z: -0.49 }), max: Object.freeze({ x: 0.49, y: 1.68, z: 0.49 }) }) }),
  c1_settle_polity_clockwork_society: Object.freeze({ mod: _w8aMod1, vs: 0.02, span: Object.freeze([75, 91, 29]), bounds: Object.freeze({ min: Object.freeze({ x: -0.75, y: 0, z: -0.29 }), max: Object.freeze({ x: 0.75, y: 1.82, z: 0.29 }) }) }),
  c1_settle_polity_copperanvil: Object.freeze({ mod: _w8aMod2, vs: 0.02, span: Object.freeze([67, 79, 57]), bounds: Object.freeze({ min: Object.freeze({ x: -0.67, y: 0, z: -0.57 }), max: Object.freeze({ x: 0.67, y: 1.58, z: 0.57 }) }) }),
  c1_settle_polity_emerald_bough: Object.freeze({ mod: _w8aMod3, vs: 0.028, span: Object.freeze([54, 73, 34]), bounds: Object.freeze({ min: Object.freeze({ x: -0.756, y: 0, z: -0.476 }), max: Object.freeze({ x: 0.756, y: 2.044, z: 0.476 }) }) }),
  c1_settle_polity_greyharbor_south: Object.freeze({ mod: _w8aMod4, vs: 0.024, span: Object.freeze([60, 64, 40]), bounds: Object.freeze({ min: Object.freeze({ x: -0.72, y: 0, z: -0.48 }), max: Object.freeze({ x: 0.72, y: 1.536, z: 0.48 }) }) }),
  c1_settle_polity_ironthorn: Object.freeze({ mod: _w8aMod5, vs: 0.028, span: Object.freeze([51, 85, 51]), bounds: Object.freeze({ min: Object.freeze({ x: -0.714, y: 0, z: -0.714 }), max: Object.freeze({ x: 0.714, y: 2.38, z: 0.714 }) }) }),
  c1_settle_polity_mistfen_coven: Object.freeze({ mod: _w8aMod6, vs: 0.016, span: Object.freeze([55, 123, 57]), bounds: Object.freeze({ min: Object.freeze({ x: -0.44, y: 0, z: -0.456 }), max: Object.freeze({ x: 0.44, y: 1.968, z: 0.456 }) }) }),
  c1_settle_polity_morningstar: Object.freeze({ mod: _w8aMod7, vs: 0.016, span: Object.freeze([50, 135, 41]), bounds: Object.freeze({ min: Object.freeze({ x: -0.4, y: 0, z: -0.328 }), max: Object.freeze({ x: 0.4, y: 2.16, z: 0.328 }) }) }),
  c1_settle_polity_steppe_khanate: Object.freeze({ mod: _w8aMod8, vs: 0.016, span: Object.freeze([43, 146, 43]), bounds: Object.freeze({ min: Object.freeze({ x: -0.344, y: 0, z: -0.344 }), max: Object.freeze({ x: 0.344, y: 2.336, z: 0.344 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
