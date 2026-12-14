/**
 * @file src/content/packs/buildings_civic/index.js
 * Track C C1-05 Lazy-Loadable Asset Pack: pack_c1_buildings_civic_landmarks
 * 12 Royal-Capital and Harbor Specialized Civic and Commercial Micro-Voxel Landmarks.
 *
 * Strict isolation & hygiene compliance:
 * - Zero Unicode emoji, zero spaced middle-dot strings.
 * - Zero smooth Three.js primitives (100% stepped micro-voxel greedy quad meshes).
 * - Zero top-level Three.js instantiations (all geometry/meshes created inside buildVisual(ctx)).
 */

import { CONTRACT_VERSION } from '../../../contracts/validators.js';
import { CIVIC_POLITY_IDS, resolveCivicPolityPalette } from './palettes.js';
import { CIVIC_LANDMARK_ENTRIES } from './civicLandmarks.js';
import { countUnsupportedFloatingVoxels } from './voxelMesher.js';

export {
  CIVIC_POLITY_IDS,
  CIVIC_LANDMARK_ENTRIES,
  resolveCivicPolityPalette,
  countUnsupportedFloatingVoxels,
};

export const BASE_CLASSES_USED = Object.freeze([
  'ArchitecturalBuildingBase',
  'ArchitecturalComplexBase',
  'ArchitecturalMassingAndDecayBase',
]);

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c1_buildings_civic_landmarks',
  packVersion: '1.0.0',
  domain: 'buildings_civic',
  polityIds: CIVIC_POLITY_IDS,
  baseClassesUsed: BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: CIVIC_LANDMARK_ENTRIES,

  async load(scope) {
    const instances = Object.freeze(
      CIVIC_LANDMARK_ENTRIES.map((entry) => entry.createInstance())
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
      packId: 'pack_c1_buildings_civic_landmarks',
      entries: CIVIC_LANDMARK_ENTRIES,
      instances,
      dispose: disposeLoaded,
    });
  },

  dispose() {},
});

export default pack;
