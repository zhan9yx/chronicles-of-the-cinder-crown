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

export const pack = Object.freeze({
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

export default pack;
