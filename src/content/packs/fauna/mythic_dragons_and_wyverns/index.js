/**
 * @file src/content/packs/fauna/mythic_dragons_and_wyverns/index.js
 * Pure zero-Three.js lazy aggregation pack for three articulated apex draconic
 * world-bosses (`pack_mythic_dragons_and_wyverns`, `vs = 0.04m`):
 *   - `crt_cinder_crown_ash_wyvern` (`volcanic_cinder_badlands`, `cinder_abyss_cult`)
 *   - `crt_frostpeak_rime_glacier_drake` (`alpine_snowpeak`, `marches_ironthorn`)
 *   - `crt_underdark_amethyst_cavern_basilisk` (`underdark_mycelium_cavern`, `underdark_drow_enclave`)
 *
 * Uses canonical `ArticulatedCreatureSculptBase`, explicit canonical `materialKeys`
 * passed to `new VoxelCraftGrid(...)`, strict non-matte/non-fluid materials only,
 * exact LOD0/LOD1 grounding (`minY === 0`), zero disconnected voxels (`rawPruned === 0`
 * at LOD0 & LOD1), `<= 2%` bounds drift, and `drawCalls <= 12` per apex world-boss.
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { NINE_CANONICAL_POLITY_IDS } from './dragonRigHelper.js';
import {
  ASSET_ENTRY as ashWyvernEntry,
  VARIANT_MATRIX as ashWyvernVariants,
} from './crt_cinder_crown_ash_wyvern.js';
import {
  ASSET_ENTRY as glacierDrakeEntry,
  VARIANT_MATRIX as glacierDrakeVariants,
} from './crt_frostpeak_rime_glacier_drake.js';
import {
  ASSET_ENTRY as amethystBasiliskEntry,
  VARIANT_MATRIX as amethystBasiliskVariants,
} from './crt_underdark_amethyst_cavern_basilisk.js';

export { NINE_CANONICAL_POLITY_IDS };

export const PACK_ID = 'pack_mythic_dragons_and_wyverns';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';
export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

export const ENTRIES = Object.freeze([
  ashWyvernEntry,
  glacierDrakeEntry,
  amethystBasiliskEntry,
]);

export const VARIANT_MATRICES = Object.freeze({
  crt_cinder_crown_ash_wyvern: ashWyvernVariants,
  crt_frostpeak_rime_glacier_drake: glacierDrakeVariants,
  crt_underdark_amethyst_cavern_basilisk: amethystBasiliskVariants,
});

export const DRAGON_BIOME_LINKS = Object.freeze({
  volcanic_cinder_badlands: Object.freeze({
    assetId: 'crt_cinder_crown_ash_wyvern',
    subBiomes: Object.freeze(['volcanic_cinder_badlands']),
    factions: Object.freeze(['cinder_abyss_cult']),
    tier: 4,
    role: 'apex_wyvern_world_boss',
    encounterGroup: 'mythic_dragons_volcanic',
    dimensionsM: Object.freeze({ width: 5.72, height: 3.44, length: 4.88 }),
  }),
  alpine_snowpeak: Object.freeze({
    assetId: 'crt_frostpeak_rime_glacier_drake',
    subBiomes: Object.freeze(['alpine_snowpeak']),
    factions: Object.freeze(['marches_ironthorn']),
    tier: 4,
    role: 'glacier_drake_world_boss',
    encounterGroup: 'mythic_dragons_alpine',
    dimensionsM: Object.freeze({ width: 2.28, height: 2.6, length: 5.08 }),
  }),
  underdark_mycelium_cavern: Object.freeze({
    assetId: 'crt_underdark_amethyst_cavern_basilisk',
    subBiomes: Object.freeze(['underdark_mycelium_cavern']),
    factions: Object.freeze(['underdark_drow_enclave']),
    tier: 4,
    role: 'cavern_basilisk_world_boss',
    encounterGroup: 'mythic_dragons_underdark',
    dimensionsM: Object.freeze({ width: 2.44, height: 2.28, length: 4.72 }),
  }),
});

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: ENTRIES,
  dragonBiomeLinks: DRAGON_BIOME_LINKS,

  async load(scope = null) {
    const instances = ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    const dispose = () => {
      if (disposed) return;
      disposed = true;
      for (const inst of instances) {
        if (inst && typeof inst.dispose === 'function') inst.dispose();
      }
      instances.length = 0;
    };
    if (scope && typeof scope.onDispose === 'function') {
      scope.onDispose(dispose);
    }
    return Object.freeze({
      packId: PACK_ID,
      entries: ENTRIES,
      instances: Object.freeze([...instances]),
      dispose,
    });
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('Target WorldContentRegistry must be an object');
    }
    let count = 0;
    for (const entry of ENTRIES) {
      const inst = entry.polymorphicInstance;
      if (typeof registry.registerCreatureSculpt === 'function') {
        registry.registerCreatureSculpt(inst);
        count += 1;
      }
    }
    return count;
  },

  dispose() {},
});

export default pack;
