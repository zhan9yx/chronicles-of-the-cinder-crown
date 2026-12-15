/**
 * @file src/content/packs/fauna/index.js
 * Track C Carbon Subagent C5-05 (`fauna`) isolated asset pack:
 * `pack_c2_fauna_natural_wildlife` — 26 grounded plain natural wildlife species
 * (18 C2 baseline + 8 C5 high-frequency common ecological species) spanning all
 * 5 size tiers (`tiny_critter`, `small_fauna`, `medium_herd_predator`,
 * `large_beast`, `colossal_megafauna`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import {
  NaturalFaunaSizeTierArchetypeBase,
  validatePlainNaturalFaunaName,
} from '../../../registry/PolymorphicBaseClasses.js';
import { FAUNA_SPECIES_SPECS } from './faunaSpeciesSpecs.js';
import { buildNaturalFaunaVisual } from './voxelFaunaMesher.js';
import { upgradeC2FaunaPart1Entry } from './mastercraftPart1.js';
import { upgradeC2FaunaPart2Entry } from './mastercraftPart2.js';

const NINE_CANONICAL_POLITY_IDS = Object.freeze([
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

function createFaunaAssetEntry(spec) {
  const plainCheck = validatePlainNaturalFaunaName(spec.name);
  if (!plainCheck.valid) {
    throw new Error(`Invalid plain fauna name "${spec.name}" on ${spec.id}: ${plainCheck.reason}`);
  }

  const creatureMeta = Object.freeze({
    rigCategory: spec.rigCategory,
    sizeTier: spec.sizeTier,
    voxelSizeMeters: spec.voxelSizeMeters,
    sockets: spec.sockets,
    colliders: spec.colliders,
    plainNamingVerified: true,
    animateStates: Object.freeze([...spec.animateStates]),
  });

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'fauna',
    domain: 'fauna',
    baseClass: 'NaturalFaunaSizeTierArchetypeBase',
    tags: Object.freeze([...spec.tags]),
    units: CANONICAL_UNITS.length,
    upAxis: CANONICAL_COORDINATES.up,
    forwardAxis: CANONICAL_COORDINATES.characterForward,
    pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: spec.bounds,
    colliders: spec.colliders,
    budget: spec.budget,
    iconRecipe: spec.iconRecipe,
    creatureMeta,

    createInstance() {
      return new NaturalFaunaSizeTierArchetypeBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: spec.iconRecipe.recipeId,
        tags: [...spec.tags],
        sizeTier: spec.sizeTier,
        bodySizeM: spec.bodySizeM,
        rigCategory: spec.rigCategory,
        voxelSize: spec.voxelSizeMeters,
        habitatMedium: spec.habitatMedium,
        dietType: spec.dietType,
        boidsSpec: spec.boidsSpec ? { ...spec.boidsSpec } : undefined,
        alertAndEscapeSpec: spec.alertAndEscapeSpec ? { ...spec.alertAndEscapeSpec } : undefined,
        ecologicalCycleSpec: spec.ecologicalCycleSpec ? { ...spec.ecologicalCycleSpec } : undefined,
        buildRigFn(materials, _voxelSize, variantSeed = 0) {
          return buildNaturalFaunaVisual(spec, {
            sharedMaterials: materials || undefined,
            variantSeed,
          });
        },
      });
    },

    buildVisual(ctx = {}) {
      return buildNaturalFaunaVisual(spec, ctx);
    },
  });
}

const ENTRIES = Object.freeze(
  FAUNA_SPECIES_SPECS.map((spec) =>
    upgradeC2FaunaPart2Entry(upgradeC2FaunaPart1Entry(createFaunaAssetEntry(spec)))
  )
);

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c2_fauna_natural_wildlife',
  packVersion: '1.0.0',
  domain: 'fauna',
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: Object.freeze(['NaturalFaunaSizeTierArchetypeBase']),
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
      packId: 'pack_c2_fauna_natural_wildlife',
      entries: ENTRIES,
      instances: Object.freeze([...instances]),
      dispose,
    });
  },

  registerInto(registry) {
    if (!registry || typeof registry.registerNaturalFaunaArchetype !== 'function') {
      throw new TypeError('Target WorldContentRegistry must expose registerNaturalFaunaArchetype()');
    }
    let count = 0;
    for (const entry of ENTRIES) {
      registry.registerNaturalFaunaArchetype(entry.createInstance());
      count += 1;
    }
    return count;
  },

  dispose() {},
});

export default pack;
