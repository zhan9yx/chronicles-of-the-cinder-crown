/**
 * @file src/content/packs/wardrobe/wave15c_v2/wire.js
 * Lazy zero-eager-build override helper for Wave-15C modular v2 garments (33 items).
 * Preserves host pack identity, contractVersion, baseClass, i18n keys, and lazy chunking.
 * Zero `three` imports. Zero eager `build()` calls.
 */

const FORWARDED_META_KEYS = Object.freeze([
  'schemaVersion',
  'hostSlot',
  'slot',
  'mountSlots',
  'isPaired',
  'layer',
  'layerToken',
  'shellOffsetMeters',
  'clearanceM',
  'optTier',
  'hasSplitSkirt',
  'hasDynamicCloth',
  'voxelSizeMeters',
  'materialId',
  'compatibleRigProfiles',
  'requiredBones',
  'requiredSockets',
  'coverageMask',
  'preserveMask',
  'declaredOpenings',
  'paletteSlots',
  'expectedConnectedComponents',
  'clothParts',
  'hairCoexistence',
]);

export function wireWave15cGarment(entry, mod) {
  if (!entry || !mod) return entry;
  const desc = mod.ASSET_ENTRY || mod.GARMENT_DESCRIPTOR || mod.default?.ASSET_ENTRY || null;
  const builder =
    typeof mod.buildVisual === 'function'
      ? mod.buildVisual
      : typeof mod.build === 'function'
        ? mod.build
        : typeof mod.default?.buildVisual === 'function'
          ? mod.default.buildVisual
          : typeof mod.default?.build === 'function'
            ? mod.default.build
            : null;
  if (!desc || !builder) return entry;

  const forwarded = {};
  for (const key of FORWARDED_META_KEYS) {
    if (Object.prototype.hasOwnProperty.call(desc, key) && desc[key] !== undefined) {
      forwarded[key] = desc[key];
    }
  }

  const prevGarmentMeta =
    entry.garmentMeta && typeof entry.garmentMeta === 'object' ? entry.garmentMeta : {};
  const garmentMeta = Object.freeze({
    ...prevGarmentMeta,
    ...desc,
    // Preserve host pack's canonical FASHION_SLOTS slot for validate-asset-packs
    // while top-level `hostSlot` & `mountSlots` expose the modular v2 slot cleanly.
    ...(prevGarmentMeta.slot ? { slot: prevGarmentMeta.slot } : {}),
    id: entry.id,
    entryId: entry.id,
    voxelSizeMeters: desc.voxelSizeMeters,
  });

  // Drop stale legacy `hybridRenderHints.softClothZones` only when the Wave-15C v2
  // module explicitly builds rigid/skinned geometry (`hasDynamicCloth: false` and empty `clothParts`).
  let hybridRenderHints = entry.hybridRenderHints;
  const descHasCloth =
    desc.hasDynamicCloth === true ||
    (Array.isArray(desc.clothParts) && desc.clothParts.length > 0);
  if (!descHasCloth && entry.hybridRenderHints && Array.isArray(entry.hybridRenderHints.softClothZones)) {
    const { softClothZones: _dropped, ...restHints } = entry.hybridRenderHints;
    hybridRenderHints = Object.freeze(restHints);
  }

  const buildLazy = (options = {}) => {
    const opts = options && typeof options === 'object' ? options : {};
    return builder({ ...opts, lod: opts.lod ?? opts.lodLevel ?? 0 });
  };

  return Object.freeze({
    ...entry,
    ...forwarded,
    ...(Number.isFinite(desc.voxelSizeMeters) && desc.voxelSizeMeters > 0 ? { budget: Object.freeze({ ...(entry.budget ?? {}), voxelSizeMeters: desc.voxelSizeMeters }) } : {}),
    ...(hybridRenderHints !== entry.hybridRenderHints ? { hybridRenderHints } : {}),
    garmentMeta,
    wave15cV2: true,
    buildVisual: buildLazy,
    build: buildLazy,
  });
}

export function applyWave15cGarments(entries, overrideMap) {
  if (!Array.isArray(entries) || !overrideMap || typeof overrideMap !== 'object') {
    return entries;
  }
  return Object.freeze(
    entries.map((entry) => {
      const mod = entry && overrideMap[entry.id];
      return mod ? wireWave15cGarment(entry, mod) : entry;
    })
  );
}

export const applyWave15cV2Entries = applyWave15cGarments;

export function applyWave15cV2Pack(basePack, overrideMap) {
  if (!basePack || typeof basePack !== 'object' || !overrideMap) {
    return basePack;
  }
  const entries = applyWave15cGarments(basePack.entries, overrideMap);
  return Object.freeze({
    ...basePack,
    entries,
    async load(scope = null) {
      const loaded = typeof basePack.load === 'function' ? await basePack.load(scope) : null;
      if (!loaded || typeof loaded !== 'object') {
        return Object.freeze({ packId: basePack.packId, entries, instances: Object.freeze([]) });
      }
      const out = {
        ...loaded,
        entries,
      };
      const disposedDesc = Object.getOwnPropertyDescriptor(loaded, 'disposed');
      if (disposedDesc && typeof disposedDesc.get === 'function') {
        Object.defineProperty(out, 'disposed', {
          enumerable: true,
          configurable: false,
          get() {
            return loaded.disposed;
          },
        });
      }
      return Object.freeze(out);
    },
  });
}
