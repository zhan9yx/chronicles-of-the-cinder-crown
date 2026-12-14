/**
 * @file src/content/packs/wardrobe/index.js
 * Track C C2-05 / C5-10 Lazy-Loadable Asset Pack: pack_c2_wardrobe_fashion_dyes
 * 35 Cross-Civilization & Everyday Adventurer Micro-Voxel Garments
 * (7 FASHION_SLOTS x 5 Balanced Outfits) with Anti-Clipping Layered Shell Clearance,
 * Dual-Channel Dynamic Dyeing, Fixed Hardware Channels, and Orthographic Atlas IconRecipes.
 *
 * Strict isolation & hygiene compliance:
 * - Zero Unicode emoji and zero spaced middle-dot strings.
 * - Zero smooth Three.js primitives (100% stepped micro-voxel greedy quad meshes).
 * - Zero top-level Three.js instantiations (all built lazily inside buildVisual(ctx)).
 */

import { CONTRACT_VERSION } from '../../../contracts/validators.js';
import {
  SHELL_OFFSET_BY_LAYER,
  SHELL_LAYER_BANDS,
  WARDROBE_SHARED_MATERIAL_KEYS,
  parseDyeHex,
  resolveSpecShellOffset,
} from './garmentVoxelMesher.js';
import {
  WARDROBE_POLITY_IDS,
  WARDROBE_GARMENT_ENTRIES,
} from './garmentCatalog.js';

export {
  WARDROBE_POLITY_IDS,
  WARDROBE_GARMENT_ENTRIES,
  SHELL_OFFSET_BY_LAYER,
  SHELL_LAYER_BANDS,
  WARDROBE_SHARED_MATERIAL_KEYS,
  parseDyeHex,
  resolveSpecShellOffset,
};

export const BASE_CLASSES_USED = Object.freeze([
  'IsekaiRelicAndGuildArtifactBase',
]);

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c2_wardrobe_fashion_dyes',
  packVersion: '1.0.0',
  domain: 'wardrobe',
  polityIds: WARDROBE_POLITY_IDS,
  baseClassesUsed: BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: WARDROBE_GARMENT_ENTRIES,

  async load(scope) {
    const instances = Object.freeze(
      WARDROBE_GARMENT_ENTRIES.map((entry) => entry.createInstance())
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
      packId: 'pack_c2_wardrobe_fashion_dyes',
      entries: WARDROBE_GARMENT_ENTRIES,
      instances,
      dispose: disposeLoaded,
    });
  },

  dispose() {},
});

export default pack;
