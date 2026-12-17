/**
 * @file src/content/packs/fauna/creature_families_core/index.js
 * Session 5 Priority 1 Creature Families Core Pack (`pack_fauna_creature_families_core`).
 * Pure coordinator aggregation entry over all 10 independent zero-conflict family modules
 * covering 9 Priority 1 ecological creature families (78 / 78 reachable familyLook tuples).
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  ASSET_ENTRY as goblinBaseEntry,
  VARIANT_MATRIX as goblinBaseVariants,
  sculptDetachableGearBuffers as sculptGoblinBaseGear,
} from './fam_goblin_base.js';
import {
  ASSET_ENTRY as goblinEliteEntry,
  VARIANT_MATRIX as goblinEliteVariants,
  sculptDetachableGearBuffers as sculptGoblinEliteGear,
} from './fam_goblin_elite.js';
import {
  ASSET_ENTRY as wolfPackEntry,
  VARIANT_MATRIX as wolfPackVariants,
} from './fam_wolf_pack.js';
import {
  ASSET_ENTRY as dogDomesticEntry,
  VARIANT_MATRIX as dogDomesticVariants,
  sculptDetachableGearBuffers as sculptDogGear,
} from './fam_dog_domestic.js';
import {
  ASSET_ENTRY as skeletonBaseEntry,
  VARIANT_MATRIX as skeletonBaseVariants,
  sculptDetachableGearBuffers as sculptSkeletonGear,
} from './fam_skeleton_base.js';
import {
  ASSET_ENTRY as slimeGelEntry,
  VARIANT_MATRIX as slimeGelVariants,
} from './fam_slime_gel.js';
import {
  ASSET_ENTRY as bearWildEntry,
  VARIANT_MATRIX as bearWildVariants,
} from './fam_bear_wild.js';
import {
  ASSET_ENTRY as catDomesticEntry,
  VARIANT_MATRIX as catDomesticVariants,
  sculptDetachableGearBuffers as sculptCatGear,
} from './fam_cat_domestic.js';
import {
  ASSET_ENTRY as boarWildEntry,
  VARIANT_MATRIX as boarWildVariants,
} from './fam_boar_wild.js';
import {
  ASSET_ENTRY as horseDomesticEntry,
  VARIANT_MATRIX as horseDomesticVariants,
  sculptDetachableGearBuffers as sculptHorseGear,
} from './fam_horse_domestic.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './b6_p2_goblin_elite_hierarchy.js';
import * as _p2Mod1 from './b6_p2_skeleton_crypt_warden.js';
import * as _p2Mod2 from './b6_p2_slime_mire_gel.js';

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
  goblinBaseEntry,
  goblinEliteEntry,
  wolfPackEntry,
  dogDomesticEntry,
  skeletonBaseEntry,
  slimeGelEntry,
  bearWildEntry,
  catDomesticEntry,
  boarWildEntry,
  horseDomesticEntry,
]);

export const VARIANT_MATRICES = Object.freeze({
  cfam_goblin_camp_scavenger: goblinBaseVariants,
  cfam_goblin_elite_hierarchy: goblinEliteVariants,
  cfam_wolf_grey_pack: wolfPackVariants,
  cfam_hound_domestic_companion: dogDomesticVariants,
  cfam_skeleton_crypt_warden: skeletonBaseVariants,
  cfam_slime_mire_gel: slimeGelVariants,
  cfam_bear_mossback_wild: bearWildVariants,
  cfam_cat_mouser_domestic: catDomesticVariants,
  cfam_boar_bramble_wild: boarWildVariants,
  cfam_horse_saddle_domestic: horseDomesticVariants,
});

const GEAR_BUILDERS = Object.freeze([
  sculptGoblinBaseGear,
  sculptGoblinEliteGear,
  sculptDogGear,
  sculptSkeletonGear,
  sculptCatGear,
  sculptHorseGear,
]);

export function sculptCreatureFamilyGearBuffers(itemId, lodLevel = 0) {
  for (const builder of GEAR_BUILDERS) {
    if (typeof builder !== 'function') continue;
    try {
      const result = builder(itemId, lodLevel);
      if (result && Array.isArray(result.buffers) && result.buffers.length > 0) {
        return result;
      }
    } catch {
      // Continue searching sibling family gear tables.
    }
  }
  return null;
}

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_fauna_creature_families_core',
  packVersion: '1.0.0',
  domain: 'fauna',
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: Object.freeze([
    'ArticulatedCreatureSculptBase',
    'NaturalFaunaSizeTierArchetypeBase',
    'TameablePetArchetypeBase',
  ]),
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
      packId: 'pack_fauna_creature_families_core',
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
      if (entry.baseClass === 'NaturalFaunaSizeTierArchetypeBase') {
        if (typeof registry.registerNaturalFaunaArchetype === 'function') {
          registry.registerNaturalFaunaArchetype(inst);
          count += 1;
        }
      } else if (entry.baseClass === 'TameablePetArchetypeBase') {
        if (typeof registry.registerTameablePetArchetype === 'function') {
          registry.registerTameablePetArchetype(inst);
          count += 1;
        }
      } else if (typeof registry.registerCreatureSculpt === 'function') {
        registry.registerCreatureSculpt(inst);
        count += 1;
      }
    }
    return count;
  },

  dispose() {},
});

const _PHASE2_OVERRIDES = Object.freeze({
  cfam_goblin_elite_hierarchy: Object.freeze({ mod: _p2Mod0, creature: true, vs: 0.015, bounds: Object.freeze({ min: Object.freeze({ x: -0.3375, y: 0.0, z: -0.3525 }), max: Object.freeze({ x: 0.3375, y: 1.155, z: 0.3525 }) }) }),
  cfam_skeleton_crypt_warden: Object.freeze({ mod: _p2Mod1, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.28, y: 0.0, z: -0.216 }), max: Object.freeze({ x: 0.28, y: 1.776, z: 0.216 }) }) }),
  cfam_slime_mire_gel: Object.freeze({ mod: _p2Mod2, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.3675, y: 0.0, z: -0.3375 }), max: Object.freeze({ x: 0.3675, y: 0.63, z: 0.3375 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
