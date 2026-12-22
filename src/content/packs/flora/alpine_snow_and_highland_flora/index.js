/**
 * @file src/content/packs/flora/alpine_snow_and_highland_flora/index.js
 * Wave 8 Track C Round C10 Isolated Lazy Asset Pack:
 * `pack_c10_alpine_snow_and_highland_flora` (`domain: 'flora'`), upgraded 32/32 to V3 Mastercraft.
 *
 * 32 Subarctic Alpine Snowline, Conifer Forest, Tundra Understory, Highland Crag,
 * and Geothermal Hot-Spring Micro-Voxel Assets (`c10_alp_*`):
 * - Group 1 (10): Alpine Snowline Conifers & Wind-Sculpted Pines
 * - Group 2 (12): Cold-Heath Dwarf Shrubs, Permafrost Mosses & Alpine Wildflowers
 * - Group 3 (10): Highland Crags, Icicle Pillars, Dwarven Cairns & Geothermal Hot Springs
 *
 * Strict 4-level relative import isolation & hygiene compliance:
 * - Only imports `../../../../contracts/validators.js` and local `./*.js` modules.
 * - Zero Unicode emoji, zero middle-dot characters, zero external IP names.
 * - Zero smooth Three.js primitives (100% stepped micro-voxel greedy quad meshes).
 * - Zero top-level Three.js instantiation.
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { ALPINE_PALETTE, countUnsupportedFloatingVoxels } from './alpineVoxelEngine.js';
import { CONIFER_AND_SHRUB_ENTRIES as RAW_CONIFER_AND_SHRUB_ENTRIES } from './conifersAndShrubs.js';
import { HIGHLAND_ROCK_AND_SPRING_ENTRIES as RAW_HIGHLAND_ROCK_AND_SPRING_ENTRIES } from './highlandRocksAndSprings.js';
import { upgradeC10AlpineFloraPart1Entry } from './mastercraftPart1.js';
import { upgradeC10AlpineFloraPart2Entry } from './mastercraftPart2.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p3Mod0 from './p3a_frozen_cascade_brook_rock.js';
import * as _p45Mod0 from './p5p_crow_perch_weathered_crag.js';
import * as _p45Mod1 from './p5p_dwarven_boundary_cairn.js';
import * as _p45Mod2 from './p5p_wind_eroded_shale_outcrop.js';
import * as _w7Flr0 from './standalone/w7_flora_c10_alp_creeping_alpine_juniper.js';

import * as _w7bS2Mod0 from './standalone/w7_wonder_c10_alp_blue_ice_crevasse_drift.js';
import * as _w7bS2Mod1 from './standalone/w7_wonder_c10_alp_cliff_welcome_pine.js';
import * as _w7bS2Mod2 from './standalone/w7_wonder_c10_alp_heavy_snow_tower_fir.js';
import * as _w7bS2Mod3 from './standalone/w7_wonder_c10_alp_hoarfrost_jade_white_pine.js';
import * as _w7bS2Mod4 from './standalone/w7_wonder_c10_alp_icicle_draped_pillar.js';
import * as _w7bS2Mod5 from './standalone/w7_wonder_c10_alp_icicle_snag_old_fir.js';
import * as _w7bS2Mod6 from './standalone/w7_wonder_c10_alp_ridge_lightning_pine.js';
import * as _w7bS2Mod7 from './standalone/w7_wonder_c10_alp_rime_silver_spruce.js';
import * as _w7bS2Mod8 from './standalone/w7_wonder_c10_alp_snowcap_ironthorn_cypress.js';
import * as _w7bS2Mod9 from './standalone/w7_wonder_c10_alp_sulfur_warm_mud_spring.js';
import * as _w7bS2Mod10 from './standalone/w7_wonder_c10_alp_twin_trunk_black_pine.js';
import * as _w7bS2Mod11 from './standalone/w7_wonder_c10_alp_wind_twisted_ermans_birch.js';
import * as _w7bS2Mod12 from './standalone/w7_wonder_c10_alp_windbent_slant_larch.js';
import * as _w8aMod0 from './standalone/w8_atomic_c10_alp_red_moss_boulder_pile.js';
import * as _w8aMod1 from './standalone/w8_atomic_c10_alp_snowclad_granite_megalith.js';
function upgradeAlpineEntry(entry) {
  return upgradeC10AlpineFloraPart2Entry(upgradeC10AlpineFloraPart1Entry(entry));
}

const CONIFER_AND_SHRUB_ENTRIES = Object.freeze(
  RAW_CONIFER_AND_SHRUB_ENTRIES.map(upgradeAlpineEntry)
);
const HIGHLAND_ROCK_AND_SPRING_ENTRIES = Object.freeze(
  RAW_HIGHLAND_ROCK_AND_SPRING_ENTRIES.map(upgradeAlpineEntry)
);

export const PACK_ID = 'pack_c10_alpine_snow_and_highland_flora';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'flora';

export const PACK_POLITY_IDS = Object.freeze([
  'polity_ironthorn',
  'polity_copperanvil',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze(['BiomeAndLandformBase']);

export const ALPINE_HIGHLAND_FLORA_ENTRIES = Object.freeze([
  ...CONIFER_AND_SHRUB_ENTRIES,
  ...HIGHLAND_ROCK_AND_SPRING_ENTRIES,
]);

export const entries = ALPINE_HIGHLAND_FLORA_ENTRIES;

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: ALPINE_HIGHLAND_FLORA_ENTRIES,

  async load(scope = null) {
    let disposed = false;
    const instances = Object.freeze(
      ALPINE_HIGHLAND_FLORA_ENTRIES.map((entry) => entry.createInstance())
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
      entries: ALPINE_HIGHLAND_FLORA_ENTRIES,
      instances,
      dispose: disposeLoaded,
    });
  },

  dispose() {},
});

export {
  ALPINE_PALETTE,
  CONIFER_AND_SHRUB_ENTRIES,
  HIGHLAND_ROCK_AND_SPRING_ENTRIES,
  countUnsupportedFloatingVoxels,
};

const _PHASE2_OVERRIDES = Object.freeze({
  c10_alp_frozen_cascade_brook_rock: Object.freeze({ mod: _p3Mod0, vs: 0.0075, span: Object.freeze([114, 72, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -0.405, y: 0.0, z: -0.36 }), max: Object.freeze({ x: 0.405, y: 0.5175, z: 0.36 }) }), kineticParts: [] }),
  c10_alp_crow_perch_weathered_crag: Object.freeze({ mod: _p45Mod0, vs: 0.025, span: Object.freeze([78, 86, 72]), bounds: Object.freeze({ min: Object.freeze({ x: -0.8125, y: 0.0, z: -0.625 }), max: Object.freeze({ x: 0.8125, y: 1.975, z: 0.625 }) }) }),
  c10_alp_dwarven_boundary_cairn: Object.freeze({ mod: _p45Mod1, vs: 0.016, span: Object.freeze([84, 128, 84]), bounds: Object.freeze({ min: Object.freeze({ x: -0.512, y: 0.0, z: -0.512 }), max: Object.freeze({ x: 0.512, y: 1.584, z: 0.512 }) }) }),
  c10_alp_wind_eroded_shale_outcrop: Object.freeze({ mod: _p45Mod2, vs: 0.025, span: Object.freeze([88, 88, 76]), bounds: Object.freeze({ min: Object.freeze({ x: -0.9375, y: 0.0, z: -0.7625 }), max: Object.freeze({ x: 0.9375, y: 1.675, z: 0.7625 }) }) }),
  c10_alp_creeping_alpine_juniper: Object.freeze({ mod: _w7Flr0, vs: 0.05, span: Object.freeze([84, 43, 61]), bounds: Object.freeze({ min: Object.freeze({ x: -2.1, y: 0, z: -1.525 }), max: Object.freeze({ x: 2.1, y: 2.15, z: 1.525 }) }) }),
  c10_alp_blue_ice_crevasse_drift: Object.freeze({ mod: _w7bS2Mod0, vs: 0.05, span: Object.freeze([78, 52, 76]), bounds: Object.freeze({ min: Object.freeze({ x: -1.95, y: 0, z: -1.9 }), max: Object.freeze({ x: 1.95, y: 2.6, z: 1.9 }) }) }),
  c10_alp_cliff_welcome_pine: Object.freeze({ mod: _w7bS2Mod1, vs: 0.05, span: Object.freeze([85, 99, 65]), bounds: Object.freeze({ min: Object.freeze({ x: -2.125, y: 0, z: -1.625 }), max: Object.freeze({ x: 2.125, y: 4.95, z: 1.625 }) }) }),
  c10_alp_heavy_snow_tower_fir: Object.freeze({ mod: _w7bS2Mod2, vs: 0.05, span: Object.freeze([76, 145, 77]), bounds: Object.freeze({ min: Object.freeze({ x: -1.9, y: 0, z: -1.925 }), max: Object.freeze({ x: 1.9, y: 7.25, z: 1.925 }) }) }),
  c10_alp_hoarfrost_jade_white_pine: Object.freeze({ mod: _w7bS2Mod3, vs: 0.05, span: Object.freeze([89, 106, 77]), bounds: Object.freeze({ min: Object.freeze({ x: -2.225, y: 0, z: -1.925 }), max: Object.freeze({ x: 2.225, y: 5.3, z: 1.925 }) }) }),
  c10_alp_icicle_draped_pillar: Object.freeze({ mod: _w7bS2Mod4, vs: 0.05, span: Object.freeze([73, 129, 74]), bounds: Object.freeze({ min: Object.freeze({ x: -1.825, y: 0, z: -1.85 }), max: Object.freeze({ x: 1.825, y: 6.45, z: 1.85 }) }) }),
  c10_alp_icicle_snag_old_fir: Object.freeze({ mod: _w7bS2Mod5, vs: 0.05, span: Object.freeze([90, 98, 88]), bounds: Object.freeze({ min: Object.freeze({ x: -2.25, y: 0, z: -2.2 }), max: Object.freeze({ x: 2.25, y: 4.9, z: 2.2 }) }) }),
  c10_alp_ridge_lightning_pine: Object.freeze({ mod: _w7bS2Mod6, vs: 0.05, span: Object.freeze([103, 106, 82]), bounds: Object.freeze({ min: Object.freeze({ x: -2.575, y: 0, z: -2.05 }), max: Object.freeze({ x: 2.575, y: 5.3, z: 2.05 }) }) }),
  c10_alp_rime_silver_spruce: Object.freeze({ mod: _w7bS2Mod7, vs: 0.05, span: Object.freeze([91, 124, 91]), bounds: Object.freeze({ min: Object.freeze({ x: -2.275, y: 0, z: -2.275 }), max: Object.freeze({ x: 2.275, y: 6.2, z: 2.275 }) }) }),
  c10_alp_snowcap_ironthorn_cypress: Object.freeze({ mod: _w7bS2Mod8, vs: 0.05, span: Object.freeze([91, 118, 90]), bounds: Object.freeze({ min: Object.freeze({ x: -2.275, y: 0, z: -2.25 }), max: Object.freeze({ x: 2.275, y: 5.9, z: 2.25 }) }) }),
  c10_alp_sulfur_warm_mud_spring: Object.freeze({ mod: _w7bS2Mod9, vs: 0.05, span: Object.freeze([135, 34, 127]), bounds: Object.freeze({ min: Object.freeze({ x: -3.375, y: 0, z: -3.175 }), max: Object.freeze({ x: 3.375, y: 1.7, z: 3.175 }) }) }),
  c10_alp_twin_trunk_black_pine: Object.freeze({ mod: _w7bS2Mod10, vs: 0.05, span: Object.freeze([110, 162, 111]), bounds: Object.freeze({ min: Object.freeze({ x: -2.75, y: 0, z: -2.775 }), max: Object.freeze({ x: 2.75, y: 8.1, z: 2.775 }) }) }),
  c10_alp_wind_twisted_ermans_birch: Object.freeze({ mod: _w7bS2Mod11, vs: 0.05, span: Object.freeze([114, 139, 100]), bounds: Object.freeze({ min: Object.freeze({ x: -2.85, y: 0, z: -2.5 }), max: Object.freeze({ x: 2.85, y: 6.95, z: 2.5 }) }) }),
  c10_alp_windbent_slant_larch: Object.freeze({ mod: _w7bS2Mod12, vs: 0.05, span: Object.freeze([113, 120, 109]), bounds: Object.freeze({ min: Object.freeze({ x: -2.825, y: 0, z: -2.725 }), max: Object.freeze({ x: 2.825, y: 6, z: 2.725 }) }) }),
  c10_alp_red_moss_boulder_pile: Object.freeze({ mod: _w8aMod0, vs: 0.02, span: Object.freeze([77, 46, 67]), bounds: Object.freeze({ min: Object.freeze({ x: -0.77, y: 0, z: -0.67 }), max: Object.freeze({ x: 0.77, y: 0.92, z: 0.67 }) }) }),
  c10_alp_snowclad_granite_megalith: Object.freeze({ mod: _w8aMod1, vs: 0.02, span: Object.freeze([59, 134, 51]), bounds: Object.freeze({ min: Object.freeze({ x: -0.59, y: 0, z: -0.51 }), max: Object.freeze({ x: 0.59, y: 2.68, z: 0.51 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
