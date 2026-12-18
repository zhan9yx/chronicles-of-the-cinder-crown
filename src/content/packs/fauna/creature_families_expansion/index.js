/**
 * @file src/content/packs/fauna/creature_families_expansion/index.js
 * Session 5 Phase 4 Expansion Creature Families Pack (`pack_fauna_creature_families_expansion`).
 * Pure coordinator aggregation entry over all 38 independent zero-conflict family modules
 * covering 19 expansion ecological creature families (base + elite tiers).
 */

import { ASSET_BUDGETS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _antfolkBaseMod from './fam_antfolk_base.js';
import * as _antfolkEliteMod from './fam_antfolk_elite.js';
import * as _banditBaseMod from './fam_bandit_base.js';
import * as _banditEliteMod from './fam_bandit_elite.js';
import * as _boarfolkBaseMod from './fam_boarfolk_base.js';
import * as _boarfolkEliteMod from './fam_boarfolk_elite.js';
import * as _dragonkinBaseMod from './fam_dragonkin_base.js';
import * as _dragonkinEliteMod from './fam_dragonkin_elite.js';
import * as _dryadBaseMod from './fam_dryad_base.js';
import * as _dryadEliteMod from './fam_dryad_elite.js';
import * as _fireElementalBaseMod from './fam_fire_elemental_base.js';
import * as _fireElementalEliteMod from './fam_fire_elemental_elite.js';
import * as _ghostBaseMod from './fam_ghost_base.js';
import * as _ghostEliteMod from './fam_ghost_elite.js';
import * as _ghoulBaseMod from './fam_ghoul_base.js';
import * as _ghoulEliteMod from './fam_ghoul_elite.js';
import * as _giantRatBaseMod from './fam_giant_rat_base.js';
import * as _giantRatEliteMod from './fam_giant_rat_elite.js';
import * as _goatmanBaseMod from './fam_goatman_base.js';
import * as _goatmanEliteMod from './fam_goatman_elite.js';
import * as _griffinBaseMod from './fam_griffin_base.js';
import * as _griffinEliteMod from './fam_griffin_elite.js';
import * as _harpyBaseMod from './fam_harpy_base.js';
import * as _harpyEliteMod from './fam_harpy_elite.js';
import * as _iceElementalBaseMod from './fam_ice_elemental_base.js';
import * as _iceElementalEliteMod from './fam_ice_elemental_elite.js';
import * as _manEatingPlantBaseMod from './fam_man_eating_plant_base.js';
import * as _manEatingPlantEliteMod from './fam_man_eating_plant_elite.js';
import * as _snowLeopardBaseMod from './fam_snow_leopard_base.js';
import * as _snowLeopardEliteMod from './fam_snow_leopard_elite.js';
import * as _treantBaseMod from './fam_treant_base.js';
import * as _treantEliteMod from './fam_treant_elite.js';
import * as _trollBaseMod from './fam_troll_base.js';
import * as _trollEliteMod from './fam_troll_elite.js';
import * as _vampireBaseMod from './fam_vampire_base.js';
import * as _vampireEliteMod from './fam_vampire_elite.js';
import * as _werewolfBaseMod from './fam_werewolf_base.js';
import * as _werewolfEliteMod from './fam_werewolf_elite.js';
import * as _windSpriteMod from './fam_wind_sprite.js';

export const PACK_ID = 'pack_fauna_creature_families_expansion';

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

const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const DEFAULT_GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const DEFAULT_MATERIAL_KEYS = Object.freeze(['opaque_voxel']);
const DEFAULT_TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);
const CREATURE_CAP = ASSET_BUDGETS.creature;
// Family cards not yet registered in src/ai/ecology/FamilyCatalog.js (Astra-owned). Their
// `creatureFamily` binding is parked on `pendingCreatureFamily` until Astra registers the card;
// remove the id here once `families.byCard[id]` exists. `fam_crow.js` stays unwired until its
// idle/attack clips stop producing non-finite leg rotations.
const FAMILY_CARDS_PENDING_ASTRA = new Set(['crow', 'wind_sprite']);

