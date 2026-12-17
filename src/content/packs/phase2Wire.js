/**
 * @file src/content/packs/phase2Wire.js
 * Lazy zero-eager-build override helper wiring Phase 2 S2/S4/S5 asset modules
 * into existing pack descriptors while preserving contract fields, budgetVariant,
 * and lazy pack chunking.
 */

import { MASTER, upgrade } from '../../core/VoxelV3SurfaceCraft.js';
import { actionNames } from '../../core/creature_motion/CreatureActions.js';
import { locomotors, motionDNA } from '../../core/creature_motion/CreatureMotionDNA.js';
import { BASE_CLASS_REGISTRY_METHODS } from './PackLoader.js';

function bindScopeDispose(handle, ctx) {
  if (handle && typeof handle.dispose === 'function' && ctx?.scope && typeof ctx.scope.onDispose === 'function') {
    const dispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(dispose);
    handle.dispose = () => {
      cancel?.();
      dispose();
    };
  }
  return handle;
}

function validBounds(b) {
  return (
    b &&
    b.min &&
    b.max &&
    Number.isFinite(b.min.x) &&
    Number.isFinite(b.min.y) &&
    Number.isFinite(b.min.z) &&
    Number.isFinite(b.max.x) &&
    Number.isFinite(b.max.y) &&
    Number.isFinite(b.max.z) &&
    b.max.x > b.min.x &&
    b.max.y > b.min.y &&
    b.max.z > b.min.z
  );
}

function spanFromBounds(b, vs) {
  const step = vs > 0 ? vs : 0.02;
  return [
    Math.max(1, Math.round((b.max.x - b.min.x) / step)),
    Math.max(1, Math.round((b.max.y - b.min.y) / step)),
    Math.max(1, Math.round((b.max.z - b.min.z) / step)),
  ];
}

function rescaleColliders(entry, bounds) {
  if (!Array.isArray(entry.colliders) || !validBounds(entry.bounds) || !validBounds(bounds)) {
    return entry.colliders;
  }
  const scalePoint = (p) =>
    Object.freeze(
      Object.fromEntries(
        ['x', 'y', 'z'].map((k) => {
          const oldSpan = entry.bounds.max[k] - entry.bounds.min[k];
          const ratio = oldSpan > 1e-6 ? (p[k] - entry.bounds.min[k]) / oldSpan : 0;
          return [k, +(bounds.min[k] + ratio * (bounds.max[k] - bounds.min[k])).toFixed(5)];
        })
      )
    );
  return Object.freeze(
    entry.colliders.map((c) =>
      c?.bounds ? Object.freeze({ ...c, bounds: Object.freeze({ min: scalePoint(c.bounds.min), max: scalePoint(c.bounds.max) }) }) : c
    )
  );
}

const KINETIC_MODE_ALIASES = Object.freeze({
  pendulum: Object.freeze({ mode: 'oscillate' }),
  swing: Object.freeze({ mode: 'oscillate' }),
  spin: Object.freeze({ mode: 'rotate' }),
  hinge: Object.freeze({ mode: 'actuator', travel: 'rotate' }),
  slide: Object.freeze({ mode: 'actuator', travel: 'slide' }),
  translate: Object.freeze({ mode: 'actuator', travel: 'slide' }),
});
const VALID_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator', 'wind']);

const AXIS_MAP = Object.freeze({
  x: Object.freeze([1, 0, 0]),
  y: Object.freeze([0, 1, 0]),
  z: Object.freeze([0, 0, 1]),
  '-x': Object.freeze([-1, 0, 0]),
  '-y': Object.freeze([0, -1, 0]),
  '-z': Object.freeze([0, 0, -1]),
});

function toVec3(v) {
  if (typeof v === 'string') return AXIS_MAP[v.trim().toLowerCase()] ?? null;
  if (Array.isArray(v) && v.length === 3 && v.every(Number.isFinite)) return Object.freeze([v[0], v[1], v[2]]);
  if (v && typeof v === 'object' && [v.x, v.y, v.z].every(Number.isFinite)) return Object.freeze([v.x, v.y, v.z]);
  return null;
}

