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
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './at4_p2_c8_str_alley_clothesline_rack.js';
import * as _p2Mod1 from './at4_p2_c8_str_backalley_crate_pile.js';
import * as _p2Mod2 from './at4_p2_c8_str_dawn_veggie_stalls.js';
import * as _p2Mod3 from './at4_p2_c8_str_firewood_stack_corner.js';
import * as _p2Mod4 from './at4_p2_c8_str_pottery_wicker_stall.js';
import * as _p2Mod5 from './at4_p2_c8_str_sloped_cellar_hatch.js';
import * as _p2Mod6 from './at4_p2_c8_str_used_book_curio_stall.js';
import * as _p3Mod0 from './p3a_flatbread_soup_stall.js';
import * as _p3Mod1 from './p3a_stepped_stone_well.js';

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

const _phase2BasePack = Object.freeze({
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

const _PHASE2_OVERRIDES = Object.freeze({
  c8_str_alley_clothesline_rack: Object.freeze({ mod: _p2Mod0, vs: 0.018, span: Object.freeze([112, 104, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.945, y: 0.0, z: -0.369 }), max: Object.freeze({ x: 0.945, y: 1.728, z: 0.369 }) }) }),
  c8_str_backalley_crate_pile: Object.freeze({ mod: _p2Mod1, vs: 0.017, span: Object.freeze([112, 72, 80]), bounds: Object.freeze({ min: Object.freeze({ x: -0.8925, y: 0.0, z: -0.5695 }), max: Object.freeze({ x: 0.8925, y: 1.173, z: 0.5695 }) }) }),
  c8_str_dawn_veggie_stalls: Object.freeze({ mod: _p2Mod2, vs: 0.018, span: Object.freeze([122, 116, 72]), bounds: Object.freeze({ min: Object.freeze({ x: -1.008, y: 0.0, z: -0.513 }), max: Object.freeze({ x: 1.008, y: 2.034, z: 0.513 }) }) }),
  c8_str_firewood_stack_corner: Object.freeze({ mod: _p2Mod3, vs: 0.018, span: Object.freeze([104, 92, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.873, y: 0.0, z: -0.414 }), max: Object.freeze({ x: 0.873, y: 1.638, z: 0.414 }) }) }),
  c8_str_pottery_wicker_stall: Object.freeze({ mod: _p2Mod4, vs: 0.018, span: Object.freeze([112, 112, 64]), bounds: Object.freeze({ min: Object.freeze({ x: -0.909, y: 0.0, z: -0.486 }), max: Object.freeze({ x: 0.909, y: 1.98, z: 0.486 }) }) }),
  c8_str_sloped_cellar_hatch: Object.freeze({ mod: _p2Mod5, vs: 0.017, span: Object.freeze([112, 54, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -0.8585, y: 0.0, z: -0.7225 }), max: Object.freeze({ x: 0.8585, y: 0.799, z: 0.7225 }) }) }),
  c8_str_used_book_curio_stall: Object.freeze({ mod: _p2Mod6, vs: 0.019, span: Object.freeze([104, 114, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.9405, y: 0.0, z: -0.399 }), max: Object.freeze({ x: 0.9405, y: 2.128, z: 0.399 }) }) }),
  c8_str_flatbread_soup_stall: Object.freeze({ mod: _p3Mod0, vs: 0.02, span: Object.freeze([124, 132, 92]), bounds: Object.freeze({ min: Object.freeze({ x: -1.19, y: 0.0, z: -0.84 }), max: Object.freeze({ x: 1.19, y: 2.56, z: 0.84 }) }), kineticParts: [] }),
  c8_str_stepped_stone_well: Object.freeze({ mod: _p3Mod1, vs: 0.008, span: Object.freeze([120, 112, 120]), bounds: Object.freeze({ min: Object.freeze({ x: -0.46, y: 0.0, z: -0.46 }), max: Object.freeze({ x: 0.46, y: 0.864, z: 0.46 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
