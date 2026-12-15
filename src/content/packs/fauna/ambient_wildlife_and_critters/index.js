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

export const pack = Object.freeze({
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

export default pack;

function masterEntry(entry) {
  if (entry.id === 'c10_amb_forest_sika_deer') return upgrade(entry, (id, ctx) => ungulateOrDrake(id, ctx, false), 0.016, [45, 112, 115]);
  return upgradePart2AmbientWildlifeEntry(upgradePart1AmbientWildlifeEntry(entry));
}
