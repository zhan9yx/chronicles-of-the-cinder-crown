/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/index.js
 * Wave 8 Track C Round C9 Isolated Lazy Asset Pack:
 * `pack_c9_grand_capital_core_plazas` (`domain: 'buildings_civic'`)
 *
 * 24 Handcrafted Monumental Grand Capital Core Plaza Architectural Kits (6 per Capital):
 * 1. Dawncrest Royal Capital (`capital_morningstar_dawncrest`, `polity_morningstar`, 6 kits)
 * 2. Whitebirch Sylvan Capital (`capital_emeraldbough_whitebirch`, `polity_emeraldbough`, 6 kits)
 * 3. Ironvein Royal Hold (`capital_copperanvil_ironvein`, `polity_copperanvil`, 6 kits)
 * 4. Frostgate Citadel (`capital_ironthorn_frostgate`, `polity_ironthorn`, 6 kits)
 *
 * Strict isolation & hygiene compliance:
 * - Zero Unicode emoji, zero middle-dot characters, zero Mithril (uses Veinsilver), zero external IP.
 * - Zero smooth Three.js primitives (100% stepped micro-voxel greedy quad meshes).
 * - Zero top-level Three.js instantiation.
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { CAPITAL_HUB_CONFIGS, CAPITAL_PALETTES } from './capitalPalettesAndHubSpecs.js';
import { countUnsupportedFloatingVoxels } from './capitalVoxelEngine.js';
import { DAWNCREST_AND_WHITEBIRCH_ENTRIES } from './dawncrestAndWhitebirchPlazas.js';
import { IRONVEIN_AND_FROSTGATE_ENTRIES } from './ironveinAndFrostgatePlazas.js';

export const PACK_ID = 'pack_c9_grand_capital_core_plazas';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'buildings_civic';

export const PACK_POLITY_IDS = Object.freeze([
  'polity_morningstar',
  'polity_emeraldbough',
  'polity_copperanvil',
  'polity_ironthorn',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'ArchitecturalComplexBase',
  'ArchitecturalBuildingBase',
  'ArchitecturalMassingAndDecayBase',
]);

export const GRAND_CAPITAL_PLAZA_ENTRIES = Object.freeze([
  ...DAWNCREST_AND_WHITEBIRCH_ENTRIES,
  ...IRONVEIN_AND_FROSTGATE_ENTRIES,
]);

export const entries = GRAND_CAPITAL_PLAZA_ENTRIES;

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: GRAND_CAPITAL_PLAZA_ENTRIES,

  async load(scope = null) {
    let disposed = false;
    const instances = Object.freeze(
      GRAND_CAPITAL_PLAZA_ENTRIES.map((entry) => entry.createInstance())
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
      entries: GRAND_CAPITAL_PLAZA_ENTRIES,
      instances,
      dispose: disposeLoaded,
    });
  },

  dispose() {},
});

export {
  CAPITAL_HUB_CONFIGS,
  CAPITAL_PALETTES,
  DAWNCREST_AND_WHITEBIRCH_ENTRIES,
  IRONVEIN_AND_FROSTGATE_ENTRIES,
  countUnsupportedFloatingVoxels,
};

export default pack;
