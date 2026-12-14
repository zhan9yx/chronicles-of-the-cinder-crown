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

export const pack = Object.freeze({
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

export default pack;
