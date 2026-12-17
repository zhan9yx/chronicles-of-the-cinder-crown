/**
 * @file src/content/packs/cultures/steppe_naadam_caravan_bazaar/index.js
 * Track C C4-05 Lazy-Loadable Cultural Asset Pack:
 * `pack_c4_culture_steppe_naadam_caravan_bazaar` (`domain: 'cultures'`, polity: `neutral_steppe_nomad_khanate`)
 * 12 Full-Spectrum Micro-Voxel Assets of the Steppe Naadam Festival, Silk-Road Caravan Bazaar,
 * and Leasable Feltweaver Saddle Workshop.
 *
 * Strict isolation & hygiene compliance:
 * - Relative imports strictly use ../../../../contracts/validators.js and ./ local helpers.
 * - Zero Unicode emoji, zero spaced middle-dot strings, zero raw affinity number leaks.
 * - Zero smooth Three.js primitives (100% stepped micro-voxel greedy quad meshes).
 * - Zero top-level Three.js instantiations (all built lazily inside buildVisual(ctx)).
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  NAADAM_PALETTE,
  countUnsupportedFloatingVoxels,
  eulerToUnitQuat,
} from './naadamVoxelEngine.js';
import { NAADAM_BAZAAR_ENTRIES } from './naadamAssets.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './cul_p2_dried_curd_boortsog_wooden_platter.js';
import * as _p3Mod0 from './p3f_bactrian_wool_camel.js';
import * as _p3Mod1 from './p3a_furn_argal_iron_tea_hearth_brazier.js';

export {
  NAADAM_PALETTE,
  NAADAM_BAZAAR_ENTRIES,
  countUnsupportedFloatingVoxels,
  eulerToUnitQuat,
};

export const PACK_POLITY_IDS = Object.freeze([
  'neutral_steppe_nomad_khanate',
]);

export const BASE_CLASSES_USED = Object.freeze([
  'ArchitecturalMassingAndDecayBase',
  'LeasablePremisesArchetypeBase',
  'PlaceableInteriorFurnishingBase',
  'IsekaiRelicAndGuildArtifactBase',
  'MonsterCulinaryIngredientAndDishBase',
  'NaturalFaunaSizeTierArchetypeBase',
  'QuestChainGraphBase',
]);

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c4_culture_steppe_naadam_caravan_bazaar',
  packVersion: '1.0.0',
  domain: 'cultures',
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: NAADAM_BAZAAR_ENTRIES,

  async load(scope) {
    const instances = Object.freeze(
      NAADAM_BAZAAR_ENTRIES.map((entry) => entry.createInstance())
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
      packId: 'pack_c4_culture_steppe_naadam_caravan_bazaar',
      entries: NAADAM_BAZAAR_ENTRIES,
      instances,
      dispose: disposeLoaded,
    });
  },

  dispose() {},
});

const _PHASE2_OVERRIDES = Object.freeze({
  c4_sk_dish_dried_curd_boortsog_wooden_platter: Object.freeze({ mod: _p2Mod0, vs: 0.006, span: Object.freeze([64, 20, 50]), bounds: Object.freeze({ min: Object.freeze({ x: -0.183, y: 0.0, z: -0.135 }), max: Object.freeze({ x: 0.183, y: 0.09, z: 0.135 }) }) }),
  c4_sk_fauna_bactrian_wool_camel: Object.freeze({ mod: _p3Mod0, creature: true, vs: 0.022, bounds: Object.freeze({ min: Object.freeze({ x: -0.319, y: 0.0, z: -1.276 }), max: Object.freeze({ x: 0.319, y: 1.782, z: 1.276 }) }) }),
  c4_sk_furn_argal_iron_tea_hearth_brazier: Object.freeze({ mod: _p3Mod1, vs: 0.02, span: Object.freeze([100, 120, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -0.87, y: 0.0, z: -0.87 }), max: Object.freeze({ x: 0.87, y: 2.32, z: 0.87 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
