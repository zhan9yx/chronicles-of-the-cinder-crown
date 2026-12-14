/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/index.js
 * Wave 8 Track C Round C10 Isolated Lazy Asset Pack:
 * `pack_c10_ancient_ruins_and_shrines` (`domain: 'biomes'`)
 *
 * 32 Ancient Architectural Ruins, Broken Colonnades, Summit Observatories,
 * Colossus Guardians, and Folk Roadside Shrines (`c10_run_*`):
 * - Group 1 (12): Ancient Architectural Ruins & Broken Pillar Arrays
 * - Group 2 (10): Summit Observatories, Ancient Works & Colossus Guardians
 * - Group 3 (10): Folk Roadside Shrines, Prayer Pavilions & Pilgrimage Relics
 *
 * Strict 4-level relative import isolation & hygiene compliance:
 * - Only imports `../../../../contracts/validators.js` and local `./*.js` modules.
 * - Zero Unicode emoji, zero middle-dot characters, zero Mithril, zero external IP names.
 * - Zero smooth Three.js primitives (100% stepped micro-voxel greedy quad meshes).
 * - Zero top-level Three.js instantiation.
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { RUIN_PALETTE, countUnsupportedFloatingVoxels } from './ruinVoxelEngine.js';
import { ANCIENT_RUIN_AND_COLONNADE_ENTRIES } from './ancientRuinsAndColonnades.js';
import { COLOSSI_OBSERVATORY_AND_SHRINE_ENTRIES } from './colossiObservatoriesAndShrines.js';

export const PACK_ID = 'pack_c10_ancient_ruins_and_shrines';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'biomes';

export const PACK_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'concord_emerald_bough',
  'commonwealth_copperanvil',
  'marches_ironthorn',
  'kingdom_greyharbor_south',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'BiomeAndLandformBase',
  'ArchitecturalMassingAndDecayBase',
  'IsekaiRelicAndGuildArtifactBase',
]);

export const ANCIENT_RUINS_AND_SHRINES_ENTRIES = Object.freeze([
  ...ANCIENT_RUIN_AND_COLONNADE_ENTRIES,
  ...COLOSSI_OBSERVATORY_AND_SHRINE_ENTRIES,
]);

export const entries = ANCIENT_RUINS_AND_SHRINES_ENTRIES;

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: ANCIENT_RUINS_AND_SHRINES_ENTRIES,

  async load(scope = null) {
    let disposed = false;
    const instances = Object.freeze(
      ANCIENT_RUINS_AND_SHRINES_ENTRIES.map((entry) => entry.createInstance())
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
      entries: ANCIENT_RUINS_AND_SHRINES_ENTRIES,
      instances,
      dispose: disposeLoaded,
    });
  },

  dispose() {},
});

export {
  RUIN_PALETTE,
  ANCIENT_RUIN_AND_COLONNADE_ENTRIES,
  COLOSSI_OBSERVATORY_AND_SHRINE_ENTRIES,
  countUnsupportedFloatingVoxels,
};

export default pack;
