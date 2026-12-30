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

// Normalize cfam_bear_mossback_wild's descriptor budget to omit V3 runtime mesh
// counts (matching sibling V3-upgraded entries in this pack: goblin_elite,
// skeleton_crypt_warden, slime_mire_gel) without modifying the voxel builder.
const bearWildEntryNormalized = (() => {
  if (!bearWildEntry?.budget) return bearWildEntry;
  const {
    declaredVertices: _declaredVertices,
    declaredDrawCalls: _declaredDrawCalls,
    maxVertices: _maxVertices,
    maxDrawCalls: _maxDrawCalls,
    ...restBudget
  } = bearWildEntry.budget;
  return Object.freeze({
    ...bearWildEntry,
    budget: Object.freeze(restBudget),
  });
})();

export const ENTRIES = Object.freeze([
  goblinBaseEntry,
  goblinEliteEntry,
  wolfPackEntry,
  dogDomesticEntry,
  skeletonBaseEntry,
  slimeGelEntry,
  bearWildEntryNormalized,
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

function instantiateFamilyEntry(entry) {
  if (typeof entry?.createInstance === 'function') {
    return entry.createInstance();
  }
  if (entry?.polymorphicInstance && typeof entry.polymorphicInstance === 'object') {
    return entry.polymorphicInstance;
  }
  throw new TypeError(`Entry "${entry?.id ?? 'unknown'}" has neither createInstance() nor polymorphicInstance`);
}

function disposeOwnedInstances(owned) {
  for (let i = owned.length - 1; i >= 0; i -= 1) {
    try {
      owned[i].dispose();
    } catch {
      // Continue disposing remaining instances.
    }
  }
  owned.length = 0;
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
    const activeEntries = Array.isArray(this?.entries) ? this.entries : ENTRIES;
    const instances = [];
    const ownedDisposables = [];
    try {
      for (const entry of activeEntries) {
        const inst = instantiateFamilyEntry(entry);
        if (
          inst &&
          typeof inst === 'object' &&
          inst !== entry &&
          inst !== entry.polymorphicInstance &&
          typeof inst.dispose === 'function'
        ) {
          ownedDisposables.push(inst);
        }
        instances.push(inst);
      }
    } catch (err) {
      disposeOwnedInstances(ownedDisposables);
      throw err;
    }
    let disposed = false;
    let cancelScope = null;
    const dispose = () => {
      if (disposed) return;
      disposed = true;
      const cancel = cancelScope;
      cancelScope = null;
      cancel?.();
      disposeOwnedInstances(ownedDisposables);
      instances.length = 0;
    };
    if (scope && !scope.disposed && typeof scope.onDispose === 'function') {
      cancelScope = scope.onDispose(() => {
        cancelScope = null;
        dispose();
      });
    }
    return Object.freeze({
      packId: 'pack_fauna_creature_families_core',
      entries: activeEntries,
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
    const activeEntries = Array.isArray(this?.entries) ? this.entries : ENTRIES;
    let count = 0;
    for (const entry of activeEntries) {
      const inst = instantiateFamilyEntry(entry);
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
  cfam_skeleton_crypt_warden: Object.freeze({ mod: _p2Mod1, creature: true, vs: 0.016, bounds: Object.freeze({ min: Object.freeze({ x: -0.28, y: 0.0, z: -0.216 }), max: Object.freeze({ x: 0.28, y: 1.776, z: 0.216 }) }) }),
  cfam_slime_mire_gel: Object.freeze({ mod: _p2Mod2, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.3675, y: 0.0, z: -0.3375 }), max: Object.freeze({ x: 0.3675, y: 0.63, z: 0.3375 }) }) }),
});
import { applyBucket1CloudRepoPack } from '../bucket1CloudRepoDelegate.js';
export const pack = applyBucket1CloudRepoPack(applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES));

export default pack;
