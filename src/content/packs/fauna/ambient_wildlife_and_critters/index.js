/**
 * @file src/content/packs/fauna/ambient_wildlife_and_critters/index.js
 * Wave 8 Track C Round C10 Subagent 9 Isolated Polymorphic Asset Pack:
 * pack_c10_ambient_wildlife_and_critters (32 grounded ambient wildlife species and
 * micro-ecological clusters across forest/meadow, plaza/coast/wetland, and
 * alpine/arid/nocturnal habitats).
 *
 * Strict 4-level relative imports only; zero middle-dots, zero emoji, zero dynamic import().
 */

import { upgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import { ungulateOrDrake } from '../../../../core/VoxelV3Anatomy.js';
import { upgradePart1AmbientWildlifeEntry } from './mastercraftPart1.js';
import { upgradePart2AmbientWildlifeEntry } from './mastercraftPart2.js';
import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  NaturalFaunaSizeTierArchetypeBase,
  validatePlainNaturalFaunaName,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  SHARED_C10_FAUNA_MATERIAL_KEYS,
  buildC10AmbientFaunaVisual,
} from './ambientFaunaVoxelEngine.js';
import {
  ALPINE_ARID_NOCTURNAL_WILDLIFE_SPECS,
  FOREST_MEADOW_WILDLIFE_SPECS,
  PLAZA_COAST_WETLAND_WILDLIFE_SPECS,
  computeExactSculptBounds,
} from './ambientWildlifeSpecs.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './b6_p2_broadleaf_wild_boar.js';
import * as _p2Mod1 from './b6_p2_cliff_grey_rockdove.js';
import * as _p2Mod2 from './b6_p2_eave_house_swallows.js';
import * as _p2Mod3 from './b6_p2_gobi_longleg_jerboa.js';
import * as _p2Mod4 from './b6_p2_hollow_woodpecker.js';
import * as _p2Mod5 from './b6_p2_nightwood_longear_bat.js';
import * as _p2Mod6 from './b6_p2_plaza_white_doves.js';
import * as _p2Mod7 from './b6_p2_reed_green_mallard.js';
import * as _p2Mod8 from './b6_p2_reef_white_seagull.js';
import * as _p2Mod9 from './b6_p2_ridge_tree_sparrows.js';
import * as _p2Mod10 from './b6_p2_riverbend_white_goose.js';
import * as _p2Mod11 from './b6_p2_shoal_white_egret.js';
import * as _p2Mod12 from './b6_p2_slope_little_marmot.js';
import * as _p2Mod13 from './b6_p2_snowfield_ptarmigan.js';
import * as _p2Mod14 from './b6_p2_stream_red_koi.js';
import * as _p2Mod15 from './b6_p2_tundra_snowy_owl.js';
import * as _p2Mod16 from './b6_p2_woodland_pheasant.js';
import * as _p3Mod0 from './p3f_alpine_bighorn_sheep.js';
import * as _p3Mod1 from './p3f_beach_sand_crabs.js';
import * as _p3Mod2 from './p3f_blossom_butterflies.js';
import * as _p3Mod3 from './p3f_brook_little_beaver.js';
import * as _p3Mod4 from './p3f_dune_fennec_fox.js';
import * as _p3Mod5 from './p3f_forest_sika_deer.js';
import * as _p3Mod6 from './p3f_lotus_pond_frogs.js';
import * as _p3Mod7 from './p3f_meadow_hedgehog.js';
import * as _p3Mod8 from './p3f_nightwood_fireflies.js';
import * as _p3Mod9 from './p3f_redclaw_fiddler_crab.js';
import * as _p3Mod10 from './p3f_redrock_sun_lizard.js';
import * as _p3Mod11 from './p3f_redtail_squirrel.js';
import * as _p3Mod12 from './p3f_striped_leopard_cat.js';
import * as _p3Mod13 from './p3f_thicket_grey_hare.js';
import * as _p3Mod14 from './p3f_yellowbelly_weasel.js';

export const PACK_ID = 'pack_c10_ambient_wildlife_and_critters';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';

export const PACK_POLITY_IDS = Object.freeze([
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

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'NaturalFaunaSizeTierArchetypeBase',
]);

function round4(v) {
  return Math.round(v * 10000) / 10000;
}

