/**
 * @file src/content/packs/buildings_civic/index.js
 * Track C C1-05 + Round C5-07 + V3.2 W01 Carbon-02 Lazy-Loadable Asset Pack: pack_c1_buildings_civic_landmarks
 * 20 Royal-Capital, Harbor, Fortification, and Urban Streetscape Civic Micro-Voxel Buildings:
 * - 12 preserved `c1_civic_*` civic/commercial landmarks upgraded with 10-layer facade relief
 * - 8 new `c5_civ_*` city defense and streetscape civic facilities
 *
 * Strict isolation & hygiene compliance:
 * - Zero Unicode emoji, zero spaced middle-dot strings.
 * - Zero smooth Three.js primitives (100% stepped micro-voxel greedy quad meshes).
 * - Zero top-level Three.js instantiations (all geometry/meshes created inside buildVisual(ctx)).
 */

import { CONTRACT_VERSION } from '../../../contracts/validators.js';
import { CIVIC_POLITY_IDS, resolveCivicPolityPalette } from './palettes.js';
import { CIVIC_ORIGINAL_LANDMARK_ENTRIES } from './civicLandmarks.js';
import { CIVIC_STREET_FACILITY_ENTRIES } from './civicStreetFacilities.js';
import { countUnsupportedFloatingVoxels, computeFacadeReliefStats } from './voxelMesher.js';
import {
  TWIN_BELFRY_SANCTUARY_MONUMENT_SPEC,
  buildTwinBelfrySanctuaryMonumentSlice,
} from './mastercraftPart1.js';

export const CIVIC_LANDMARK_ENTRIES = Object.freeze([
  ...CIVIC_ORIGINAL_LANDMARK_ENTRIES,
  ...CIVIC_STREET_FACILITY_ENTRIES,
]);

export {
  CIVIC_POLITY_IDS,
  CIVIC_ORIGINAL_LANDMARK_ENTRIES,
  CIVIC_STREET_FACILITY_ENTRIES,
  TWIN_BELFRY_SANCTUARY_MONUMENT_SPEC,
  buildTwinBelfrySanctuaryMonumentSlice,
  resolveCivicPolityPalette,
  countUnsupportedFloatingVoxels,
  computeFacadeReliefStats,
};

export const BASE_CLASSES_USED = Object.freeze([
  'ArchitecturalBuildingBase',
  'ArchitecturalComplexBase',
  'ArchitecturalMassingAndDecayBase',
]);

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c1_buildings_civic_landmarks',
  packVersion: '1.1.0',
  craftTier: 'v3_mastercraft',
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
