/**
 * @file src/content/packs/fauna/creature_families_hostiles/index.js
 * Session 5 Priority 2 Hostile Creature Families Pack (`pack_fauna_creature_families_hostiles`).
 * Pure coordinator aggregation entry over all 10 independent zero-conflict family modules
 * covering 7 Priority 2 core hostile ecological families (100 / 100 reachable familyLook tuples).
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as lizardfolkBaseEntry,
  VARIANT_MATRIX as lizardfolkBaseVariants,
  sculptDetachableGearBuffers as sculptLizardfolkBaseGear,
} from './fam_lizardfolk_base.js';
import {
  ASSET_ENTRY as lizardfolkEliteEntry,
  VARIANT_MATRIX as lizardfolkEliteVariants,
  sculptDetachableGearBuffers as sculptLizardfolkEliteGear,
} from './fam_lizardfolk_elite.js';
import {
  ASSET_ENTRY as orcBaseEntry,
  VARIANT_MATRIX as orcBaseVariants,
  sculptDetachableGearBuffers as sculptOrcBaseGear,
} from './fam_orc_base.js';
import {
  ASSET_ENTRY as orcEliteEntry,
  VARIANT_MATRIX as orcEliteVariants,
  sculptDetachableGearBuffers as sculptOrcEliteGear,
} from './fam_orc_elite.js';
import {
  ASSET_ENTRY as koboldBaseEntry,
  VARIANT_MATRIX as koboldBaseVariants,
  sculptDetachableGearBuffers as sculptKoboldBaseGear,
} from './fam_kobold_base.js';
import {
  ASSET_ENTRY as koboldEliteEntry,
  VARIANT_MATRIX as koboldEliteVariants,
  sculptDetachableGearBuffers as sculptKoboldEliteGear,
} from './fam_kobold_elite.js';
import {
  ASSET_ENTRY as zombieRisenEntry,
  VARIANT_MATRIX as zombieRisenVariants,
  sculptDetachableGearBuffers as sculptZombieGear,
} from './fam_zombie_risen.js';
import {
  ASSET_ENTRY as ogreBruteEntry,
  VARIANT_MATRIX as ogreBruteVariants,
  sculptDetachableGearBuffers as sculptOgreGear,
} from './fam_ogre_brute.js';
import {
  ASSET_ENTRY as spiderCaveEntry,
  VARIANT_MATRIX as spiderCaveVariants,
} from './fam_spider_cave.js';
import {
  ASSET_ENTRY as batGiantEntry,
  VARIANT_MATRIX as batGiantVariants,
} from './fam_bat_giant.js';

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
  lizardfolkBaseEntry,
  lizardfolkEliteEntry,
  orcBaseEntry,
  orcEliteEntry,
  koboldBaseEntry,
  koboldEliteEntry,
  zombieRisenEntry,
  ogreBruteEntry,
  spiderCaveEntry,
  batGiantEntry,
]);

export const VARIANT_MATRICES = Object.freeze({
  cfam_lizardfolk_marsh_stalker: lizardfolkBaseVariants,
  cfam_lizardfolk_marsh_hierarchy: lizardfolkEliteVariants,
  cfam_orc_camp_raider: orcBaseVariants,
  cfam_orc_warband_hierarchy: orcEliteVariants,
  cfam_kobold_tunnel_scout: koboldBaseVariants,
  cfam_kobold_warren_hierarchy: koboldEliteVariants,
  cfam_zombie_crypt_shambler: zombieRisenVariants,
  cfam_ogre_crag_brute: ogreBruteVariants,
  cfam_spider_cave_weaver: spiderCaveVariants,
  cfam_bat_echo_giant: batGiantVariants,
});

const GEAR_BUILDERS = Object.freeze([
  sculptLizardfolkBaseGear,
  sculptLizardfolkEliteGear,
  sculptOrcBaseGear,
  sculptOrcEliteGear,
  sculptKoboldBaseGear,
  sculptKoboldEliteGear,
  sculptZombieGear,
  sculptOgreGear,
]);

export function sculptHostileFamilyGearBuffers(itemId, lodLevel = 0) {
  for (const builder of GEAR_BUILDERS) {
    if (typeof builder !== 'function') continue;
    try {
      const result = builder(itemId, lodLevel);
      if (result && Array.isArray(result.buffers) && result.buffers.length > 0) {
        return result;
      }
    } catch {
      // Continue searching sibling hostile family gear tables.
    }
  }
  return null;
}

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_fauna_creature_families_hostiles',
  packVersion: '1.0.0',
  domain: 'fauna',
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: Object.freeze(['ArticulatedCreatureSculptBase']),
  lazyLoadable: true,
  entries: ENTRIES,

  async load(scope = null) {
    const instances = ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    const dispose = () => {
      if (disposed) return;
      disposed = true;
      instances.length = 0;
    };
    if (scope && typeof scope.onDispose === 'function') {
      scope.onDispose(dispose);
    }
    return Object.freeze({
      packId: 'pack_fauna_creature_families_hostiles',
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
      const inst = entry.createInstance();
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
