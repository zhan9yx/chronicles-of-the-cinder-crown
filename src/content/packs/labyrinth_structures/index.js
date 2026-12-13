/**
 * @file src/content/packs/labyrinth_structures/index.js
 * Track C C1-06 Isolated Polymorphic Asset Pack:
 * pack_c1_labyrinth_structures_enclaves (8 enterable subterranean dwellings +
 * 4 sparse subterranean native faction enclaves = 12 micro-voxel assets).
 */

import { CONTRACT_VERSION } from '../../../contracts/validators.js';
import { LABYRINTH_INHABITED_STRUCTURE_ENTRIES } from './inhabitedStructures.js';
import { SUBTERRANEAN_SPARSE_ENCLAVE_ENTRIES } from './sparseEnclaves.js';

export const PACK_ID = 'pack_c1_labyrinth_structures_enclaves';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'labyrinth_structures';

export const PACK_POLITY_IDS = Object.freeze([
  'commonwealth_copperanvil',
  'neutral_mistfen_apothecary_coven',
  'kingdom_morningstar',
  'marches_ironthorn',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'LabyrinthInhabitedStructureBase',
  'SubterraneanSparseEnclaveBase',
]);

export const entries = Object.freeze([
  ...LABYRINTH_INHABITED_STRUCTURE_ENTRIES,
  ...SUBTERRANEAN_SPARSE_ENCLAVE_ENTRIES,
]);

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries,
  async load(scope) {
    let disposed = false;
    const instances = Object.freeze(
      entries.map((entry) => entry.createInstance())
    );
    const dispose = () => {
      if (disposed) return;
      disposed = true;
    };
    if (scope && typeof scope.onDispose === 'function') {
      scope.onDispose(dispose);
    }
    return Object.freeze({
      packId: PACK_ID,
      entries,
      instances,
      dispose,
    });
  },
  dispose() {},
});

export {
  LABYRINTH_INHABITED_STRUCTURE_ENTRIES,
  SUBTERRANEAN_SPARSE_ENCLAVE_ENTRIES,
};

export default pack;