function makeFaunaColliders(id, bounds) {
  const bx = round4(bounds.max.x * 0.86);
  const by = round4(bounds.max.y * 0.92);
  const bz = round4(bounds.max.z * 0.88);
  const minBz = round4(bounds.min.z * 0.88);
  return Object.freeze([
    Object.freeze({
      id: `col_${id}_body`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: 'fauna_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -bx, y: 0, z: minBz }),
        max: Object.freeze({ x: bx, y: by, z: bz }),
      }),
    }),
    Object.freeze({
      id: `col_${id}_sense`,
      kind: 'aabb',
      layerMask: 2,
      isTrigger: true,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: 'fauna_proximity_trigger',
      bounds,
    }),
  ]);
}

function makeFaunaSockets(bounds) {
  const topY = round4(bounds.max.y * 0.78);
  const headZ = round4(bounds.max.z * 0.65);
  return Object.freeze([
    Object.freeze({
      socketId: 'head',
      parentBoneId: 'head',
      position: Object.freeze({ x: 0, y: topY, z: headZ }),
      rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
      scale: Object.freeze({ x: 1, y: 1, z: 1 }),
      inheritScale: true,
    }),
    Object.freeze({
      socketId: 'back.high',
      parentBoneId: 'spine',
      position: Object.freeze({ x: 0, y: topY, z: 0 }),
      rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
      scale: Object.freeze({ x: 1, y: 1, z: 1 }),
      inheritScale: true,
    }),
  ]);
}