function normalizeBudget(raw) {
  const b = raw.budget && typeof raw.budget === "object" ? raw.budget : {};
  const vs = Number.isFinite(b.voxelSizeMeters)
    ? b.voxelSizeMeters
    : Number.isFinite(raw.voxelSizeMeters)
      ? raw.voxelSizeMeters
      : 0.02;
  const maxPrimitives = Math.min(
    CREATURE_CAP.maxPrimitives,
    Number.isFinite(b.maxPrimitives) && b.maxPrimitives > 0 ? b.maxPrimitives : CREATURE_CAP.maxPrimitives
  );
  const declaredPrimitives = Math.min(
    maxPrimitives,
    Number.isFinite(b.declaredPrimitives) && b.declaredPrimitives > 0 ? b.declaredPrimitives : 18
  );
  const maxVertices = Math.min(
    CREATURE_CAP.maxVertices,
    Number.isFinite(b.maxVertices) && b.maxVertices > 0 ? b.maxVertices : CREATURE_CAP.maxVertices
  );
  const declaredVertices = Math.min(
    maxVertices,
    Number.isFinite(b.declaredVertices) && b.declaredVertices > 0 ? b.declaredVertices : 7200
  );
  const maxDrawCalls = Math.min(
    CREATURE_CAP.maxDrawCalls,
    Number.isFinite(b.maxDrawCalls) && b.maxDrawCalls > 0 ? b.maxDrawCalls : CREATURE_CAP.maxDrawCalls
  );
  const declaredDrawCalls = Math.min(
    maxDrawCalls,
    Number.isFinite(b.declaredDrawCalls) && b.declaredDrawCalls > 0 ? b.declaredDrawCalls : 2
  );
  const sharedMaterialKeys =
    Array.isArray(b.sharedMaterialKeys) && b.sharedMaterialKeys.length > 0
      ? Object.freeze([...b.sharedMaterialKeys])
      : DEFAULT_MATERIAL_KEYS;
  const geometryPrimitives =
    Array.isArray(b.geometryPrimitives) && b.geometryPrimitives.length > 0
      ? Object.freeze([...b.geometryPrimitives])
      : DEFAULT_GEOMETRY_PRIMITIVES;
  return Object.freeze({
    category: 'creature',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives,
    declaredPrimitives,
    maxVertices,
    declaredVertices,
    maxDrawCalls,
    declaredDrawCalls,
    sharedMaterialKeys,
    instanced: false,
    voxelSizeMeters: vs,
    usesSmoothPrimitives: false,
    geometryPrimitives,
  });
}

