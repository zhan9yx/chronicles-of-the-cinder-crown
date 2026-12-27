/**
 * @file src/content/packs/fauna/undead_and_necropolis_legion/index.js
 * Pure zero-Three.js lazy aggregation pack for four articulated undead and
 * Sunken Bell necropolis enemies (`pack_undead_and_necropolis_legion`):
 *   - `crt_crypt_skeletal_war_steed` (`mistfen_willow_mire`, `sunken_bell_order`)
 *   - `crt_sunken_bell_drowned_revenant` (`coastal_saltmarsh_harbor`, `sunken_bell_order`)
 *   - `crt_catacomb_bone_colossus_juggernaut` (`deepwell_salt_karst_darkriver`)
 *   - `crt_wraith_lantern_reaper_specter` (`mistfen_willow_mire`)
 *
 * Uses canonical `ArticulatedCreatureSculptBase`, strict canonical non-matte
 * semantic materials only, exact LOD0/LOD1 grounding (`minY === 0`), zero
 * floating components, and `drawCalls <= 18` per enemy.
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as warSteedEntry,
  VARIANT_MATRIX as warSteedVariants,
} from './crt_crypt_skeletal_war_steed.js';
import {
  ASSET_ENTRY as drownedRevenantEntry,
  VARIANT_MATRIX as drownedRevenantVariants,
} from './crt_sunken_bell_drowned_revenant.js';
import {
  ASSET_ENTRY as boneColossusEntry,
  VARIANT_MATRIX as boneColossusVariants,
} from './crt_catacomb_bone_colossus_juggernaut.js';
import {
  ASSET_ENTRY as wraithSpecterEntry,
  VARIANT_MATRIX as wraithSpecterVariants,
} from './crt_wraith_lantern_reaper_specter.js';

export const PACK_ID = 'pack_undead_and_necropolis_legion';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';
export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

export const NINE_CANONICAL_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
  'neutral_steppe_nomad_khanate',
  'kingdom_greyharbor_south',
  'neutral_astral_monastic_order',
  'neutral_mistfen_apothecary_coven',
  'neutral_clockwork_relic_expedition',
]);

export const ENTRIES = Object.freeze([
  warSteedEntry,
  drownedRevenantEntry,
  boneColossusEntry,
  wraithSpecterEntry,
]);

export const VARIANT_MATRICES = Object.freeze({
  crt_crypt_skeletal_war_steed: warSteedVariants,
  crt_sunken_bell_drowned_revenant: drownedRevenantVariants,
  crt_catacomb_bone_colossus_juggernaut: boneColossusVariants,
  crt_wraith_lantern_reaper_specter: wraithSpecterVariants,
});

export const UNDEAD_BIOME_LINKS = Object.freeze({
  mistfen_willow_mire: Object.freeze([
    Object.freeze({
      assetId: 'crt_crypt_skeletal_war_steed',
      subBiomes: Object.freeze(['mistfen_willow_mire', 'sunken_bell_order']),
      tier: 3,
      role: 'necropolis_cavalry_mount',
      encounterGroup: 'undead_necropolis_legion',
      dimensionsM: Object.freeze({ width: 0.658, height: 1.82, length: 2.212 }),
    }),
    Object.freeze({
      assetId: 'crt_wraith_lantern_reaper_specter',
      subBiomes: Object.freeze(['mistfen_willow_mire']),
      tier: 3,
      role: 'spectral_lantern_reaper',
      encounterGroup: 'undead_necropolis_legion',
      dimensionsM: Object.freeze({ width: 1.372, height: 2.24, length: 1.26 }),
    }),
  ]),
  coastal_saltmarsh_harbor: Object.freeze([
    Object.freeze({
      assetId: 'crt_sunken_bell_drowned_revenant',
      subBiomes: Object.freeze(['coastal_saltmarsh_harbor', 'sunken_bell_order']),
      tier: 3,
      role: 'drowned_bell_knight_revenant',
      encounterGroup: 'sunken_bell_necropolis',
      dimensionsM: Object.freeze({ width: 1.275, height: 2.075, length: 1.025 }),
    }),
  ]),
  sunken_bell_order: Object.freeze([
    Object.freeze({
      assetId: 'crt_crypt_skeletal_war_steed',
      subBiomes: Object.freeze(['mistfen_willow_mire', 'sunken_bell_order']),
      tier: 3,
      role: 'necropolis_cavalry_mount',
      encounterGroup: 'sunken_bell_necropolis',
      dimensionsM: Object.freeze({ width: 0.658, height: 1.82, length: 2.212 }),
    }),
    Object.freeze({
      assetId: 'crt_sunken_bell_drowned_revenant',
      subBiomes: Object.freeze(['coastal_saltmarsh_harbor', 'sunken_bell_order']),
      tier: 3,
      role: 'drowned_bell_knight_revenant',
      encounterGroup: 'sunken_bell_necropolis',
      dimensionsM: Object.freeze({ width: 1.275, height: 2.075, length: 1.025 }),
    }),
  ]),
  deepwell_salt_karst_darkriver: Object.freeze([
    Object.freeze({
      assetId: 'crt_catacomb_bone_colossus_juggernaut',
      subBiomes: Object.freeze(['deepwell_salt_karst_darkriver']),
      tier: 4,
      role: 'ossuary_juggernaut_boss',
      encounterGroup: 'deepwell_catacomb_guardians',
      dimensionsM: Object.freeze({ width: 2.485, height: 2.94, length: 1.365 }),
    }),
  ]),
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
  undeadBiomeLinks: UNDEAD_BIOME_LINKS,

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
