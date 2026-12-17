/**
 * @file src/content/packs/wardrobe/index.js
 * Track C C2-05 / C5-10 / Voxel V3 Wave 12 Carbon-09 + Wave 13 Carbon-08 Lazy-Loadable Asset Pack:
 * `pack_c2_wardrobe_fashion_dyes`
 * 35 Cross-Civilization & Everyday Adventurer Micro-Voxel Garments (Full-Pack 35/35 V3 Mastercraft:
 * Part 1/2: 17 Six-Polity Fashion Exhibits + Part 2/2: 18 Adventurer & Polity Garments)
 * with Anti-Clipping Layered Shell Clearance, Dual-Channel Dynamic Dyeing,
 * Fixed Hardware Channels, and Orthographic Atlas IconRecipes.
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
  WARDROBE_GARMENT_ENTRIES as RAW_WARDROBE_GARMENT_ENTRIES,
} from './garmentCatalog.js';
import { upgradeWardrobePart1Entry } from './mastercraftPart1.js';
import { upgradeWardrobePart2Entry } from './mastercraftPart2.js';

const PACK_ID = 'pack_c2_wardrobe_fashion_dyes';

let _wardrobeLoadScopeSeq = 0;
let _wardrobeMasterScopeSeq = 0;

function registerScopeCleanup(scope, onRelease, trackMeta) {
  if (!scope || typeof scope !== 'object' || scope.disposed) {
    return null;
  }
  if (typeof scope.onDispose === 'function') {
    const cancel = scope.onDispose(onRelease);
    return typeof cancel === 'function' ? cancel : null;
  }
  if (typeof scope.trackDisposable === 'function') {
    const tracked = scope.trackDisposable(onRelease, trackMeta);
    if (!tracked) return null;
    if (typeof tracked.release === 'function') {
      return () => tracked.release();
    }
    if (typeof tracked.dispose === 'function') {
      return () => tracked.dispose();
    }
  }
  return null;
}

function hardenUpgradedEntryScope(entry) {
  if (!entry || typeof entry.buildVisual !== 'function' || !entry.budgetVariant) {
    return entry;
  }
  const rawBuildVisual = entry.buildVisual.bind(entry);
  return Object.freeze({
    ...entry,
    buildVisual(ctx = {}) {
      const opts = ctx && typeof ctx === 'object' ? ctx : {};
      if (opts.contractBudget || !opts.scope) {
        return rawBuildVisual(opts);
      }
      const rawScope = opts.scope;
      const scope = rawScope && typeof rawScope === 'object' && !rawScope.disposed ? rawScope : null;
      const handle = rawBuildVisual({ ...opts, scope: undefined });
      if (!scope || !handle || typeof handle.dispose !== 'function') {
        return handle;
      }
      const baseDispose = handle.dispose.bind(handle);
      let cancelScope = null;
      let disposed = Boolean(handle.disposed);
      const disposeHandle = () => {
        if (disposed) return;
        disposed = true;
        const stop = cancelScope;
        cancelScope = null;
        try {
          if (typeof stop === 'function' && !scope.disposed) {
            stop();
          }
        } finally {
          baseDispose();
        }
      };
      try {
        _wardrobeMasterScopeSeq += 1;
        const cancel = registerScopeCleanup(
          scope,
          () => {
            cancelScope = null;
            disposeHandle();
          },
          {
            id: `wardrobe_v3_${entry.id}_${_wardrobeMasterScopeSeq}`,
            category: 'mesh',
          }
        );
        if (typeof cancel === 'function' && !disposed) {
          cancelScope = cancel;
        }
      } catch (err) {
        disposed = true;
        baseDispose();
        throw err;
      }
      handle.dispose = disposeHandle;
      return handle;
    },
  });
}

export const WARDROBE_GARMENT_ENTRIES = Object.freeze(
  RAW_WARDROBE_GARMENT_ENTRIES.map((entry) =>
    hardenUpgradedEntryScope(upgradeWardrobePart2Entry(upgradeWardrobePart1Entry(entry)))
  )
);

export {
  WARDROBE_POLITY_IDS,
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
  packId: PACK_ID,
  packVersion: '1.0.0',
  domain: 'wardrobe',
  polityIds: WARDROBE_POLITY_IDS,
  baseClassesUsed: BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: WARDROBE_GARMENT_ENTRIES,

  async load(scope = null) {
    const instances = Object.freeze(
      WARDROBE_GARMENT_ENTRIES.map((entry) => entry.createInstance())
    );
    const activeScope = scope && typeof scope === 'object' && !scope.disposed ? scope : null;
    let disposed = false;
    let cancelScope = null;
    const disposeLoaded = () => {
      if (disposed) return;
      disposed = true;
      const stop = cancelScope;
      cancelScope = null;
      if (typeof stop === 'function' && (!activeScope || !activeScope.disposed)) {
        stop();
      }
    };
    if (activeScope) {
      try {
        _wardrobeLoadScopeSeq += 1;
        const cancel = registerScopeCleanup(
          activeScope,
          () => {
            cancelScope = null;
            disposeLoaded();
          },
          {
            id: `wardrobe_load_${_wardrobeLoadScopeSeq}`,
            category: 'disposable',
          }
        );
        if (typeof cancel === 'function' && !disposed) {
          cancelScope = cancel;
        }
      } catch (err) {
        disposed = true;
        throw err;
      }
    }
    return Object.freeze({
      packId: PACK_ID,
      entries: WARDROBE_GARMENT_ENTRIES,
      instances,
      dispose: disposeLoaded,
      get disposed() {
        return disposed;
      },
    });
  },

  dispose() {},
});

export default pack;
