/**
 * @file src/content/packs/fauna/volcanic_and_obsidian_beasts/index.js
 * Pure zero-Three.js lazy aggregation pack for four articulated endgame volcanic
 * and obsidian Cinder Abyss beasts (`pack_volcanic_and_obsidian_beasts`, vs = 0.03m):
 *   - `crt_cinder_obsidian_hellhound_alpha` (`cinder_charred_thicket`, `cinder_abyss_cult`)
 *   - `crt_cinder_magma_shell_armadillo_drake` (`cinder_charred_thicket`, `cinder_abyss_cult`)
 *   - `crt_cinder_emberwing_phoenix_raptor` (`cinder_charred_thicket`, `cinder_abyss_cult`)
 *   - `crt_cinder_slag_horned_ram_behemoth` (`cinder_charred_thicket`, `cinder_abyss_cult`)
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as hellhoundEntry,
  VARIANT_MATRIX as hellhoundVariants,
} from './crt_cinder_obsidian_hellhound_alpha.js';
import {
  ASSET_ENTRY as armadilloDrakeEntry,
  VARIANT_MATRIX as armadilloDrakeVariants,
} from './crt_cinder_magma_shell_armadillo_drake.js';
import {
  ASSET_ENTRY as phoenixRaptorEntry,
  VARIANT_MATRIX as phoenixRaptorVariants,
} from './crt_cinder_emberwing_phoenix_raptor.js';
import {
  ASSET_ENTRY as ramBehemothEntry,
  VARIANT_MATRIX as ramBehemothVariants,
} from './crt_cinder_slag_horned_ram_behemoth.js';
import { NINE_CANONICAL_POLITY_IDS } from './volcanicBeastsRigKit.js';

export const PACK_ID = 'pack_volcanic_and_obsidian_beasts';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';
export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

export { NINE_CANONICAL_POLITY_IDS };

export const ENTRIES = Object.freeze([
  hellhoundEntry,
  armadilloDrakeEntry,
  phoenixRaptorEntry,
  ramBehemothEntry,
]);
export const entries = ENTRIES;

export const VARIANT_MATRICES = Object.freeze({
  crt_cinder_obsidian_hellhound_alpha: hellhoundVariants,
  crt_cinder_magma_shell_armadillo_drake: armadilloDrakeVariants,
  crt_cinder_emberwing_phoenix_raptor: phoenixRaptorVariants,
  crt_cinder_slag_horned_ram_behemoth: ramBehemothVariants,
});

export const VOLCANIC_BEAST_BIOME_LINKS = Object.freeze({
  cinder_charred_thicket: Object.freeze([
    Object.freeze({
      assetId: 'crt_cinder_obsidian_hellhound_alpha',
      polityId: 'cinder_abyss_cult',
      subBiomes: Object.freeze(['cinder_charred_thicket', 'volcanic_cinder_badlands', 'obsidian_altar_camp']),
      tier: 4,
      role: 'volcanic_alpha_hound',
      encounterGroup: 'cinder_abyss_beasts',
      weight: 1.25,
    }),
    Object.freeze({
      assetId: 'crt_cinder_magma_shell_armadillo_drake',
      polityId: 'cinder_abyss_cult',
      subBiomes: Object.freeze(['cinder_charred_thicket', 'volcanic_cinder_badlands', 'caldera_rim']),
      tier: 4,
      role: 'armored_siege_drake',
      encounterGroup: 'cinder_abyss_beasts',
      weight: 1.15,
    }),
    Object.freeze({
      assetId: 'crt_cinder_emberwing_phoenix_raptor',
      polityId: 'cinder_abyss_cult',
      subBiomes: Object.freeze(['cinder_charred_thicket', 'volcanic_cinder_badlands', 'caldera_rim']),
      tier: 4,
      role: 'volcanic_sky_predator',
      encounterGroup: 'cinder_abyss_beasts',
      weight: 1.1,
    }),
    Object.freeze({
      assetId: 'crt_cinder_slag_horned_ram_behemoth',
      polityId: 'cinder_abyss_cult',
      subBiomes: Object.freeze(['cinder_charred_thicket', 'caldera_rim', 'highland_ridge']),
      tier: 4,
      role: 'highland_slag_behemoth',
      encounterGroup: 'cinder_abyss_beasts',
      weight: 1.15,
    }),
  ]),
  cinder_abyss_cult: Object.freeze([
    Object.freeze({
      assetId: 'crt_cinder_obsidian_hellhound_alpha',
      polityId: 'cinder_abyss_cult',
      subBiomes: Object.freeze(['cinder_charred_thicket', 'obsidian_altar_camp']),
      tier: 4,
      role: 'cult_alpha_war_hound',
      encounterGroup: 'cinder_abyss_cult_guardians',
      weight: 1.4,
    }),
  ]),
});

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: ENTRIES,
  volcanicBeastBiomeLinks: VOLCANIC_BEAST_BIOME_LINKS,

  async load(scope = null) {
    const instances = ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    const dispose = () => {
      if (disposed) return;
      disposed = true;
      for (const inst of instances) inst?.dispose?.();
      instances.length = 0;
    };
    if (scope && typeof scope.onDispose === 'function') {
      scope.onDispose(dispose);
    }
    return Object.freeze({
      packId: PACK_ID,
      entries: ENTRIES,
      instances: Object.freeze([...instances]),
      get disposed() {
        return disposed;
      },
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

export function validatePack() {
  return validateAssetPackDescriptor(pack);
}

export default pack;