function normalizeKineticParts(parts) {
  if (!Array.isArray(parts) || parts.length === 0) return parts;
  const seen = new Set();
  const out = [];
  for (const p of parts) {
    if (!p || typeof p !== 'object' || typeof p.node !== 'string' || !p.node || seen.has(p.node)) continue;
    seen.add(p.node);
    const alias = KINETIC_MODE_ALIASES[p.mode];
    const mode = alias ? alias.mode : VALID_KINETIC_MODES.has(p.mode) ? p.mode : 'actuator';
    const next = { ...p, mode };
    const axis = toVec3(p.axis);
    next.axis = axis && axis[0] * axis[0] + axis[1] * axis[1] + axis[2] * axis[2] >= 1e-10 ? axis : AXIS_MAP.y;
    if (p.pivot !== undefined) {
      const piv = toVec3(p.pivot);
      if (piv) next.pivot = piv;
      else delete next.pivot;
    }
    if (next.speed === undefined && Number.isFinite(p.speedRadPerSec ?? p.speedMetersPerSec)) {
      next.speed = p.speedRadPerSec ?? p.speedMetersPerSec;
    }
    if (next.amplitude === undefined) {
      const span =
        Number.isFinite(p.maxAngleRad) && Number.isFinite(p.minAngleRad)
          ? Math.max(Math.abs(p.maxAngleRad), Math.abs(p.minAngleRad))
          : Number.isFinite(p.maxOffset) && Number.isFinite(p.minOffset)
            ? p.maxOffset - p.minOffset
            : undefined;
      if (Number.isFinite(span) && span !== 0) next.amplitude = span;
    }
    if (!Number.isFinite(next.phase ?? 0)) delete next.phase;
    if (!Number.isFinite(next.amplitude ?? 1)) delete next.amplitude;
    if (!Number.isFinite(next.speed ?? 1)) delete next.speed;
    if (alias?.travel && next.travel === undefined) next.travel = alias.travel;
    if (mode !== 'actuator') {
      delete next.travel;
      delete next.cycleSeconds;
    } else {
      if (next.travel !== undefined && next.travel !== 'slide' && next.travel !== 'rotate') delete next.travel;
      if (next.cycleSeconds !== undefined && !(Number.isFinite(next.cycleSeconds) && next.cycleSeconds > 0)) {
        delete next.cycleSeconds;
      }
    }
    if (next.wind !== undefined && mode !== 'wind' && mode !== 'rotate') delete next.wind;
    if (mode === 'wind' && next.wind !== true) next.wind = true;
    out.push(Object.freeze(next));
  }
  return Object.freeze(out);
}

