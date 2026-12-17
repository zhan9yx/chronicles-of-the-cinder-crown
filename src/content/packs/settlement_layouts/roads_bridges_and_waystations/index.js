/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/index.js
 * Wave 8 Track C Round C10 — Subagent 6/10 (`pack_c10_roads_bridges_and_waystations`):
 * 32 Countryside & Highway Road Networks, Stream Bridges, Boardwalks, Waymarkers,
 * Roadside Tea Sheds, Caravan Campfire Laagers, Aqueducts, and Waterwheel Micro-Scenes.
 *
 * Strict isolation & hygiene:
 * - 4-level relative imports ONLY to PolymorphicBaseClasses.js and validators.js
 * - Zero Unicode emoji, zero middle-dots, zero external IP names, zero Mithril
 * - Zero smooth Three.js primitives (`usesSmoothPrimitives === false`)
 * - Zero top-level Three.js instantiations
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { BRIDGES_AND_ROADWAYS_ENTRIES as RAW_BRIDGES_AND_ROADWAYS_ENTRIES } from './bridgesAndRoadways.js';
import { WAYSTATIONS_AND_WATERWORKS_ENTRIES as RAW_WAYSTATIONS_AND_WATERWORKS_ENTRIES } from './waystationsAndWaterworks.js';
import { upgradePart1RoadwayEntry } from './mastercraftPart1.js';
import { upgradePart2RoadwayEntry } from './mastercraftPart2.js';
import { pruneAndCountFloatingRoadVoxels } from './roadWaystationVoxelEngine.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './cul_p2_peddler_awning_pack_stall.js';
import * as _p3Mod0 from './p3a_field_diversion_sluice.js';
import * as _p3Mod1 from './p3a_mountain_windbreak_hearth.js';

export const PACK_ID = 'pack_c10_roads_bridges_and_waystations';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'settlement_layouts';

export const NINE_CANONICAL_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
  'neutral_steppe_nomad_khanate',
  'kingdom_greyharbor_south',
  'neutral_astral_monastic_order',
  'neutral_mistfen_apothecary_coven',
  'neutral_clockwork_relic_expedition',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'SettlementLayoutPlannerBase',
  'ArchitecturalBuildingBase',
  'IsekaiRelicAndGuildArtifactBase',
]);

export const BRIDGES_AND_ROADWAYS_ENTRIES = Object.freeze(
  RAW_BRIDGES_AND_ROADWAYS_ENTRIES.map(upgradePart1RoadwayEntry).map(upgradePart2RoadwayEntry)
);
export const WAYSTATIONS_AND_WATERWORKS_ENTRIES = Object.freeze(
  RAW_WAYSTATIONS_AND_WATERWORKS_ENTRIES.map(upgradePart1RoadwayEntry).map(upgradePart2RoadwayEntry)
);

export const ROADS_BRIDGES_WAYSTATIONS_ENTRIES = Object.freeze([
  ...BRIDGES_AND_ROADWAYS_ENTRIES,
  ...WAYSTATIONS_AND_WATERWORKS_ENTRIES,
]);

export const entries = ROADS_BRIDGES_WAYSTATIONS_ENTRIES;

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: ROADS_BRIDGES_WAYSTATIONS_ENTRIES,

  async load(scope = null) {
    let disposed = false;
    const instances = Object.freeze(
      ROADS_BRIDGES_WAYSTATIONS_ENTRIES.map((entry) => entry.createInstance())
    );
    const disposeLoaded = () => {
      if (disposed) return;
      disposed = true;
    };
    if (scope && typeof scope.onDispose === 'function' && !scope.disposed) {
      scope.onDispose(disposeLoaded);
    }
    return Object.freeze({
      packId: PACK_ID,
      entries: ROADS_BRIDGES_WAYSTATIONS_ENTRIES,
      instances,
      get disposed() {
        return disposed;
      },
      dispose: disposeLoaded,
    });
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('Target WorldContentRegistry instance is required');
    }
    let count = 0;
    for (const entry of ROADS_BRIDGES_WAYSTATIONS_ENTRIES) {
      const inst = entry.createInstance();
      if (entry.baseClass === 'SettlementLayoutPlannerBase') {
        registry.registerSettlementPlanner(inst);
      } else if (entry.baseClass === 'ArchitecturalBuildingBase') {
        registry.registerBuildingArchetype(inst);
      } else {
        registry.registerIsekaiRelicOrArtifact(inst);
      }
      count += 1;
    }
    return count;
  },

  dispose() {},
});

export {
  pruneAndCountFloatingRoadVoxels,
};

const _PHASE2_OVERRIDES = Object.freeze({
  c10_rdw_peddler_awning_pack_stall: Object.freeze({ mod: _p2Mod0, vs: 0.016, span: Object.freeze([84, 110, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.648, y: 0.0, z: -0.328 }), max: Object.freeze({ x: 0.648, y: 1.68, z: 0.328 }) }) }),
  c10_rdw_field_diversion_sluice: Object.freeze({ mod: _p3Mod0, vs: 0.008, span: Object.freeze([116, 96, 100]), bounds: Object.freeze({ min: Object.freeze({ x: -0.448, y: 0.0, z: -0.384 }), max: Object.freeze({ x: 0.448, y: 0.752, z: 0.384 }) }), kineticParts: [] }),
  c10_rdw_mountain_windbreak_hearth: Object.freeze({ mod: _p3Mod1, vs: 0.008, span: Object.freeze([128, 96, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -0.48, y: 0.0, z: -0.384 }), max: Object.freeze({ x: 0.48, y: 0.736, z: 0.384 }) }), kineticParts: [] }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
