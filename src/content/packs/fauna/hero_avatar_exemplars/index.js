/**
 * @file src/content/packs/fauna/hero_avatar_exemplars/index.js
 * Sculpted Hero Avatar Exemplars Pack (`pack_hero_avatar_exemplars`).
 * Pure zero-Three.js lazy aggregation wrapper exposing the 4 Turn-24 sculpted
 * 0.018 m micro-voxel calibration reference exemplars:
 *   - 1 sculpted head reference (`hero_head_standard`)
 *   - 3 stature body references (`hero_body_petite_088` 0.88 bare,
 *     `hero_body_standard_100` 1.00 with per-bone tunic, and
 *     `hero_body_stout_114` 1.14 with per-bone vanguard armor)
 * These are anatomical calibration exemplars, NOT 4 full swappable heroes.
 */

import heroAppearanceProfilesData from '../../../../../data/characters/hero_appearance_profiles.json' with { type: 'json' };
import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _headStandardMod from './hero_head_standard.js';
import * as _bodyPetiteMod from './hero_body_petite_088.js';
import * as _bodyStandardMod from './hero_body_standard_100.js';
import * as _bodyStoutMod from './hero_body_stout_114.js';

export const PACK_ID = 'pack_hero_avatar_exemplars';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'fauna';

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

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArticulatedCreatureSculptBase']);

const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const DEFAULT_GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const DEFAULT_MATERIAL_KEYS = Object.freeze(['opaque_voxel', 'skin_living', 'eye_cornea', 'eyelid_skin']);
const DEFAULT_TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);
const PROP_CAP = ASSET_BUDGETS.prop;

function deepFreeze(value, seen = new WeakSet()) {
  if (!value || typeof value !== 'object' || seen.has(value)) return value;
  seen.add(value);
  for (const key of Object.keys(value)) {
    deepFreeze(value[key], seen);
  }
  return Object.freeze(value);
}

export const HERO_EXEMPLAR_CLASSIFICATION = deepFreeze(heroAppearanceProfilesData.classificationSummary);
export const HERO_APPEARANCE_PROFILES = deepFreeze(heroAppearanceProfilesData.exemplars);

const STATIC_EXEMPLAR_META = Object.freeze({
  hero_head_standard: Object.freeze({
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.216, y: 0, z: -0.216 }),
      max: Object.freeze({ x: 0.216, y: 0.504, z: 0.216 }),
    }),
    declaredPrimitives: 8,
    declaredVertices: 2400,
    availableActions: Object.freeze(['idle', 'sleep']),
  }),
  hero_body_petite_088: Object.freeze({
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.189, y: 0, z: -0.117 }),
      max: Object.freeze({ x: 0.189, y: 1.566, z: 0.117 }),
    }),
    declaredPrimitives: 25,
    declaredVertices: 2800,
  }),
  hero_body_standard_100: Object.freeze({
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.342, y: 0, z: -0.162 }),
      max: Object.freeze({ x: 0.342, y: 1.764, z: 0.162 }),
    }),
    declaredPrimitives: 25,
    declaredVertices: 3000,
  }),
  hero_body_stout_114: Object.freeze({
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.279, y: 0, z: -0.126 }),
      max: Object.freeze({ x: 0.279, y: 2.016, z: 0.126 }),
    }),
    declaredPrimitives: 25,
    declaredVertices: 3000,
  }),
});

function bindScopeDispose(handle, scope) {
  if (!handle || typeof handle.dispose !== 'function') return handle;
  if (!scope || typeof scope.onDispose !== 'function' || scope.disposed) return handle;
  const rawDispose = handle.dispose.bind(handle);
  let disposed = false;
  let cancelScope = null;
  const safeDispose = () => {
    if (disposed) return;
    disposed = true;
    const cancel = cancelScope;
    cancelScope = null;
    cancel?.();
    rawDispose();
  };
  try {
    cancelScope = scope.onDispose(() => {
      cancelScope = null;
      safeDispose();
    });
  } catch (err) {
    safeDispose();
    throw err;
  }
  const desc = Object.getOwnPropertyDescriptor(handle, 'dispose');
  if (!desc || desc.writable) {
    handle.dispose = safeDispose;
  }
  return handle;
}