function makeIconRecipe(assetId) {
  return Object.freeze({
    recipeId: `icon_${assetId}`,
    assetId,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geom_${assetId}`,
    azimuthDeg: 36,
    elevationDeg: 24,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([SHARED_C10_FAUNA_MATERIAL_KEYS[0]]),
    secondaryMaterialIds: Object.freeze([SHARED_C10_FAUNA_MATERIAL_KEYS[0]]),
    fixedMaterialIds: Object.freeze([SHARED_C10_FAUNA_MATERIAL_KEYS[1]]),
  });
}

function makeFaunaBudget(voxelSizeMeters) {
  const cap = ASSET_BUDGETS.fauna;
  return Object.freeze({
    category: 'fauna',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: 96,
    maxVertices: cap.maxVertices,
    declaredVertices: 5200,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: 2,
    sharedMaterialKeys: SHARED_C10_FAUNA_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze([
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]),
  });
}

function buildDiscoveryMeta(spec, i18nKey, i18nLoreKey) {
  return Object.freeze({
    schemaVersion: 1,
    rarityTier: spec.rarityTier,
    provenanceEligible: false,
    familyId: spec.familyId,
    variantId: spec.id,
    appearanceSignature: `sig_${spec.id}_c10`,
    biomeTags: Object.freeze([...spec.biomeTags]),
    climateTags: Object.freeze([...spec.climateTags]),
    cultureTags: Object.freeze([spec.polityId]),
    blueprintEligible: false,
    companionEligible: true,
    i18nKey,
    i18nLoreKey,
  });
}

function materializeAmbientFaunaEntry(spec) {
  const plainCheck = validatePlainNaturalFaunaName(spec.name);
  if (!plainCheck.valid) {
    throw new Error(`Invalid plain fauna name "${spec.name}" on ${spec.id}: ${plainCheck.reason}`);
  }

  const i18nKey = `pack.c10.fauna.${spec.id}.name`;
  const i18nLoreKey = `pack.c10.fauna.${spec.id}.lore`;
  const bounds = computeExactSculptBounds(
    spec.sculptMode,
    spec.sculptVariant,
    spec.voxelSizeMeters
  );
  const colliders = makeFaunaColliders(spec.id, bounds);
  const sockets = makeFaunaSockets(bounds);
  const budget = makeFaunaBudget(spec.voxelSizeMeters);
  const iconRecipe = makeIconRecipe(spec.id);
  const discoveryMeta = buildDiscoveryMeta(spec, i18nKey, i18nLoreKey);

  const creatureMeta = Object.freeze({
    rigCategory: spec.rigCategory,
    sizeTier: spec.sizeTier,
    voxelSizeMeters: spec.voxelSizeMeters,
    sockets,
    colliders,
    plainNamingVerified: true,
    animateStates: Object.freeze(['idle', 'forage', 'alert', 'flee']),
  });

  return Object.freeze({
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'fauna',
    domain: PACK_DOMAIN,
    baseClass: 'NaturalFaunaSizeTierArchetypeBase',
    polityId: spec.polityId,
    ecologicalGroup: spec.ecologicalGroup,
    tags: Object.freeze([...spec.tags]),
    discoveryMeta,
    creatureMeta,
    units: CANONICAL_UNITS.length,
    upAxis: CANONICAL_COORDINATES.up,
    forwardAxis: CANONICAL_COORDINATES.characterForward,
    pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget,
    iconRecipe,

    createInstance() {
      const inst = new NaturalFaunaSizeTierArchetypeBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: iconRecipe.recipeId,
        tags: [...spec.tags],
        sizeTier: spec.sizeTier,
        bodySizeM: spec.bodySizeM,
        rigCategory: spec.rigCategory,
        voxelSize: spec.voxelSizeMeters,
        habitatMedium: spec.habitatMedium,
        dietType: spec.dietType,
        buildRigFn(materials) {
          return buildC10AmbientFaunaVisual(spec, {
            sharedMaterials: materials || undefined,
          });
        },
      });
      inst.i18nKey = i18nKey;
      inst.i18nLoreKey = i18nLoreKey;
      inst.discoveryMeta = discoveryMeta;
      return inst;
    },

    buildVisual(ctx = {}) {
      return buildC10AmbientFaunaVisual(spec, ctx);
    },
  });
}

export const FOREST_MEADOW_WILDLIFE_ENTRIES = Object.freeze(
  FOREST_MEADOW_WILDLIFE_SPECS.map((spec) => masterEntry(materializeAmbientFaunaEntry(spec)))
);

export const PLAZA_COAST_WETLAND_WILDLIFE_ENTRIES = Object.freeze(
  PLAZA_COAST_WETLAND_WILDLIFE_SPECS.map((spec) => masterEntry(materializeAmbientFaunaEntry(spec)))
);

export const ALPINE_ARID_NOCTURNAL_WILDLIFE_ENTRIES = Object.freeze(
  ALPINE_ARID_NOCTURNAL_WILDLIFE_SPECS.map((spec) => masterEntry(materializeAmbientFaunaEntry(spec)))
);

export const entries = Object.freeze([
  ...FOREST_MEADOW_WILDLIFE_ENTRIES,
  ...PLAZA_COAST_WETLAND_WILDLIFE_ENTRIES,
  ...ALPINE_ARID_NOCTURNAL_WILDLIFE_ENTRIES,
]);

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries,

  async load(scope = null) {
    const instances = Object.freeze(entries.map((entry) => entry.createInstance()));
    let disposed = false;
    const dispose = () => {
      if (disposed) return;
      disposed = true;
    };
    if (scope && !scope.disposed && typeof scope.onDispose === 'function') {
      scope.onDispose(dispose);
    }
    return Object.freeze({
      packId: PACK_ID,
      entries,
      instances,
      get disposed() {
        return disposed;
      },
      dispose,
    });
  },

  registerInto(registry) {
    if (!registry || typeof registry.registerNaturalFaunaArchetype !== 'function') {
      throw new TypeError('Target WorldContentRegistry must expose registerNaturalFaunaArchetype()');
    }
    let count = 0;
    for (const entry of entries) {
      registry.registerNaturalFaunaArchetype(entry.createInstance());
      count += 1;
    }
    return count;
  },

  dispose() {},
});

const _PHASE2_OVERRIDES = Object.freeze({
  c10_amb_broadleaf_wild_boar: Object.freeze({ mod: _p2Mod0, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.2325, y: 0.0, z: -0.735 }), max: Object.freeze({ x: 0.2325, y: 0.945, z: 0.735 }) }) }),
  c10_amb_cliff_grey_rockdove: Object.freeze({ mod: _p2Mod1, creature: true, vs: 0.0085, bounds: Object.freeze({ min: Object.freeze({ x: -0.10625, y: 0.0, z: -0.26355 }), max: Object.freeze({ x: 0.10625, y: 0.3145, z: 0.26355 }) }) }),
  c10_amb_eave_house_swallows: Object.freeze({ mod: _p2Mod2, creature: true, vs: 0.006, bounds: Object.freeze({ min: Object.freeze({ x: -0.045, y: 0.0, z: -0.153 }), max: Object.freeze({ x: 0.045, y: 0.144, z: 0.153 }) }) }),
  c10_amb_gobi_longleg_jerboa: Object.freeze({ mod: _p2Mod3, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.0525, y: 0.0, z: -0.195 }), max: Object.freeze({ x: 0.0525, y: 0.26, z: 0.195 }) }) }),
  c10_amb_hollow_woodpecker: Object.freeze({ mod: _p2Mod4, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.2074, y: 0.0, z: -0.2074 }), max: Object.freeze({ x: 0.2074, y: 0.3128, z: 0.2074 }) }) }),
  c10_amb_nightwood_longear_bat: Object.freeze({ mod: _p2Mod5, creature: true, vs: 0.008, bounds: Object.freeze({ min: Object.freeze({ x: -0.108, y: 0.0, z: -0.176 }), max: Object.freeze({ x: 0.108, y: 0.36, z: 0.176 }) }) }),
  c10_amb_plaza_white_doves: Object.freeze({ mod: _p2Mod6, creature: true, vs: 0.008, bounds: Object.freeze({ min: Object.freeze({ x: -0.084, y: 0.0, z: -0.228 }), max: Object.freeze({ x: 0.084, y: 0.256, z: 0.228 }) }) }),
  c10_amb_reed_green_mallard: Object.freeze({ mod: _p2Mod7, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.388, y: 0.0, z: -0.252 }), max: Object.freeze({ x: 0.388, y: 0.328, z: 0.252 }) }) }),
  c10_amb_reef_white_seagull: Object.freeze({ mod: _p2Mod8, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.3562, y: 0.0, z: -0.2898 }), max: Object.freeze({ x: 0.3562, y: 0.4085, z: 0.2898 }) }) }),
  c10_amb_ridge_tree_sparrows: Object.freeze({ mod: _p2Mod9, creature: true, vs: 0.007, bounds: Object.freeze({ min: Object.freeze({ x: -0.0805, y: 0.0, z: -0.1785 }), max: Object.freeze({ x: 0.0805, y: 0.231, z: 0.1785 }) }) }),
  c10_amb_riverbend_white_goose: Object.freeze({ mod: _p2Mod10, creature: true, vs: 0.015, bounds: Object.freeze({ min: Object.freeze({ x: -0.1725, y: 0.0, z: -0.4425 }), max: Object.freeze({ x: 0.1725, y: 0.645, z: 0.4425 }) }) }),
  c10_amb_shoal_white_egret: Object.freeze({ mod: _p2Mod11, creature: true, vs: 0.009, bounds: Object.freeze({ min: Object.freeze({ x: -0.4005, y: 0.0, z: -0.2925 }), max: Object.freeze({ x: 0.4005, y: 0.729, z: 0.2925 }) }) }),
  c10_amb_slope_little_marmot: Object.freeze({ mod: _p2Mod12, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.1035, y: 0.0, z: -0.2925 }), max: Object.freeze({ x: 0.1035, y: 0.297, z: 0.2925 }) }) }),
  c10_amb_snowfield_ptarmigan: Object.freeze({ mod: _p2Mod13, creature: true, vs: 0.009, bounds: Object.freeze({ min: Object.freeze({ x: -0.1215, y: 0.0, z: -0.2475 }), max: Object.freeze({ x: 0.1215, y: 0.315, z: 0.2475 }) }) }),
  c10_amb_stream_red_koi: Object.freeze({ mod: _p2Mod14, creature: true, vs: 0.006, bounds: Object.freeze({ min: Object.freeze({ x: -0.081, y: 0.0, z: -0.237 }), max: Object.freeze({ x: 0.081, y: 0.162, z: 0.237 }) }) }),
  c10_amb_tundra_snowy_owl: Object.freeze({ mod: _p2Mod15, creature: true, bounds: Object.freeze({ min: Object.freeze({ x: -0.5335, y: 0.0, z: -0.2695 }), max: Object.freeze({ x: 0.5335, y: 0.583, z: 0.2695 }) }) }),
  c10_amb_woodland_pheasant: Object.freeze({ mod: _p2Mod16, creature: true, vs: 0.0105, bounds: Object.freeze({ min: Object.freeze({ x: -0.3308, y: 0.0, z: -0.4463 }), max: Object.freeze({ x: 0.3308, y: 0.4515, z: 0.4463 }) }) }),
  c10_amb_alpine_bighorn_sheep: Object.freeze({ mod: _p3Mod0, creature: true, vs: 0.016, bounds: Object.freeze({ min: Object.freeze({ x: -0.264, y: 0.0, z: -0.592 }), max: Object.freeze({ x: 0.264, y: 1.056, z: 0.592 }) }) }),
  c10_amb_beach_sand_crabs: Object.freeze({ mod: _p3Mod1, creature: true, vs: 0.006, bounds: Object.freeze({ min: Object.freeze({ x: -0.189, y: 0.0, z: -0.129 }), max: Object.freeze({ x: 0.189, y: 0.15, z: 0.129 }) }) }),
  c10_amb_blossom_butterflies: Object.freeze({ mod: _p3Mod2, creature: true, vs: 0.0058, bounds: Object.freeze({ min: Object.freeze({ x: -0.1943, y: 0.0, z: -0.1363 }), max: Object.freeze({ x: 0.1943, y: 0.1798, z: 0.1363 }) }) }),
  c10_amb_brook_little_beaver: Object.freeze({ mod: _p3Mod3, creature: true, vs: 0.0105, bounds: Object.freeze({ min: Object.freeze({ x: -0.14175, y: 0.0, z: -0.5303 }), max: Object.freeze({ x: 0.14175, y: 0.3255, z: 0.5303 }) }) }),
  c10_amb_dune_fennec_fox: Object.freeze({ mod: _p3Mod4, creature: true, vs: 0.0085, bounds: Object.freeze({ min: Object.freeze({ x: -0.11475, y: 0.0, z: -0.38255 }), max: Object.freeze({ x: 0.11475, y: 0.3995, z: 0.38255 }) }) }),
  c10_amb_forest_sika_deer: Object.freeze({ mod: _p3Mod5, creature: true, vs: 0.018, bounds: Object.freeze({ min: Object.freeze({ x: -0.225, y: 0.0, z: -0.747 }), max: Object.freeze({ x: 0.225, y: 1.53, z: 0.747 }) }) }),
  c10_amb_lotus_pond_frogs: Object.freeze({ mod: _p3Mod6, creature: true, vs: 0.0085, bounds: Object.freeze({ min: Object.freeze({ x: -0.1445, y: 0.0, z: -0.15305 }), max: Object.freeze({ x: 0.1445, y: 0.204, z: 0.15305 }) }) }),
  c10_amb_meadow_hedgehog: Object.freeze({ mod: _p3Mod7, creature: true, vs: 0.006, bounds: Object.freeze({ min: Object.freeze({ x: -0.081, y: 0.0, z: -0.204 }), max: Object.freeze({ x: 0.081, y: 0.198, z: 0.204 }) }) }),
  c10_amb_nightwood_fireflies: Object.freeze({ mod: _p3Mod8, creature: true, vs: 0.0055, bounds: Object.freeze({ min: Object.freeze({ x: -0.21725, y: 0.0, z: -0.16775 }), max: Object.freeze({ x: 0.21725, y: 0.154, z: 0.16775 }) }) }),
  c10_amb_redclaw_fiddler_crab: Object.freeze({ mod: _p3Mod9, creature: true, vs: 0.0065, bounds: Object.freeze({ min: Object.freeze({ x: -0.2047, y: 0.0, z: -0.1657 }), max: Object.freeze({ x: 0.2047, y: 0.1755, z: 0.1657 }) }) }),
  c10_amb_redrock_sun_lizard: Object.freeze({ mod: _p3Mod10, creature: true, vs: 0.0075, bounds: Object.freeze({ min: Object.freeze({ x: -0.12562, y: 0.0, z: -0.3 }), max: Object.freeze({ x: 0.12562, y: 0.135, z: 0.3 }) }) }),
  c10_amb_redtail_squirrel: Object.freeze({ mod: _p3Mod11, creature: true, vs: 0.0065, bounds: Object.freeze({ min: Object.freeze({ x: -0.06825, y: 0.0, z: -0.25345 }), max: Object.freeze({ x: 0.06825, y: 0.3445, z: 0.25345 }) }) }),
  c10_amb_striped_leopard_cat: Object.freeze({ mod: _p3Mod12, creature: true, vs: 0.011, bounds: Object.freeze({ min: Object.freeze({ x: -0.1045, y: 0.0, z: -0.5555 }), max: Object.freeze({ x: 0.1045, y: 0.473, z: 0.5555 }) }) }),
  c10_amb_thicket_grey_hare: Object.freeze({ mod: _p3Mod13, creature: true, vs: 0.0085, bounds: Object.freeze({ min: Object.freeze({ x: -0.08075, y: 0.0, z: -0.23805 }), max: Object.freeze({ x: 0.08075, y: 0.3825, z: 0.23805 }) }) }),
  c10_amb_yellowbelly_weasel: Object.freeze({ mod: _p3Mod14, creature: true, vs: 0.008, bounds: Object.freeze({ min: Object.freeze({ x: -0.06, y: 0.0, z: -0.308 }), max: Object.freeze({ x: 0.06, y: 0.184, z: 0.308 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;

function masterEntry(entry) {
  if (entry.id === 'c10_amb_forest_sika_deer') return upgrade(entry, (id, ctx) => ungulateOrDrake(id, ctx, false), 0.016, [45, 112, 115]);
  return upgradePart2AmbientWildlifeEntry(upgradePart1AmbientWildlifeEntry(entry));
}
