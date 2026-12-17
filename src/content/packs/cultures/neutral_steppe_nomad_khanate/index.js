/**
 * @file src/content/packs/cultures/neutral_steppe_nomad_khanate/index.js
 * Track C C3-05 Lazy-Loadable Cultural Asset Pack:
 * `pack_c3_culture_steppe_nomad_khanate` (`domain: 'cultures'`, polity: `neutral_steppe_nomad_khanate`)
 * 12 Full-Category Micro-Voxel Assets of the Steppe Nomad Golden-Tent Khanate.
 *
 * Strict isolation & hygiene compliance:
 * - Relative imports strictly use ../../../../contracts/validators.js and ./ local helpers.
 * - Zero Unicode emoji and zero spaced middle-dot strings.
 * - Zero smooth Three.js primitives (100% stepped micro-voxel greedy quad meshes).
 * - Zero top-level Three.js instantiations (all built lazily inside buildVisual(ctx)).
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  STEPPE_PALETTE,
  countUnsupportedFloatingVoxels,
  eulerToUnitQuat,
} from './steppeVoxelEngine.js';
import { STEPPE_KHANATE_ENTRIES } from './steppeAssets.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './cul_p2_brass_tray_whole_roast_lamb.js';
import * as _p3Mod0 from './p3f_steppe_wild_mustang.js';
import * as _p3Mod1 from './p3w_inst_steppe_two_string_tobshuur.js';
import * as _p3Mod2 from './p3w_wep_turkic_inlaid_cavalry_sabre.js';

export {
  STEPPE_PALETTE,
  STEPPE_KHANATE_ENTRIES,
  countUnsupportedFloatingVoxels,
  eulerToUnitQuat,
};

export const PACK_POLITY_IDS = Object.freeze([
  'neutral_steppe_nomad_khanate',
]);

export const BASE_CLASSES_USED = Object.freeze([
  'ArchitecturalMassingAndDecayBase',
  'PlaceableInteriorFurnishingBase',
  'IsekaiRelicAndGuildArtifactBase',
  'MonsterCulinaryIngredientAndDishBase',
  'NaturalFaunaSizeTierArchetypeBase',
]);

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c3_culture_steppe_nomad_khanate',
  packVersion: '1.0.0',
  domain: 'cultures',
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: STEPPE_KHANATE_ENTRIES,

  async load(scope) {
    const instances = Object.freeze(
      STEPPE_KHANATE_ENTRIES.map((entry) => entry.createInstance())
    );
    let disposed = false;
    const disposeLoaded = () => {
      if (disposed) return;
      disposed = true;
    };
    if (scope && typeof scope.onDispose === 'function') {
      scope.onDispose(disposeLoaded);
    }
    return Object.freeze({
      packId: 'pack_c3_culture_steppe_nomad_khanate',
      entries: STEPPE_KHANATE_ENTRIES,
      instances,
      dispose: disposeLoaded,
    });
  },

  dispose() {},
});

const _PHASE2_OVERRIDES = Object.freeze({
  c3_sk_dish_brass_tray_whole_roast_lamb: Object.freeze({ mod: _p2Mod0, vs: 0.008, span: Object.freeze([96, 36, 62]), bounds: Object.freeze({ min: Object.freeze({ x: -0.344, y: 0.0, z: -0.2 }), max: Object.freeze({ x: 0.344, y: 0.216, z: 0.2 }) }) }),
  c3_sk_fauna_steppe_wild_mustang: Object.freeze({ mod: _p3Mod0, creature: true, vs: 0.018, bounds: Object.freeze({ min: Object.freeze({ x: -0.2178, y: 0.0, z: -0.801 }), max: Object.freeze({ x: 0.2178, y: 1.584, z: 0.801 }) }) }),
  c3_sk_inst_steppe_two_string_tobshuur: Object.freeze({ mod: _p3Mod1, vs: 0.006, span: Object.freeze([46, 142, 22]), bounds: Object.freeze({ min: Object.freeze({ x: -0.117, y: 0.0, z: -0.039 }), max: Object.freeze({ x: 0.117, y: 0.834, z: 0.039 }) }) }),
  c3_sk_wep_turkic_inlaid_cavalry_sabre: Object.freeze({ mod: _p3Mod2, vs: 0.007, span: Object.freeze([48, 152, 20]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1085, y: 0.0, z: -0.0245 }), max: Object.freeze({ x: 0.1085, y: 1.008, z: 0.0245 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