function disposeOwnedInstances(owned) {
  for (let i = owned.length - 1; i >= 0; i -= 1) {
    try {
      owned[i].dispose();
    } catch {
      // Continue disposing remaining owned instances.
    }
  }
  owned.length = 0;
}

function normalizeHeroExemplarEntry(mod) {
  const raw = mod?.ASSET_ENTRY;
  if (!raw || typeof raw !== 'object' || typeof raw.id !== 'string' || raw.id.length === 0) {
    throw new TypeError('Hero avatar exemplar module must export an ASSET_ENTRY object with a non-empty id');
  }
  const id = raw.id;
  const staticSpec = STATIC_EXEMPLAR_META[id];
  const vs = Number.isFinite(raw.voxelSizeMeters)
    ? raw.voxelSizeMeters
    : Number.isFinite(mod.VOXEL_SIZE)
      ? mod.VOXEL_SIZE
      : 0.018;

  const bounds =
    raw.bounds &&
    raw.bounds.min &&
    raw.bounds.max &&
    Number.isFinite(raw.bounds.min.y)
      ? raw.bounds
      : staticSpec.bounds;

  const colliders =
    Array.isArray(raw.colliders) && raw.colliders.length > 0
      ? raw.colliders
      : Object.freeze([
          Object.freeze({
            id: `col_${id}`,
            kind: 'aabb',
            layerMask: 1,
            isTrigger: false,
            ownerId: id,
            floorId: 0,
            revision: 1,
            tag: 'hero_avatar_exemplar',
            bounds,
          }),
        ]);

  const budget = Object.freeze({
    category: 'prop',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: PROP_CAP.maxPrimitives,
    declaredPrimitives: Math.min(PROP_CAP.maxPrimitives, staticSpec?.declaredPrimitives ?? 24),
    maxVertices: PROP_CAP.maxVertices,
    declaredVertices: Math.min(PROP_CAP.maxVertices, staticSpec?.declaredVertices ?? 2800),
    maxDrawCalls: PROP_CAP.maxDrawCalls,
    declaredDrawCalls: 2,
    sharedMaterialKeys: DEFAULT_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: vs,
    usesSmoothPrimitives: false,
    geometryPrimitives: DEFAULT_GEOMETRY_PRIMITIVES,
  });

  const iconRecipe = Object.freeze({
    recipeId: `icon_${id}`,
    assetId: id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${id}`,
    azimuthDeg: 28,
    elevationDeg: 18,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.86,
    safePaddingRatio: 0.08,
    tintChannels: DEFAULT_TINT_CHANNELS,
  });

  const rawBuildVisual = typeof raw.buildVisual === 'function' ? raw.buildVisual : mod.buildVisual;
  if (typeof rawBuildVisual !== 'function') {
    throw new TypeError(`Hero avatar exemplar "${id}" is missing buildVisual factory`);
  }

  function buildVisual(ctx = {}) {
    if (ctx === null || typeof ctx !== 'object' || Array.isArray(ctx)) {
      throw new TypeError(`buildVisual context for "${id}" must be an object`);
    }
    const scope = ctx.scope;
    const hasScope = scope !== undefined && scope !== null && typeof scope.onDispose === 'function';
    let innerCtx = ctx;
    if (hasScope) {
      innerCtx = { ...ctx };
      delete innerCtx.scope;
    }
    const handle = rawBuildVisual.call(raw, innerCtx);
    return hasScope ? bindScopeDispose(handle, scope) : handle;
  }

  function build(idOrCtx = id, ctx = {}) {
    if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
      return buildVisual(idOrCtx);
    }
    if (idOrCtx !== undefined && idOrCtx !== null && idOrCtx !== id) {
      throw new RangeError(`Asset id "${String(idOrCtx)}" does not match hero exemplar "${id}"`);
    }
    return buildVisual(ctx);
  }

  function createInstance() {
    if (typeof raw.createInstance === 'function') {
      return raw.createInstance();
    }
    return new ArticulatedCreatureSculptBase({
      id,
      name: raw.name,
      nameEn: raw.nameEn,
      lore: raw.lore,
      tags: Array.isArray(raw.tags) ? [...raw.tags] : [],
      icon: iconRecipe.recipeId,
      rigCategory: 'biped',
      voxelSize: vs,
      buildRigFn: (_materials, _vs, variantSeed = 0) => buildVisual({ lodLevel: 0, variantSeed }),
      animateRigFn: (rigHandle, animState = 'idle', elapsed = 0) => rigHandle?.animate?.(elapsed, animState),
    });
  }

  const availableActions = staticSpec?.availableActions ?? raw.availableActions ?? Object.freeze(['idle']);
  const appearanceProfile = HERO_APPEARANCE_PROFILES[id];
  if (!appearanceProfile) {
    throw new Error(`Missing hero_appearance_profiles.json entry for "${id}"`);
  }
  const modularityStatus = Object.freeze({
    exemplarId: id,
    exemplarRole: appearanceProfile.exemplarRole,
    isFullSwappableHero: false,
    isHeadOnlyExemplar: appearanceProfile.isHeadOnlyExemplar,
    isBodyReferenceExemplar: appearanceProfile.isBodyReferenceExemplar,
    statureScaleTier: appearanceProfile.statureScaleTier,
    mappedBuildId: appearanceProfile.mappedBuildId,
    mappedArchetype: appearanceProfile.mappedArchetype,
    mappedBodyProfilePreset: appearanceProfile.mappedBodyProfilePreset,
    rigBoneConvention: appearanceProfile.rigBoneConvention,
    boneCount: appearanceProfile.boneCount,
    hasPerBoneGarment: appearanceProfile.hasPerBoneGarment,
    embeddedGarmentId: appearanceProfile.embeddedGarmentId,
    characterAssemblerCompatibility: appearanceProfile.characterAssemblerCompatibility,
  });

  return Object.freeze({
    ...raw,
    contractVersion: CONTRACT_VERSION,
    id,
    packId: PACK_ID,
    category: 'prop',
    subCategory: 'avatar_hero_exemplar',
    exemplarRole: appearanceProfile.exemplarRole,
    isFullSwappableHero: false,
    appearanceProfile,
    modularityStatus,
    domain: PACK_DOMAIN,
    baseClass: 'ArticulatedCreatureSculptBase',
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    units: CANONICAL_UNITS.length,
    upAxis: CANONICAL_COORDINATES.up,
    forwardAxis: CANONICAL_COORDINATES.characterForward,
    pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
    pivot: ZERO_PIVOT,
    bounds,
    colliders,
    budget,
    iconRecipe,
    availableActions,
    createInstance,
    buildVisual,
    build,
  });
}

const RAW_MODULES = Object.freeze([
  _headStandardMod,
  _bodyPetiteMod,
  _bodyStandardMod,
  _bodyStoutMod,
]);

export const ENTRIES = Object.freeze(RAW_MODULES.map((mod) => normalizeHeroExemplarEntry(mod)));
export const entries = ENTRIES;

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: ENTRIES,

  async load(scope = null) {
    const activeEntries = Array.isArray(this?.entries) ? this.entries : ENTRIES;
    const instances = [];
    const ownedDisposables = [];
    try {
      for (const entry of activeEntries) {
        const inst = entry.createInstance();
        if (
          inst &&
          typeof inst === 'object' &&
          inst !== entry &&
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
      try {
        cancelScope = scope.onDispose(() => {
          cancelScope = null;
          dispose();
        });
      } catch (err) {
        dispose();
        throw err;
      }
    }
    return Object.freeze({
      packId: PACK_ID,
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