function normalizeIconRecipe(raw) {
  if (raw.iconRecipe && typeof raw.iconRecipe === "object") return raw.iconRecipe;
  return Object.freeze({
    recipeId: `icon_${raw.id}`,
    assetId: raw.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${raw.id}`,
    azimuthDeg: 32,
    elevationDeg: 20,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.86,
    safePaddingRatio: 0.08,
    tintChannels: DEFAULT_TINT_CHANNELS,
  });
}

function normalizeCreatureMeta(raw, proto, budget) {
  if (raw.creatureMeta && typeof raw.creatureMeta === "object") return raw.creatureMeta;
  const rigCategory = proto?.rigCategory || raw.rigCategory || raw.motionProfile?.archetype || 'biped';
  const sizeTier = typeof raw.sizeTier === 'string' && raw.sizeTier ? raw.sizeTier : 'medium';
  const sockets = Array.isArray(raw.sockets) ? raw.sockets : Object.freeze([]);
  const colliders = Array.isArray(raw.colliders) ? raw.colliders : Object.freeze([]);
  const animateStates =
    Array.isArray(raw.availableActions) && raw.availableActions.length > 0
      ? Object.freeze(raw.availableActions.slice(0, 8))
      : Object.freeze(['idle', 'walk', 'run', 'attack']);
  return Object.freeze({
    rigCategory,
    sizeTier,
    voxelSizeMeters: budget.voxelSizeMeters,
    plainNamingVerified: true,
    speciesId: raw.creatureFamily?.id || raw.id,
    sockets,
    colliders,
    animateStates,
  });
}

function makeLazyCreateInstance(raw, proto, iconRecipe, budget) {
  if (!proto && typeof raw.createInstance === "function") {
    return raw.createInstance;
  }
  return function createInstance() {
    const cs = proto?.combatStats || raw.combatStats || null;
    return new ArticulatedCreatureSculptBase({
      id: proto?.id || raw.id,
      name: proto?.name || raw.name,
      nameEn: proto?.nameEn || raw.nameEn,
      lore: proto?.lore || raw.lore,
      tags: Array.isArray(proto?.tags) ? [...proto.tags] : Array.isArray(raw.tags) ? [...raw.tags] : [],
      icon: proto?.icon || iconRecipe.recipeId,
      rigCategory: proto?.rigCategory || raw.rigCategory || 'biped',
      voxelSize: Number.isFinite(proto?.voxelSize) ? proto.voxelSize : budget.voxelSizeMeters,
      combatStats: cs
        ? {
            ...cs,
            ...(cs.abilities ? { abilities: { ...cs.abilities } } : {}),
            ...(Array.isArray(cs.actions) ? { actions: [...cs.actions] } : {}),
          }
        : undefined,
      buildRigFn: proto?.buildRigFn || ((_materials, _vs, variantSeed = 0) => raw.buildVisual({ lodLevel: 0, variantSeed })),
      animateRigFn: proto?.animateRigFn || ((rigHandle, animState = "idle", elapsed = 0) => rigHandle?.animate?.(elapsed, animState)),
    });
  };
}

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

function makeNormalizedFactories(raw, mod) {
  const assetId = raw.id;
  const rawBuildVisual = typeof raw.buildVisual === 'function' ? raw.buildVisual : mod.buildVisual;
  const rawBuild = typeof raw.build === 'function' ? raw.build : mod.build;
  if (typeof rawBuildVisual !== 'function' && typeof rawBuild !== 'function') {
    throw new TypeError(`Expansion entry "${assetId}" is missing buildVisual/build factory`);
  }

  function invokeRaw(ctx) {
    if (typeof rawBuildVisual === 'function') {
      return rawBuildVisual.call(raw, ctx);
    }
    return rawBuild.call(raw, assetId, ctx);
  }

  function buildVisual(ctx = {}) {
    if (ctx === null || typeof ctx !== 'object' || Array.isArray(ctx)) {
      throw new TypeError(`buildVisual context for "${assetId}" must be an object`);
    }
    const scope = ctx.scope;
    const hasScope = scope !== undefined && scope !== null && typeof scope.onDispose === 'function';
    let innerCtx = ctx;
    if (hasScope) {
      innerCtx = { ...ctx };
      delete innerCtx.scope;
    }
    const handle = invokeRaw(innerCtx);
    return hasScope ? bindScopeDispose(handle, scope) : handle;
  }

  function build(idOrCtx = assetId, ctx = {}) {
    if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
      return buildVisual(idOrCtx);
    }
    if (idOrCtx !== undefined && idOrCtx !== null && idOrCtx !== assetId) {
      throw new RangeError(`Asset id "${String(idOrCtx)}" does not match expansion entry "${assetId}"`);
    }
    return buildVisual(ctx);
  }

  return { buildVisual, build };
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

function normalizeExpansionEntry(mod) {
  const raw = mod?.ASSET_ENTRY;
  if (!raw || typeof raw !== 'object' || typeof raw.id !== 'string' || raw.id.length === 0) {
    throw new TypeError('Expansion module must export an ASSET_ENTRY object with a non-empty id');
  }
  const proto =
    raw.polymorphicInstance instanceof ArticulatedCreatureSculptBase
      ? raw.polymorphicInstance
      : raw.archetype instanceof ArticulatedCreatureSculptBase
        ? raw.archetype
        : null;
  const budget = normalizeBudget(raw);
  const iconRecipe = normalizeIconRecipe(raw);
  const creatureMeta = normalizeCreatureMeta(raw, proto, budget);
  const pivot =
    raw.pivot &&
    Number.isFinite(raw.pivot.x) &&
    Number.isFinite(raw.pivot.y) &&
    Number.isFinite(raw.pivot.z)
      ? raw.pivot
      : ZERO_PIVOT;
  const createInstance = makeLazyCreateInstance(raw, proto, iconRecipe, budget);
  const { buildVisual, build } = makeNormalizedFactories(raw, mod);
  const familyPending = FAMILY_CARDS_PENDING_ASTRA.has(raw.creatureFamily?.id);
  const { creatureFamily, ...rawRest } = raw;
  return Object.freeze({
    ...(familyPending ? { ...rawRest, pendingCreatureFamily: creatureFamily } : raw),
    packId: PACK_ID,
    pivot,
    budget,
    iconRecipe,
    creatureMeta,
    ...(raw.variantMatrix || !mod.VARIANT_MATRIX ? {} : { variantMatrix: mod.VARIANT_MATRIX }),
    ...(raw.combatStats || !proto?.combatStats ? {} : { combatStats: proto.combatStats }),
    createInstance,
    buildVisual,
    build,
  });
}

const RAW_MODULES = Object.freeze([
  _antfolkBaseMod,
  _antfolkEliteMod,
  _banditBaseMod,
  _banditEliteMod,
  _boarfolkBaseMod,
  _boarfolkEliteMod,
  _dragonkinBaseMod,
  _dragonkinEliteMod,
  _dryadBaseMod,
  _dryadEliteMod,
  _fireElementalBaseMod,
  _fireElementalEliteMod,
  _ghostBaseMod,
  _ghostEliteMod,
  _ghoulBaseMod,
  _ghoulEliteMod,
  _giantRatBaseMod,
  _giantRatEliteMod,
  _goatmanBaseMod,
  _goatmanEliteMod,
  _griffinBaseMod,
  _griffinEliteMod,
  _harpyBaseMod,
  _harpyEliteMod,
  _iceElementalBaseMod,
  _iceElementalEliteMod,
  _manEatingPlantBaseMod,
  _manEatingPlantEliteMod,
  _snowLeopardBaseMod,
  _snowLeopardEliteMod,
  _treantBaseMod,
  _treantEliteMod,
  _trollBaseMod,
  _trollEliteMod,
  _vampireBaseMod,
  _vampireEliteMod,
  _werewolfBaseMod,
  _werewolfEliteMod,
  _windSpriteMod,
]);

export const ENTRIES = Object.freeze(RAW_MODULES.map((mod) => normalizeExpansionEntry(mod)));
export const entries = ENTRIES;

export const VARIANT_MATRICES = Object.freeze({
  cfam_antfolk_base: _antfolkBaseMod.VARIANT_MATRIX,
  cfam_antfolk_elite: _antfolkEliteMod.VARIANT_MATRIX,
  cfam_bandit_base: _banditBaseMod.VARIANT_MATRIX,
  cfam_bandit_elite: _banditEliteMod.VARIANT_MATRIX,
  cfam_boarfolk_base: _boarfolkBaseMod.VARIANT_MATRIX,
  cfam_boarfolk_elite: _boarfolkEliteMod.VARIANT_MATRIX,
  cfam_dragonkin_base: _dragonkinBaseMod.VARIANT_MATRIX,
  cfam_dragonkin_elite: _dragonkinEliteMod.VARIANT_MATRIX,
  cfam_dryad_base: _dryadBaseMod.VARIANT_MATRIX,
  cfam_dryad_elite: _dryadEliteMod.VARIANT_MATRIX,
  cfam_fire_elemental_base: _fireElementalBaseMod.VARIANT_MATRIX,
  cfam_fire_elemental_elite: _fireElementalEliteMod.VARIANT_MATRIX,
  cfam_ghost_base: _ghostBaseMod.VARIANT_MATRIX,
  cfam_ghost_elite: _ghostEliteMod.VARIANT_MATRIX,
  cfam_ghoul_base: _ghoulBaseMod.VARIANT_MATRIX,
  cfam_ghoul_elite: _ghoulEliteMod.VARIANT_MATRIX,
  cfam_giant_rat_base: _giantRatBaseMod.VARIANT_MATRIX,
  cfam_giant_rat_elite: _giantRatEliteMod.VARIANT_MATRIX,
  cfam_goatman_base: _goatmanBaseMod.VARIANT_MATRIX,
  cfam_goatman_elite: _goatmanEliteMod.VARIANT_MATRIX,
  cfam_griffin_base: _griffinBaseMod.VARIANT_MATRIX,
  cfam_griffin_elite: _griffinEliteMod.VARIANT_MATRIX,
  cfam_harpy_base: _harpyBaseMod.VARIANT_MATRIX,
  cfam_harpy_elite: _harpyEliteMod.VARIANT_MATRIX,
  cfam_ice_elemental_base: _iceElementalBaseMod.VARIANT_MATRIX,
  cfam_ice_elemental_elite: _iceElementalEliteMod.VARIANT_MATRIX,
  cfam_man_eating_plant_base: _manEatingPlantBaseMod.VARIANT_MATRIX,
  cfam_man_eating_plant_elite: _manEatingPlantEliteMod.VARIANT_MATRIX,
  cfam_snow_leopard_base: _snowLeopardBaseMod.VARIANT_MATRIX,
  cfam_snow_leopard_elite: _snowLeopardEliteMod.VARIANT_MATRIX,
  cfam_treant_base: _treantBaseMod.VARIANT_MATRIX,
  cfam_treant_elite: _treantEliteMod.VARIANT_MATRIX,
  cfam_troll_base: _trollBaseMod.VARIANT_MATRIX,
  cfam_troll_elite: _trollEliteMod.VARIANT_MATRIX,
  cfam_vampire_base: _vampireBaseMod.VARIANT_MATRIX,
  cfam_vampire_elite: _vampireEliteMod.VARIANT_MATRIX,
  cfam_werewolf_base: _werewolfBaseMod.VARIANT_MATRIX,
  cfam_werewolf_elite: _werewolfEliteMod.VARIANT_MATRIX,
  cfam_wind_sprite_base: _windSpriteMod.VARIANT_MATRIX,
});

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: '1.0.0',
  domain: 'fauna',
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: Object.freeze(['ArticulatedCreatureSculptBase']),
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