function wireCraftEntry(entry, cfg) {
  const { mod, vs, span, bounds: cfgBounds, kineticParts: cfgKp, furnishingMeta: cfgFm, interactionSockets: cfgSock, articulations: cfgArt } = cfg;
  const def = mod.default;
  const rawBuild = typeof mod.build === 'function' ? mod.build : typeof def?.build === 'function' ? def.build : null;
  if (!rawBuild) return entry;

  const baseEntry = entry.budgetVariant ?? entry;
  const useVs = vs > 0 ? vs : entry.budget?.voxelSizeMeters ?? 0.02;
  const useSpan = Array.isArray(span) && span.length === 3 ? span : validBounds(cfgBounds) ? spanFromBounds(cfgBounds, useVs) : [32, 32, 32];

  const modWaterLayout = mod.waterLayout ?? def?.waterLayout ?? null;
  const modAtomic = mod.atomicSpec ?? def?.atomicSpec ?? null;
  const modFurn = mod.furnishingMeta ?? def?.furnishingMeta ?? cfgFm ?? null;
  const modSpec = mod.spec ?? def?.spec ?? null;
  const modFacade = mod.facadePlan ?? def?.facadePlan ?? null;
  const modInterior = mod.interiorMeta ?? def?.interiorMeta ?? null;
  const modFacilities = mod.facilities ?? def?.facilities ?? null;
  const modKinetic = mod.kineticMetadata ?? def?.kineticMetadata ?? null;
  const modKineticParts = mod.kineticParts ?? def?.kineticParts ?? cfgKp ?? null;
  const modBuilding = mod.buildingMeta ?? def?.buildingMeta ?? null;

  const buildFn = (id, ctx = {}) => {
    let handle = rawBuild(id, ctx);
    if (!handle || (!handle.stats && !handle.object3D && !handle.buffers)) {
      handle = rawBuild(ctx);
    }
    if (handle) {
      handle.craftTier = MASTER;
      if (modAtomic && !handle.atomicSpec) handle.atomicSpec = modAtomic;
      if (modWaterLayout && !handle.waterLayout) handle.waterLayout = modWaterLayout;
      if (handle.waterLayout && handle.waterFeatures) delete handle.waterFeatures;
      if (Array.isArray(handle.kineticParts) && handle.kineticParts.length) {
        handle.kineticParts = normalizeKineticParts(handle.kineticParts);
      }
    }
    return handle;
  };

  const upgraded = upgrade(baseEntry, buildFn, useVs, useSpan);
  const outBounds = validBounds(cfgBounds) ? cfgBounds : upgraded.bounds;
  const outColliders = validBounds(cfgBounds) ? rescaleColliders(baseEntry, cfgBounds) : upgraded.colliders;
  const mergedFurn =
    modFurn || cfgSock || cfgArt
      ? Object.freeze({
          ...(upgraded.furnishingMeta ?? {}),
          ...(modFurn ?? {}),
          ...(cfgSock && !modFurn?.interactionSockets ? { interactionSockets: cfgSock } : {}),
          ...(cfgArt && !modFurn?.articulations ? { articulations: cfgArt } : {}),
          ...(outColliders ? { colliders: outColliders } : {}),
          heightM: +(outBounds.max.y - outBounds.min.y).toFixed(5),
        })
      : upgraded.furnishingMeta;

  const out = {
    ...upgraded,
    bounds: outBounds,
    ...(outColliders ? { colliders: outColliders } : {}),
    budgetVariant: baseEntry,
    allowSubmergedBelowZero: outBounds.min.y < 0 ? true : false,
    ...(modBuilding ? { buildingMeta: modBuilding } : {}),
    ...(modSpec ? { spec: modSpec } : {}),
    ...(modFacade ? { facadePlan: modFacade } : {}),
    ...(modInterior ? { interiorMeta: modInterior } : {}),
    ...(modFacilities ? { facilities: modFacilities } : {}),
    ...(modKinetic ? { kineticMetadata: modKinetic } : {}),
    ...(Array.isArray(modKineticParts) && modKineticParts.length
      ? { kineticParts: normalizeKineticParts(modKineticParts) }
      : {}),
    ...(modAtomic && modAtomic.version === 1 ? { atomicSpec: modAtomic } : {}),
    ...(mergedFurn ? { furnishingMeta: mergedFurn } : {}),
    ...(mergedFurn?.interactionSockets ? { interactionSockets: mergedFurn.interactionSockets } : {}),
    ...(modWaterLayout ? { waterLayout: modWaterLayout } : {}),
  };
  if (out.waterLayout) delete out.waterFeatures;
  return Object.freeze(out);
}

function wireCreatureEntry(entry, cfg) {
  const { mod, vs, bounds: cfgBounds } = cfg;
  const def = mod.default && typeof mod.default === 'object' ? mod.default : {};
  const rawBuildVisual =
    typeof mod.buildVisual === 'function'
      ? mod.buildVisual
      : typeof def.buildVisual === 'function'
        ? def.buildVisual
        : typeof mod.build === 'function'
          ? mod.build
          : null;
  if (!rawBuildVisual) return entry;

  const baseEntry = entry.budgetVariant ?? entry;
  const useBounds = validBounds(def.bounds) ? def.bounds : validBounds(cfgBounds) ? cfgBounds : entry.bounds;
  const useVs = mod.VOXEL_SIZE ?? vs ?? def.budget?.voxelSizeMeters ?? entry.budget?.voxelSizeMeters;
  const useColliders = rescaleColliders(baseEntry, useBounds);
  const createInstance =
    typeof entry.createInstance === 'function'
      ? entry.createInstance
      : typeof mod.createInstance === 'function'
        ? mod.createInstance
        : typeof def.createInstance === 'function'
          ? def.createInstance
          : undefined;

  const modActions = mod.AVAILABLE_ACTIONS ?? def.availableActions;
  const rawMergedActions = [
    ...(Array.isArray(entry.availableActions) ? entry.availableActions : []),
    ...(Array.isArray(modActions) ? modActions : []),
  ].filter((k) => typeof k === 'string' && Object.hasOwn(actionNames, k));
  const mergedActions = rawMergedActions.length ? Object.freeze([...new Set(rawMergedActions)]) : undefined;

  const modMotion = mod.MOTION_PROFILE ?? def.motionProfile;
  let useMotion = entry.motionProfile;
  if (modMotion && typeof modMotion === 'object' && Object.hasOwn(locomotors, modMotion.archetype)) {
    const familyOk = !entry.creatureFamily || !entry.motionProfile?.archetype || modMotion.archetype === entry.motionProfile.archetype;
    if (familyOk) {
      try {
        motionDNA(modMotion);
        useMotion = modMotion;
      } catch (_err) {
        useMotion = entry.motionProfile;
      }
    }
  }

  const out = {
    ...entry,
    craftTier: MASTER,
    bounds: useBounds,
    ...(useColliders ? { colliders: useColliders } : {}),
    budgetVariant: baseEntry,
    ...(useVs ? { budget: Object.freeze({ ...(entry.budget ?? {}), voxelSizeMeters: useVs }) } : {}),
    ...(entry.creatureMeta
      ? {
          creatureMeta: Object.freeze({
            ...entry.creatureMeta,
            ...(useColliders ? { colliders: useColliders } : {}),
            ...(useVs ? { voxelSizeMeters: useVs } : {}),
          }),
        }
      : {}),
    ...(useMotion ? { motionProfile: useMotion } : {}),
    ...(mergedActions ? { availableActions: mergedActions } : {}),
    ...(mod.MOTION_FIT ?? def.motionFit ? { motionFit: mod.MOTION_FIT ?? def.motionFit } : {}),
    ...(def.rigSchema ? { rigSchema: def.rigSchema } : {}),
    ...(def.variantMatrix ?? mod.VARIANT_MATRIX ? { variantMatrix: def.variantMatrix ?? mod.VARIANT_MATRIX } : {}),
    ...(createInstance ? { createInstance } : {}),
    buildVisual(ctx = {}) {
      if (ctx.contractBudget && typeof baseEntry.buildVisual === 'function') {
        return baseEntry.buildVisual(ctx);
      }
      const nextCtx = mergedActions && !ctx.availableActions ? { ...ctx, availableActions: mergedActions } : ctx;
      const handle = rawBuildVisual(nextCtx);
      if (handle && mergedActions && Array.isArray(handle.availableActions) && Object.isExtensible(handle)) {
        const filtered = [...new Set([...handle.availableActions, ...mergedActions])].filter((k) =>
          Object.hasOwn(actionNames, k)
        );
        handle.availableActions = Object.freeze(filtered);
      }
      return bindScopeDispose(handle, ctx);
    },
  };
  return Object.freeze(out);
}

