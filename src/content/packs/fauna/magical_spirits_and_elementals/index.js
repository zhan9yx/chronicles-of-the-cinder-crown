/**
 * @file src/content/packs/fauna/magical_spirits_and_elementals/index.js
 * Pure zero-Three.js lazy aggregation pack for four articulated high-fantasy
 * elemental spirits and arcane anomalies (`pack_magical_spirits_and_elementals`):
 *   - `crt_astral_starlight_wisp_archon` (`highland_windswept_larch`, `neutral_astral_monastic_order`)
 *   - `crt_cinder_living_ember_djinn` (`cinder_charred_thicket`, `cinder_abyss_cult`)
 *   - `crt_mire_bioluminescent_spore_colossus` (`mistfen_willow_mire`, `underdark_mycelium_cavern`)
 *   - `crt_glacier_tempest_wind_sylph` (`alpine_snowpeak`)
 *
 * Uses canonical `ArticulatedCreatureSculptBase`, strict canonical non-fluid
 * non-matte semantic materials only, exact LOD0/LOD1 grounding (`minY === 0`),
 * zero floating components, and `drawCalls <= 14` per spirit.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as astralArchonEntry,
  VARIANT_MATRIX as astralArchonVariants,
} from './crt_astral_starlight_wisp_archon.js';
import {
  ASSET_ENTRY as emberDjinnEntry,
  VARIANT_MATRIX as emberDjinnVariants,
} from './crt_cinder_living_ember_djinn.js';
import {
  ASSET_ENTRY as sporeColossusEntry,
  VARIANT_MATRIX as sporeColossusVariants,
} from './crt_mire_bioluminescent_spore_colossus.js';
import {
  ASSET_ENTRY as glacierSylphEntry,
  VARIANT_MATRIX as glacierSylphVariants,
} from './crt_glacier_tempest_wind_sylph.js';
import { NINE_CANONICAL_POLITY_IDS } from './spiritElementalsRigKit.js';

export const PACK_ID = 'pack_magical_spirits_and_elementals';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';
export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

export { NINE_CANONICAL_POLITY_IDS };

export const ENTRIES = Object.freeze([
  astralArchonEntry,
  emberDjinnEntry,
  sporeColossusEntry,
  glacierSylphEntry,
]);
export const entries = ENTRIES;

export const VARIANT_MATRICES = Object.freeze({
  crt_astral_starlight_wisp_archon: astralArchonVariants,
  crt_cinder_living_ember_djinn: emberDjinnVariants,
  crt_mire_bioluminescent_spore_colossus: sporeColossusVariants,
  crt_glacier_tempest_wind_sylph: glacierSylphVariants,
});

export const ELEMENTAL_SPIRIT_LINKS = Object.freeze({
  highland_windswept_larch: Object.freeze([
    Object.freeze({
      assetId: 'crt_astral_starlight_wisp_archon',
      polityId: 'neutral_astral_monastic_order',
      subBiomes: Object.freeze(['highland_windswept_larch', 'neutral_astral_monastic_order']),
      tier: 4,
      role: 'astral_sanctum_archon',
      encounterGroup: 'magical_spirits_and_elementals',
      weight: 1.0,
    }),
  ]),
  neutral_astral_monastic_order: Object.freeze([
    Object.freeze({
      assetId: 'crt_astral_starlight_wisp_archon',
      polityId: 'neutral_astral_monastic_order',
      subBiomes: Object.freeze(['highland_windswept_larch', 'neutral_astral_monastic_order']),
      tier: 4,
      role: 'astral_monastic_guardian',
      encounterGroup: 'astral_monastic_sentinels',
      weight: 1.2,
    }),
  ]),
  cinder_charred_thicket: Object.freeze([
    Object.freeze({
      assetId: 'crt_cinder_living_ember_djinn',
      polityId: 'cinder_abyss_cult',
      subBiomes: Object.freeze(['cinder_charred_thicket', 'volcanic_cinder_badlands', 'caldera_rim']),
      tier: 4,
      role: 'living_ember_efreeti',
      encounterGroup: 'magical_spirits_and_elementals',
      weight: 1.15,
    }),
  ]),
  mistfen_willow_mire: Object.freeze([
    Object.freeze({
      assetId: 'crt_mire_bioluminescent_spore_colossus',
      polityId: 'neutral_mistfen_apothecary_coven',
      subBiomes: Object.freeze(['mistfen_willow_mire', 'underdark_mycelium_cavern']),
      tier: 4,
      role: 'bioluminescent_fungal_colossus',
      encounterGroup: 'magical_spirits_and_elementals',
      weight: 1.05,
    }),
  ]),
  underdark_mycelium_cavern: Object.freeze([
    Object.freeze({
      assetId: 'crt_mire_bioluminescent_spore_colossus',
      polityId: 'neutral_mistfen_apothecary_coven',
      subBiomes: Object.freeze(['mistfen_willow_mire', 'underdark_mycelium_cavern']),
      tier: 4,
      role: 'mycelium_cavern_warden',
      encounterGroup: 'underdark_spore_guardians',
      weight: 1.2,
    }),
  ]),
  alpine_snowpeak: Object.freeze([
    Object.freeze({
      assetId: 'crt_glacier_tempest_wind_sylph',
      subBiomes: Object.freeze(['alpine_snowpeak']),
      tier: 4,
      role: 'alpine_tempest_spirit',
      encounterGroup: 'magical_spirits_and_elementals',
      weight: 1.1,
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
  elementalSpiritLinks: ELEMENTAL_SPIRIT_LINKS,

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