/**
 * Wrap a pack descriptor lazily, applying Phase 2 module overrides by entry.id.
 * @param {object} basePack
 * @param {Record<string, { mod: object, creature?: boolean, vs?: number, span?: number[], bounds?: object }>} overrides
 */
export function applyPhase2Pack(basePack, overrides) {
  if (!basePack || !Array.isArray(basePack.entries) || !overrides) return basePack;
  const entries = Object.freeze(
    basePack.entries.map((entry) => {
      if (!entry?.id || !Object.hasOwn(overrides, entry.id)) return entry;
      const cfg = overrides[entry.id];
      return cfg.creature ? wireCreatureEntry(entry, cfg) : wireCraftEntry(entry, cfg);
    })
  );

  const wrapped = {
    ...basePack,
    entries,
    async load(scope = null) {
      const baseLoaded = typeof basePack.load === 'function' ? await basePack.load(scope) : null;
      const instances = Object.freeze(
        entries.map((e) => (typeof e.createInstance === 'function' ? e.createInstance() : e))
      );
      if (baseLoaded && typeof baseLoaded === 'object') {
        return Object.freeze({
          ...baseLoaded,
          entries,
          instances,
          dispose() {
            baseLoaded.dispose?.();
          },
        });
      }
      let disposed = false;
      const dispose = () => {
        disposed = true;
      };
      if (scope && !scope.disposed && typeof scope.onDispose === 'function') {
        scope.onDispose(dispose);
      }
      return Object.freeze({
        packId: basePack.packId,
        entries,
        instances,
        get disposed() {
          return disposed;
        },
        dispose,
      });
    },
  };

  if (typeof basePack.registerInto === 'function') {
    const canUseMap = entries.every((e) => e?.baseClass && Object.hasOwn(BASE_CLASS_REGISTRY_METHODS, e.baseClass));
    if (canUseMap) {
      wrapped.registerInto = (registry) => {
        if (!registry || typeof registry !== 'object') {
          throw new TypeError('Target WorldContentRegistry instance is required');
        }
        let count = 0;
        for (const entry of entries) {
          const method = BASE_CLASS_REGISTRY_METHODS[entry.baseClass];
          if (typeof registry[method] !== 'function') {
            throw new TypeError(`Target WorldContentRegistry must expose ${method}()`);
          }
          registry[method](typeof entry.createInstance === 'function' ? entry.createInstance() : entry);
          count += 1;
        }
        return count;
      };
    }
  }

  return Object.freeze(wrapped);
}
