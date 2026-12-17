import { readComplexPlan } from '../world/architecture/ComplexPlan.js';
import { createComplexSite } from '../world/complex/ComplexSite.js';
import { createComplexStream } from '../world/complex/ComplexStream.js';
import { readDormantSite, restoreSiteChanges } from '../world/complex/SiteChanges.js';
import { PrototypeLibrary, reviewComplexCompatibility } from '../world/complex/PrototypeLibrary.js';
import { sitePoint } from '../world/complex/SiteFit.js';
import { walkProfile, endpointKey } from '../world/complex/PortalProof.js';
import { parsePlacementTransform } from './SpatialEvidence.js';
import { computeCanonicalStateHash } from '../network/WireProtocol.js';

const ACCESSOR = Symbol('complex_accessor');
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const PILOT_PLAN_IDS = new Set(['courtyard_hotel', 'palace_precinct']);
const EXPECTED_LOD_VOXEL_SIZE_M = Object.freeze([0.1, 0.2, 0.25]);
const GENERATION_KEYS = Object.freeze([
  'generatorVersion',
  'hubTopologyVersion',
  'locationVersion',
  'plantProfileVersion',
  'rarityPlanVersion',
]);
const HEX64 = /^[0-9a-f]{64}$/;
const SIZE_TOL_M = 1e-3;
const EPS = 1e-9;
const MAX_SAFE_TREE_DEPTH = 8;

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const isNonEmptyString = (value) => typeof value === 'string' && value.trim().length > 0;
const isSafeInt = (value) => typeof value === 'number' && Number.isSafeInteger(value);
const isSafeRev = (value) => isSafeInt(value) && value >= 0;

function rejection(message, details = {}) {
  const error = Error(message);
  if (details.reason !== undefined) error.reason = details.reason;
  if (details.compatibility !== undefined) error.compatibility = details.compatibility;
  if (details.findings !== undefined) error.findings = details.findings;
  return error;
}

function makeGap(moduleId, reason, detail = undefined) {
  return Object.freeze({
    module: moduleId,
    path: Object.freeze([moduleId]),
    reason,
    blocking: true,
    ...(detail !== undefined ? { detail } : {}),
  });
}

function isPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function readOwnData(obj, key) {
  if (!obj || typeof obj !== 'object' || DANGEROUS_KEYS.has(key)) return undefined;
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return undefined;
  if (!hasOwn(desc, 'value')) return ACCESSOR;
  return desc.enumerable ? desc.value : undefined;
}

function inspectOwnDataRecord(raw) {
  if (!isPlainRecord(raw)) return { ok: false, reason: 'not_plain_record' };
  const keys = Reflect.ownKeys(raw);
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (typeof key !== 'string' || DANGEROUS_KEYS.has(key)) {
      return { ok: false, reason: 'dangerous_property', key: String(key) };
    }
    const desc = Object.getOwnPropertyDescriptor(raw, key);
    if (!desc) continue;
    if (!hasOwn(desc, 'value')) return { ok: false, reason: 'accessor_property', key };
    if (desc.enumerable) out[key] = desc.value;
  }
  return { ok: true, value: out };
}

function readDenseArray(raw) {
  if (!Array.isArray(raw)) return null;
  const out = new Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(raw, i);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return null;
    out[i] = desc.value;
  }
  return out;
}

function isSafePlainTree(value, depth = 0) {
  if (depth > MAX_SAFE_TREE_DEPTH) return false;
  if (value === null || typeof value !== 'object') return true;
  if (Array.isArray(value)) {
    const items = readDenseArray(value);
    if (!items) return false;
    for (let i = 0; i < items.length; i += 1) {
      if (!isSafePlainTree(items[i], depth + 1)) return false;
    }
    return true;
  }
  const checked = inspectOwnDataRecord(value);
  if (!checked.ok) return false;
  const values = Object.values(checked.value);
  for (let i = 0; i < values.length; i += 1) {
    if (!isSafePlainTree(values[i], depth + 1)) return false;
  }
  return true;
}

function currentWorldKey(game) {
  const worldId = game?.activeWorldId ?? null;
  const seed = game?.seed ?? null;
  return JSON.stringify([typeof worldId === 'string' ? worldId : null, isSafeInt(seed) || typeof seed === 'string' ? seed : null]);
}

function readComplexConfigs(game) {
  if (!game || typeof game !== 'object') return [];
  const ports = game.worldPorts;
  if (ports === undefined || ports === null) return [];
  if (typeof ports !== 'object' || Array.isArray(ports)) throw TypeError('Invalid complex port container');
  if (isPlainRecord(ports)) {
    const keys = Reflect.ownKeys(ports);
    for (let i = 0; i < keys.length; i += 1) {
      if (typeof keys[i] === 'string' && DANGEROUS_KEYS.has(keys[i])) {
        throw TypeError('Invalid complex port container');
      }
    }
  }
  const raw = readOwnData(ports, 'complexes');
  if (raw === ACCESSOR) throw TypeError('Invalid complex port list');
  if (raw === undefined) return [];
  const list = readDenseArray(raw);
  if (!list) throw TypeError('Invalid complex port list');
  return list;
}

function deriveGameWorldContext(game, seed) {
  const out = {};
  const gen = game?.worldInstance?.generation ?? game?.generation;
  if (gen && typeof gen === 'object' && !Array.isArray(gen)) {
    for (let i = 0; i < GENERATION_KEYS.length; i += 1) {
      const key = GENERATION_KEYS[i];
      const val = readOwnData(gen, key);
      if (val !== undefined && val !== ACCESSOR) out[key] = val;
    }
  }
  if (isNonEmptyString(seed)) out.worldSeed = seed.trim();
  else if (isSafeInt(seed)) out.worldSeed = String(seed);
  return out;
}

function readOptionalRevisionPair(sources, keys, conflictReason, addGap, moduleId) {
  let resolved;
  for (let s = 0; s < sources.length; s += 1) {
    const src = sources[s];
    if (!src) continue;
    for (let k = 0; k < keys.length; k += 1) {
      const key = keys[k];
      if (!hasOwn(src, key) || src[key] === undefined) continue;
      const val = src[key];
      if (!isSafeRev(val)) {
        addGap(moduleId, 'invalid_spatial_revision', key, true);
        return undefined;
      }
      if (resolved !== undefined && resolved !== val) {
        addGap(moduleId, conflictReason, key, true);
        return undefined;
      }
      resolved = val;
    }
  }
  return resolved;
}

function readEvidenceRevision(evidence, disposedReason, invalidReason) {
  if (!evidence || typeof evidence !== 'object' || typeof evidence.getRevision !== 'function') {
    return { ok: false, reason: invalidReason, revision: null, disposed: false };
  }
  let stats = null;
  if (typeof evidence.getStats === 'function') {
    try {
      stats = evidence.getStats();
    } catch {
      return { ok: false, reason: invalidReason, revision: null, disposed: false };
    }
  }
  if (stats && stats.disposed === true) {
    return { ok: false, reason: disposedReason, revision: null, disposed: true };
  }
  let rev;
  try {
    rev = evidence.getRevision();
  } catch {
    return { ok: false, reason: invalidReason, revision: null, disposed: false };
  }
  if (!isSafeRev(rev)) {
    return { ok: false, reason: invalidReason, revision: null, disposed: false };
  }
  return { ok: true, reason: null, revision: rev, disposed: false };
}

function readVisibilityRevision(spatialEvidence, visibilityEvidence) {
  if (visibilityEvidence !== undefined) {
    return readEvidenceRevision(visibilityEvidence, 'visibility_evidence_disposed', 'invalid_visibility_evidence');
  }
  if (spatialEvidence && typeof spatialEvidence.getVisibilityRevision === 'function') {
    let rev;
    try {
      rev = spatialEvidence.getVisibilityRevision();
    } catch {
      return { ok: false, reason: 'invalid_visibility_evidence', revision: null, disposed: false };
    }
    if (!isSafeRev(rev)) {
      return { ok: false, reason: 'invalid_visibility_evidence', revision: null, disposed: false };
    }
    return { ok: true, reason: null, revision: rev, disposed: false };
  }
  return { ok: true, reason: null, revision: null, disposed: false };
}

function inspectConfigEnvelope(rawConfig, game, seed, plan, planDigest, hasPreparedProto) {
  const checked = inspectOwnDataRecord(rawConfig);
  const planCap = `complex.${plan.id}`;
  if (!checked.ok) {
    return {
      ok: false,
      cfg: null,
      isPilot: PILOT_PLAN_IDS.has(plan.id),
      usesCompatibilityGate: true,
      worldContext: {},
      boundWorldId: null,
      review: null,
      reviewDigestsValid: false,
      supported: undefined,
      spatialOptions: {},
      domainId: 0,
      floorId: 0,
      expectedSweepRev: undefined,
      expectedVisibilityRev: undefined,
      gaps: Object.freeze([makeGap(planCap, 'invalid_config', checked.reason)]),
      fatalReasons: new Set(['invalid_config']),
    };
  }

  const cfg = checked.value;
  const gaps = [];
  const fatalReasons = new Set();
  const addGap = (mod, reason, detail, fatal = false) => {
    gaps.push(makeGap(mod, reason, detail));
    if (fatal) fatalReasons.add(reason);
  };

  if (cfg.pilot !== undefined && typeof cfg.pilot !== 'boolean') {
    addGap(planCap, 'invalid_config', 'pilot', true);
  }
  const isPilot = PILOT_PLAN_IDS.has(plan.id) || cfg.pilot === true;
  if (cfg.pilot === true && !PILOT_PLAN_IDS.has(plan.id)) {
    addGap(planCap, 'unsupported_pilot_plan', plan.id, true);
  }

  if (!isNonEmptyString(cfg.siteId)) {
    addGap(planCap, 'invalid_site_id', undefined, true);
  }
  if (cfg.planId !== undefined && cfg.planId !== plan.id) {
    addGap(planCap, 'plan_mismatch', undefined, true);
  }
  if (cfg.version !== undefined && cfg.version !== plan.revision) {
    addGap(planCap, 'version_mismatch', 'version', true);
  }
  if (cfg.revision !== undefined && cfg.revision !== plan.revision) {
    addGap(planCap, 'version_mismatch', 'revision', true);
  }
  if (cfg.planDigest !== undefined && cfg.planDigest !== planDigest) {
    addGap(planCap, 'digest_mismatch', 'planDigest', true);
  }
  if (cfg.loadPrototypes !== undefined && typeof cfg.loadPrototypes !== 'boolean') {
    addGap(planCap, 'invalid_config', 'loadPrototypes', true);
  }
  if (cfg.requireCompatibility !== undefined && typeof cfg.requireCompatibility !== 'boolean') {
    addGap(planCap, 'invalid_config', 'requireCompatibility', true);
  }

  // Never permit forged bypass booleans to weaken admission.
  for (const bypassKey of ['skipReview', 'skipSpatial', 'bypass', 'allowUnverified', 'selfApprove']) {
    if (cfg[bypassKey] === true) {
      addGap(planCap, 'forged_bypass_flag', bypassKey, true);
    }
  }

  if (cfg.prototypeLibrary !== undefined && !(cfg.prototypeLibrary instanceof PrototypeLibrary)) {
    throw TypeError('Invalid complex prototype library ' + String(cfg.siteId ?? plan.id));
  }
  if (cfg.library !== undefined && !(cfg.library instanceof Map) && !(cfg.library instanceof PrototypeLibrary)) {
    addGap(planCap, 'invalid_library', undefined, true);
  }
  if (cfg.prototypeLibrary && cfg.library !== undefined && cfg.library !== cfg.prototypeLibrary) {
    addGap(planCap, 'conflicting_library', undefined, true);
  }
  const hasProtoSource = Boolean(
    cfg.prototypeLibrary || cfg.library instanceof PrototypeLibrary || cfg.loadPrototypes === true || hasPreparedProto
  );
  if (isPilot && !hasProtoSource) {
    addGap(planCap, 'missing_prototype_library', undefined, true);
  }

  if (cfg.prototypeDigests !== undefined && !isSafePlainTree(cfg.prototypeDigests)) {
    addGap(planCap, 'invalid_config', 'prototypeDigests', true);
  }
  if (cfg.transform !== undefined && !isSafePlainTree(cfg.transform)) {
    addGap(planCap, 'invalid_config', 'transform', true);
  }
  if (cfg.protectedAreas !== undefined && !isSafePlainTree(cfg.protectedAreas)) {
    addGap(planCap, 'invalid_config', 'protectedAreas', true);
  }

  let supported = undefined;
  if (cfg.supported !== undefined) {
    const supCheck = inspectOwnDataRecord(cfg.supported);
    if (!supCheck.ok) {
      addGap(planCap, 'invalid_supported', supCheck.reason, true);
    } else {
      supported = supCheck.value;
      if (hasOwn(supported, 'requireVerified') && supported.requireVerified !== undefined && supported.requireVerified !== true) {
        addGap(planCap, 'invalid_supported', 'forged_require_verified', true);
      }
      if (supported.skipReview === true || supported.allowUnverified === true) {
        addGap(planCap, 'forged_bypass_flag', 'supported', true);
      }
    }
  }

  let review = null;
  let reviewDigestsValid = false;
  if (cfg.review !== undefined && cfg.review !== null) {
    const revCheck = inspectOwnDataRecord(cfg.review);
    if (!revCheck.ok) {
      addGap(planCap, 'invalid_review', revCheck.reason, true);
    } else {
      review = revCheck.value;
      if (hasOwn(review, 'selfReported') && review.selfReported !== undefined) {
        if (typeof review.selfReported !== 'boolean') {
          addGap(planCap, 'invalid_review', 'selfReported', true);
        } else if (review.selfReported === true) {
          addGap(planCap, 'self_reported', 'selfReported', true);
        }
      }
      if (review.selfApproved === true) {
        addGap(planCap, 'self_reported', 'selfApproved', true);
      }
      if (typeof review.status === 'boolean') {
        addGap(planCap, 'forged_boolean_status', 'status', true);
      }
      if (review.scope === 'module' || review.scope === 'partial') {
        addGap(planCap, 'whole_site_unverified', `scope_${review.scope}`, true);
      } else if (review.scope !== undefined && typeof review.scope !== 'string') {
        addGap(planCap, 'invalid_review', 'scope', true);
      }
      if (review.wholeSite === false) {
        addGap(planCap, 'whole_site_unverified', 'wholeSite_false', true);
      } else if (review.wholeSite !== undefined && typeof review.wholeSite !== 'boolean') {
        addGap(planCap, 'invalid_review', 'wholeSite', true);
      }
      if (review.admission !== undefined) {
        const admCheck = inspectOwnDataRecord(review.admission);
        if (!admCheck.ok) {
          addGap(planCap, 'invalid_review', 'admission', true);
        } else if (admCheck.value.ok === false) {
          addGap(planCap, 'whole_site_unverified', 'admission_blocked', true);
        }
      }
      if (review.findings !== undefined && !isSafePlainTree(review.findings)) {
        addGap(planCap, 'invalid_review', 'findings', true);
      }
      if (review.digests !== undefined) {
        const digCheck = inspectOwnDataRecord(review.digests);
        if (!digCheck.ok) {
          addGap(planCap, 'invalid_review', 'digests', true);
        } else {
          reviewDigestsValid = plan.modules.every(({ id }) => {
            const arr = readDenseArray(digCheck.value[id]);
            return Boolean(arr && arr.length === 3 && arr.every((d) => typeof d === 'string' && HEX64.test(d)) &&
              arr[0] === arr[1] && arr[1] === arr[2]);
          });
        }
      }
    }
  }

  let worldContext = {};
  let explicitWorld = null;
  if (cfg.world !== undefined) {
    const worldCheck = inspectOwnDataRecord(cfg.world);
    if (!worldCheck.ok || !isSafePlainTree(cfg.world)) {
      addGap('world', 'invalid_world', worldCheck.ok ? 'nested_invalid_world' : worldCheck.reason, true);
    } else {
      explicitWorld = worldCheck.value;
      worldContext = { ...explicitWorld };
    }
  } else {
    worldContext = deriveGameWorldContext(game, seed);
  }

  const rawGameWorldId = game?.activeWorldId;
  let gameWorldId;
  if (rawGameWorldId !== undefined && rawGameWorldId !== null) {
    if (!isNonEmptyString(rawGameWorldId)) addGap('world', 'invalid_world', 'activeWorldId', true);
    else gameWorldId = rawGameWorldId;
  }
  const readWorldIdField = (value, label) => {
    if (value === undefined) return undefined;
    if (!isNonEmptyString(value)) {
      addGap('world', 'invalid_world', label, true);
      return undefined;
    }
    return value;
  };
  const cfgWorldId = readWorldIdField(cfg.worldId, 'worldId');
  const nestedWorldId = explicitWorld ? readWorldIdField(explicitWorld.worldId, 'world.worldId') : undefined;
  const reviewWorldId = review ? readWorldIdField(review.worldId, 'review.worldId') : undefined;

  const worldIdCandidates = [gameWorldId, cfgWorldId, nestedWorldId, reviewWorldId].filter((v) => v !== undefined);
  for (let i = 1; i < worldIdCandidates.length; i += 1) {
    if (worldIdCandidates[i] !== worldIdCandidates[0]) {
      addGap('world', 'world_mismatch', 'worldId', true);
      break;
    }
  }
  const explicitWorldId = cfgWorldId ?? nestedWorldId;
  const boundWorldId = explicitWorldId ?? gameWorldId ?? null;

  const readSeedField = (value, label) => {
    if (value === undefined) return undefined;
    if (!isNonEmptyString(value)) {
      addGap('world', 'invalid_world', label, true);
      return undefined;
    }
    return value.trim();
  };
  const cfgWorldSeed = readSeedField(cfg.worldSeed, 'worldSeed');
  const reviewWorldSeed = review ? readSeedField(review.worldSeed, 'review.worldSeed') : undefined;
  const ctxWorldSeed = isNonEmptyString(worldContext.worldSeed) ? worldContext.worldSeed.trim() : undefined;
  const genWorldSeedRaw = readOwnData(game?.worldInstance?.generation, 'worldSeed');
  if (genWorldSeedRaw === ACCESSOR) addGap('world', 'invalid_world', 'generation.worldSeed', true);
  const genWorldSeed = isNonEmptyString(genWorldSeedRaw) ? genWorldSeedRaw.trim() : undefined;
  if (cfgWorldSeed !== undefined && ctxWorldSeed !== undefined && cfgWorldSeed !== ctxWorldSeed) {
    addGap('world', 'world_mismatch', 'worldSeed', true);
  }
  if (reviewWorldSeed !== undefined) {
    const targetSeed = ctxWorldSeed ?? cfgWorldSeed ?? (isNonEmptyString(seed) ? seed.trim() : isSafeInt(seed) ? String(seed) : undefined);
    if (targetSeed === undefined || reviewWorldSeed !== targetSeed) {
      addGap('world', 'world_mismatch', 'review.worldSeed', true);
    }
  }
  if (genWorldSeed !== undefined && ctxWorldSeed !== undefined && genWorldSeed !== ctxWorldSeed) {
    addGap('world', 'world_mismatch', 'generation.worldSeed', true);
  }

  let spatialOptions = {};
  if (cfg.spatialOptions !== undefined) {
    const optCheck = inspectOwnDataRecord(cfg.spatialOptions);
    if (!optCheck.ok) {
      addGap(planCap, 'invalid_spatial_options', optCheck.reason, true);
    } else {
      spatialOptions = optCheck.value;
    }
  }
  const domainId = spatialOptions.domainId === undefined ? 0 : spatialOptions.domainId;
  const floorId = spatialOptions.floorId === undefined ? 0 : spatialOptions.floorId;
  if (!isSafeInt(domainId)) addGap(planCap, 'invalid_domain', 'spatialOptions.domainId', true);
  if (!isSafeInt(floorId)) addGap(planCap, 'invalid_floor', 'spatialOptions.floorId', true);

  const expectedSweepRev = readOptionalRevisionPair(
    [cfg, spatialOptions, review],
    ['spatialRevision', 'sweepRevision', 'expectedRevision'],
    'spatial_revision_conflict',
    addGap,
    planCap
  );
  const expectedVisibilityRev = readOptionalRevisionPair(
    [cfg, spatialOptions, review],
    ['visibilityRevision'],
    'visibility_revision_conflict',
    addGap,
    planCap
  );

  const usesCompatibilityGate = Boolean(
    isPilot ||
    hasProtoSource ||
    cfg.world !== undefined ||
    cfg.supported !== undefined ||
    cfg.requireCompatibility === true ||
    (review && review.reviewer !== undefined) ||
    cfg.measurements !== undefined ||
    cfg.spatialEvidence !== undefined ||
    cfg.visibilityEvidence !== undefined ||
    cfg.worldId !== undefined ||
    cfg.worldSeed !== undefined
  );

  if (isPilot) {
    if (!explicitWorld) addGap('world', 'missing_world_binding', 'world', true);
    if (!boundWorldId || (gameWorldId !== undefined && explicitWorldId === undefined)) {
      addGap('world', 'missing_world_binding', 'worldId', true);
    }
    if (explicitWorld && !isNonEmptyString(explicitWorld.worldSeed)) {
      addGap('world', 'missing_world_binding', 'worldSeed', true);
    }
    if (typeof cfg.sample !== 'function') {
      addGap(planCap, 'missing_terrain_sampler', undefined, true);
    }
    if (cfg.spatialEvidence === undefined) {
      addGap(planCap, 'missing_spatial_evidence', undefined, true);
    }
    if (!review || !isNonEmptyString(review.reviewer)) {
      addGap(planCap, 'missing_reviewer', undefined, false);
    }
  }

  return {
    ok: gaps.length === 0,
    cfg,
    isPilot,
    usesCompatibilityGate,
    worldContext,
    boundWorldId,
    review,
    reviewDigestsValid,
    supported,
    spatialOptions,
    domainId,
    floorId,
    expectedSweepRev,
    expectedVisibilityRev,
    gaps: Object.freeze(gaps),
    fatalReasons,
  };
}

function mergeCompatibility(base, extraGaps) {
  if (!extraGaps.length) return base;
  const gaps = Object.freeze([...(base?.gaps ?? []), ...extraGaps]);
  const reason = base && !base.ok ? base.reason : extraGaps[0].reason;
  return Object.freeze({
    ...(base ?? { enabled: Object.freeze([]), disabled: Object.freeze([]), seedReview: null }),
    ok: false,
    reason,
    gaps,
  });
}

function runCompatibilityReview(envelope, plan, protoLib, mapLib, measurements, mode, overrides = {}) {
  const base = reviewComplexCompatibility({
    mode: mode ?? 'restore',
    plan,
    siteId: envelope.cfg?.siteId,
    world: overrides.world ?? envelope.worldContext,
    supported: overrides.supported ?? envelope.supported,
    review: overrides.review ?? envelope.review,
    library: mapLib instanceof Map ? mapLib : null,
    prototypeLibrary: protoLib instanceof PrototypeLibrary ? protoLib : null,
    measurements: overrides.measurements ?? measurements,
  });
  return mergeCompatibility(base, envelope.gaps);
}

function computeConfigFingerprint(worldKey, plan, planDigest, envelope, buildModules) {
  const cfg = envelope.cfg;
  const review = envelope.review;
  return computeCanonicalStateHash({
    worldKey,
    siteId: cfg.siteId,
    planId: plan.id,
    revision: plan.revision,
    planDigest,
    isPilot: envelope.isPilot,
    loadPrototypes: cfg.loadPrototypes === true,
    buildModules: Boolean(buildModules),
    worldId: envelope.boundWorldId,
    world: envelope.worldContext,
    transform: cfg.transform ?? null,
    domainId: envelope.domainId,
    floorId: envelope.floorId,
    expectedSweepRev: envelope.expectedSweepRev ?? null,
    expectedVisibilityRev: envelope.expectedVisibilityRev ?? null,
    prototypeDigests: isSafePlainTree(cfg.prototypeDigests) ? (cfg.prototypeDigests ?? null) : null,
    review: review ? {
      status: review.status ?? null,
      siteId: review.siteId ?? null,
      planId: review.planId ?? null,
      revision: review.revision ?? null,
      planDigest: review.planDigest ?? null,
      reviewDigest: review.reviewDigest ?? null,
      reviewer: review.reviewer ?? null,
      author: review.author ?? null,
      scope: review.scope ?? null,
      wholeSite: review.wholeSite ?? null,
      worldId: review.worldId ?? null,
      worldSeed: review.worldSeed ?? null,
      digests: isSafePlainTree(review.digests) ? (review.digests ?? null) : null,
      findingsCount: Array.isArray(review.findings) ? review.findings.length : null,
    } : null,
  });
}

function verifyCachedPrototypeLods(plan, protoLib) {
  for (let i = 0; i < plan.modules.length; i += 1) {
    const mod = plan.modules[i];
    const cached = protoLib.getCachedBuild(plan.id, plan.revision, mod.id);
    if (!cached || cached.status !== 'passed' || cached.planId !== plan.id ||
        cached.revision !== plan.revision || cached.moduleId !== mod.id) {
      return { ok: false, reason: 'module_unverified', moduleId: mod.id };
    }
    if (!Array.isArray(cached.lods) || cached.lods.length !== 3) {
      return { ok: false, reason: 'incomplete_lods', moduleId: mod.id };
    }
    for (let lod = 0; lod < 3; lod += 1) {
      const lr = cached.lods[lod];
      const expectedVs = EXPECTED_LOD_VOXEL_SIZE_M[lod];
      if (!lr || lr.built !== true || lr.status !== 'passed' || lr.hasGrid !== true) {
        return { ok: false, reason: 'lod_unverified', moduleId: mod.id, lod };
      }
      if (typeof lr.voxelSizeMeters !== 'number' || Math.abs(lr.voxelSizeMeters - expectedVs) > EPS) {
        return { ok: false, reason: 'invalid_voxel_size', moduleId: mod.id, lod };
      }
      const extent = lr.bounds?.extent;
      if (!Array.isArray(extent) || extent.length !== 3 ||
          extent.some((v, axis) => typeof v !== 'number' || !Number.isFinite(v) || Math.abs(v - mod.sizeM[axis]) > SIZE_TOL_M)) {
        return { ok: false, reason: 'size_mismatch', moduleId: mod.id, lod };
      }
      const dims = lr.gridDims;
      if (!Array.isArray(dims) || dims.length !== 3 ||
          dims.some((d, axis) => !isSafeInt(d) || d !== Math.round(mod.sizeM[axis] / expectedVs))) {
        return { ok: false, reason: 'grid_dims_mismatch', moduleId: mod.id, lod };
      }
    }
  }
  return { ok: true };
}

function verifyMeasuredPayload(site, measured, isPilot, usesCompatibilityGate) {
  const checked = inspectOwnDataRecord(measured);
  if (!checked.ok) return { ok: false, reason: 'invalid_measurement' };
  const data = checked.value;
  if (data.wholeSite === false) return { ok: false, reason: 'whole_site_unverified' };
  if (data.status !== undefined && data.status !== 'passed') return { ok: false, reason: 'whole_site_unverified' };
  const cells = readDenseArray(data.cells);
  if (!cells || cells.length === 0) return { ok: false, reason: 'missing_interiors' };
  const interiors = data.interiors === undefined ? [] : readDenseArray(data.interiors);
  if (!interiors) return { ok: false, reason: 'invalid_measurement' };
  const portals = data.portals === undefined ? [] : readDenseArray(data.portals);
  if (!portals) return { ok: false, reason: 'invalid_measurement' };

  if (isPilot || usesCompatibilityGate) {
    const cellIds = new Set();
    for (let i = 0; i < cells.length; i += 1) {
      const cell = cells[i];
      if (!cell || typeof cell !== 'object' || !isNonEmptyString(cell.id) || cellIds.has(cell.id)) {
        return { ok: false, reason: 'invalid_measurement' };
      }
      cellIds.add(cell.id);
    }
    if (cellIds.size !== site.plan.count) {
      return { ok: false, reason: 'whole_site_unverified' };
    }
    const interiorIds = new Set();
    const portKeys = new Set();
    for (let i = 0; i < interiors.length; i += 1) {
      const room = interiors[i];
      if (!room || typeof room !== 'object' || !isNonEmptyString(room.cellId) || !cellIds.has(room.cellId)) {
        return { ok: false, reason: 'invalid_measurement' };
      }
      interiorIds.add(room.cellId);
      const roomPorts = Array.isArray(room.ports) ? room.ports : [];
      for (let j = 0; j < roomPorts.length; j += 1) {
        const p = roomPorts[j];
        if (p && typeof p === 'object' && isNonEmptyString(p.port)) {
          portKeys.add(endpointKey(room.cellId, p.port));
        }
      }
    }
    if (isPilot && interiorIds.size !== cellIds.size) {
      return { ok: false, reason: 'whole_site_unverified' };
    }
    for (let i = 0; i < site.streets.length; i += 1) {
      if (!portKeys.has(site.streets[i])) {
        return { ok: false, reason: 'whole_site_unverified' };
      }
    }
  }

  return { ok: true, cells, interiors, portals };
}

function normalizeTurn(yaw) {
  return ((Math.round(yaw / (Math.PI / 2)) % 4) + 4) % 4;
}

function toLocalPoint(wCell, point) {
  const invTurn = (4 - normalizeTurn(wCell.yaw)) % 4;
  return sitePoint({ at: [0, 0, 0], turn: invTurn }, point.map((v, i) => v - wCell.position[i]));
}

function checkMeasuredDomains(cells, portals, interiors, domainId) {
  const checkDomain = (value) => value === undefined || (isSafeInt(value) && value === domainId);
  for (let i = 0; i < cells.length; i += 1) {
    const cell = cells[i];
    if (!cell || typeof cell !== 'object') return 'invalid_measurement';
    const dom = readOwnData(cell, 'domainId');
    if (dom === ACCESSOR || !checkDomain(dom)) return 'cross_domain_portal';
  }
  for (let i = 0; i < portals.length; i += 1) {
    const pair = portals[i];
    if (!pair || typeof pair !== 'object') return 'invalid_measurement';
    const pairDom = readOwnData(pair, 'domainId');
    if (pairDom === ACCESSOR || !checkDomain(pairDom)) return 'cross_domain_portal';
    const left = readOwnData(pair, 'left');
    const right = readOwnData(pair, 'right');
    if (left === ACCESSOR || right === ACCESSOR) return 'invalid_measurement';
    for (const side of [left, right]) {
      if (!side) continue;
      const dom = readOwnData(side, 'domainId');
      const targetDom = readOwnData(side, 'targetDomainId');
      const fl = readOwnData(side, 'floorId');
      if (dom === ACCESSOR || targetDom === ACCESSOR || !checkDomain(dom) || !checkDomain(targetDom)) {
        return 'cross_domain_portal';
      }
      if (fl === ACCESSOR || (fl !== undefined && !isSafeInt(fl))) {
        return 'cross_floor_portal';
      }
    }
    if (left && right) {
      const lDom = readOwnData(left, 'domainId');
      const rDom = readOwnData(right, 'domainId');
      if (lDom !== undefined && rDom !== undefined && lDom !== rDom) return 'cross_domain_portal';
      const lFl = readOwnData(left, 'floorId');
      const rFl = readOwnData(right, 'floorId');
      const lNorm = readOwnData(left, 'normal');
      const horizontal = !Array.isArray(lNorm) || Math.abs(lNorm[1]) <= 0.5;
      if (horizontal && lFl !== undefined && rFl !== undefined && lFl !== rFl) {
        return 'cross_floor_portal';
      }
    }
  }
  for (let i = 0; i < interiors.length; i += 1) {
    const room = interiors[i];
    if (!room || typeof room !== 'object') return 'invalid_measurement';
    const rDom = readOwnData(room, 'domainId');
    if (rDom === ACCESSOR || !checkDomain(rDom)) return 'cross_domain_portal';
    const ports = Array.isArray(room.ports) ? room.ports : [];
    for (let j = 0; j < ports.length; j += 1) {
      const p = ports[j];
      if (!p || typeof p !== 'object') continue;
      const pDom = readOwnData(p, 'domainId');
      const pTargetDom = readOwnData(p, 'targetDomainId');
      if (pDom === ACCESSOR || pTargetDom === ACCESSOR || !checkDomain(pDom) || !checkDomain(pTargetDom)) {
        return 'cross_domain_portal';
      }
    }
  }
  return null;
}

function verifySpatialEvidence(site, measured, spatialEvidence, spatialOptions = {}, extras = {}) {
  const fail = (reason, revision = null, visibilityRevision = null) => ({
    ok: false, reason, revision, visibilityRevision,
  });
  if (!spatialEvidence || typeof spatialEvidence !== 'object' ||
      typeof spatialEvidence.createSweepProbe !== 'function' ||
      typeof spatialEvidence.getRevision !== 'function') {
    return fail('invalid_spatial_evidence');
  }
  const revRead = readEvidenceRevision(spatialEvidence, 'spatial_evidence_disposed', 'invalid_spatial_evidence');
  if (!revRead.ok) return fail(revRead.reason);
  const revision = revRead.revision;
  if (extras.expectedSweepRev !== undefined && revision !== extras.expectedSweepRev) {
    return fail('stale_spatial_revision', revision);
  }
  const visRead = readVisibilityRevision(spatialEvidence, extras.visibilityEvidence);
  if (!visRead.ok) return fail(visRead.reason, revision);
  const visibilityRevision = visRead.revision;
  if (extras.expectedVisibilityRev !== undefined) {
    const effectiveVis = visibilityRevision !== null ? visibilityRevision : revision;
    if (effectiveVis !== extras.expectedVisibilityRev) {
      return fail('stale_visibility_revision', revision, visibilityRevision);
    }
  }

  const profile = walkProfile(measured?.profile);
  const domainId = spatialOptions?.domainId === undefined ? 0 : spatialOptions.domainId;
  const floorId = spatialOptions?.floorId === undefined ? 0 : spatialOptions.floorId;
  if (!isSafeInt(domainId)) return fail('invalid_domain', revision, visibilityRevision);
  if (!isSafeInt(floorId)) return fail('invalid_floor', revision, visibilityRevision);
  const ignoreOwnerIds = spatialOptions?.ignoreOwnerIds;
  const ignoreColliderIds = spatialOptions?.ignoreColliderIds;

  const cells = Array.isArray(measured?.cells) ? measured.cells : [];
  const portals = Array.isArray(measured?.portals) ? measured.portals : [];
  const interiors = Array.isArray(measured?.interiors) ? measured.interiors : [];
  const domainError = checkMeasuredDomains(cells, portals, interiors, domainId);
  if (domainError) return fail(domainError, revision, visibilityRevision);

  const worldById = new Map();
  const probes = new Map();
  for (let i = 0; i < cells.length; i += 1) {
    const cell = cells[i];
    const wCell = site.worldCell(cell);
    worldById.set(cell.id, wCell);
    const placement = parsePlacementTransform({
      position: wCell.position,
      yaw: wCell.yaw,
      scale: 1,
      domainId,
      floorId,
      ...(ignoreOwnerIds !== undefined ? { ignoreOwnerIds } : {}),
      ...(ignoreColliderIds !== undefined ? { ignoreColliderIds } : {}),
    });
    if (!placement.present || !placement.valid) {
      return fail(placement.reason ?? 'invalid_placement', revision, visibilityRevision);
    }
    const probeEntry = spatialEvidence.createSweepProbe(placement);
    if (!probeEntry || typeof probeEntry.probe !== 'function') {
      return fail('missing_spatial_probe', revision, visibilityRevision);
    }
    if (!isSafeRev(probeEntry.revision)) {
      return fail('invalid_spatial_revision', revision, visibilityRevision);
    }
    if (probeEntry.revision !== revision) {
      return fail('spatial_revision_changed', revision, visibilityRevision);
    }
    if (probeEntry.domainId !== undefined && probeEntry.domainId !== domainId) {
      return fail('cross_domain_portal', revision, visibilityRevision);
    }
    if (probeEntry.floorId !== undefined && probeEntry.floorId !== floorId) {
      return fail('cross_floor_portal', revision, visibilityRevision);
    }
    probes.set(cell.id, probeEntry);
  }

  let checked = 0;
  const checkedPoints = [];
  const runProbe = (probeEntry, box) => {
    let hit;
    try {
      hit = probeEntry.probe(box);
    } catch {
      return 'spatial_sweep_unverified';
    }
    checked += 1;
    if (hit === true) return 'spatial_sweep_blocked';
    if (hit !== false) return 'spatial_sweep_unverified';
    return null;
  };

  for (let i = 0; i < portals.length; i += 1) {
    const pair = portals[i];
    for (const side of [pair?.left, pair?.right]) {
      if (!side) continue;
      const wCell = worldById.get(side.cellId);
      const probeEntry = probes.get(side.cellId);
      if (!wCell || !probeEntry) return fail('missing_spatial_probe', revision, visibilityRevision);
      const localAt = toLocalPoint(wCell, side.at);
      const localNormal = sitePoint({ at: [0, 0, 0], turn: (4 - normalizeTurn(wCell.yaw)) % 4 }, side.normal);
      const halfW = Math.max(profile.radiusM, side.widthM / 2 - 0.05);
      const halfX = Math.abs(localNormal[0]) > 0.5 ? profile.radiusM : halfW;
      const halfZ = Math.abs(localNormal[2]) > 0.5 ? profile.radiusM : halfW;
      const y0 = localAt[1] + 0.05;
      const y1 = localAt[1] + Math.max(profile.heightM, side.clearHeightM) - 0.05;
      if (y0 > y1) continue;
      const err = runProbe(probeEntry, {
        min: [localAt[0] - halfX, y0, localAt[2] - halfZ],
        max: [localAt[0] + halfX, y1, localAt[2] + halfZ],
        id: `${side.cellId}:${side.port}`,
      });
      if (err) return fail(err, revision, visibilityRevision);
      checkedPoints.push(side.at);
    }
  }

  const checkAllInteriors = checked === 0;
  for (let i = 0; i < interiors.length; i += 1) {
    const room = interiors[i];
    const wCell = worldById.get(room.cellId);
    const probeEntry = probes.get(room.cellId);
    if (!wCell || !probeEntry) continue;
    const roomPorts = room.ports ?? [];
    for (let j = 0; j < roomPorts.length; j += 1) {
      const p = roomPorts[j];
      if (!checkAllInteriors && p.port !== 'street') continue;
      const localAt = toLocalPoint(wCell, p.at);
      const r = profile.radiusM;
      const err = runProbe(probeEntry, {
        min: [localAt[0] - r, localAt[1] + 0.05, localAt[2] - r],
        max: [localAt[0] + r, localAt[1] + profile.heightM - 0.05, localAt[2] + r],
        id: `${room.cellId}:${p.port}`,
      });
      if (err) return fail(err, revision, visibilityRevision);
      checkedPoints.push(p.at);
    }
  }

  if (checked === 0) return fail('missing_spatial_probe', revision, visibilityRevision);

  if (typeof spatialEvidence.check === 'function' && checkedPoints.length > 0) {
    const pt = checkedPoints[0];
    const samplePt = { x: pt[0], y: pt[1] + 0.5, z: pt[2], domainId, floorId };
    let visCheck;
    try {
      visCheck = spatialEvidence.check({
        from: samplePt,
        to: samplePt,
        domainId,
        floorId,
        eyeHeightM: 0,
        revision,
      });
    } catch {
      return fail('spatial_sweep_unverified', revision, visibilityRevision);
    }
    if (!visCheck || visCheck.ok !== true || visCheck.revision !== revision) {
      return fail(visCheck?.reason ?? 'spatial_sweep_unverified', revision, visibilityRevision);
    }
  }

  const endRev = readEvidenceRevision(spatialEvidence, 'spatial_evidence_disposed', 'invalid_spatial_evidence');
  if (!endRev.ok) return fail(endRev.reason, revision, visibilityRevision);
  if (endRev.revision !== revision) return fail('spatial_revision_changed', revision, visibilityRevision);
  const endVis = readVisibilityRevision(spatialEvidence, extras.visibilityEvidence);
  if (!endVis.ok) return fail(endVis.reason, revision, visibilityRevision);
  if (endVis.revision !== visibilityRevision) return fail('visibility_revision_changed', revision, visibilityRevision);

  return { ok: true, reason: null, revision, visibilityRevision };
}

function checkVerifiedReceipt(review, reviewDigestsValid, plan, planDigest, siteId, sourceLibrary) {
  if (!review || !reviewDigestsValid) return false;
  if (review.status !== 'passed') return false;
  if (typeof review.reviewDigest !== 'string' || !HEX64.test(review.reviewDigest)) return false;
  const findings = readDenseArray(review.findings);
  if (!findings || findings.length > 0) return false;
  if (review.planId !== plan.id || review.siteId !== siteId || review.revision !== plan.revision) return false;
  if (review.planDigest !== planDigest) return false;
  if (!(sourceLibrary instanceof Map)) return false;
  return plan.modules.every(({ id }) => {
    const levels = readDenseArray(sourceLibrary.get(id));
    const digests = readDenseArray(review.digests?.[id]);
    if (!levels || levels.length !== 3 || !digests || digests.length !== 3) return false;
    return [0, 1, 2].every((lod) => {
      const level = levels[lod];
      if (!level || typeof level !== 'object') return false;
      const digest = readOwnData(level, 'digest');
      return typeof digest === 'string' && HEX64.test(digest) && digest === digests[lod] && digests[lod] === digests[0];
    });
  });
}

function savedSites(rows) {
  const map = new Map();
  const list = readDenseArray(rows);
  if (!list) throw TypeError('Invalid complex snapshots');
  for (let i = 0; i < list.length; i += 1) {
    const row = list[i];
    if (!isPlainRecord(row) || !isSafePlainTree(row)) throw TypeError('Invalid saved site');
    const checked = readDormantSite(row);
    if (!checked.ok || map.has(row.siteId)) throw TypeError('Invalid saved site');
    map.set(row.siteId, {
      siteId: row.siteId,
      planId: row.planId,
      revision: row.revision,
      changes: checked.changes,
    });
  }
  return map;
}

// The outer save coordinator calls this before it applies inventory or tears
// down the current world. Scene sampling is deferred to the real world mount.
export function validateComplexSnapshots(game, rows) {
  if (rows === undefined) return;
  const saved = savedSites(rows);
  for (const rawConfig of readComplexConfigs(game)) {
    const checked = inspectOwnDataRecord(rawConfig);
    if (!checked.ok) throw TypeError('Invalid complex config');
    const { siteId, spec } = checked.value;
    if (!isNonEmptyString(siteId)) throw TypeError('Invalid complex config');
    const snapshot = saved.get(siteId);
    if (!snapshot) continue;
    const plan = readComplexPlan(spec);
    const result = restoreSiteChanges({ plan, siteId, seed: game.seed, snapshot });
    if (!result.ok) throw TypeError('Invalid complex save ' + result.reason);
  }
}

function validateSpatialAndRoutes(site, measureFn, envelope, isPilot, usesCompatibilityGate) {
  const measured = measureFn(site);
  const payload = verifyMeasuredPayload(site, measured, isPilot, usesCompatibilityGate);
  if (!payload.ok) {
    return { ok: false, kind: 'routes', reason: payload.reason, findings: Object.freeze([{ code: payload.reason }]) };
  }
  const routes = site.travel(measured);
  if (routes.status !== 'passed' || routes.findings.length || !routes.paths.length) {
    return { ok: false, kind: 'routes', reason: routes.findings[0]?.code ?? 'unverified_routes', findings: routes.findings };
  }
  let spatialRevision = null;
  let visibilityRevision = null;
  if (envelope.cfg.spatialEvidence !== undefined || envelope.cfg.visibilityEvidence !== undefined ||
      envelope.expectedSweepRev !== undefined || envelope.expectedVisibilityRev !== undefined) {
    const spatial = verifySpatialEvidence(
      site,
      measured,
      envelope.cfg.spatialEvidence,
      envelope.spatialOptions,
      {
        visibilityEvidence: envelope.cfg.visibilityEvidence,
        expectedSweepRev: envelope.expectedSweepRev,
        expectedVisibilityRev: envelope.expectedVisibilityRev,
      }
    );
    if (!spatial.ok) {
      return { ok: false, kind: 'spatial', reason: spatial.reason, findings: Object.freeze([{ code: spatial.reason }]) };
    }
    spatialRevision = spatial.revision;
    visibilityRevision = spatial.visibilityRevision;
  }
  return { ok: true, measured, routes, spatialRevision, visibilityRevision };
}

function verifyPreparedFreshness(siteId, preparedRec, cfg, worldKey, currentFp) {
  if (preparedRec.worldKey !== worldKey) {
    throw rejection('Stale complex preparation ' + siteId + ': world_changed', { reason: 'world_changed' });
  }
  if (preparedRec.buildModules && preparedRec.fingerprint !== currentFp) {
    throw rejection('Stale complex preparation ' + siteId + ': stale_preparation', { reason: 'stale_preparation' });
  }
  if (preparedRec.spatialEvidence !== cfg.spatialEvidence ||
      preparedRec.visibilityEvidence !== cfg.visibilityEvidence) {
    throw rejection('Unverified complex spatial ' + siteId + ': spatial_revision_changed', {
      reason: 'spatial_revision_changed',
    });
  }
  if (preparedRec.spatialEvidence) {
    const revRead = readEvidenceRevision(
      preparedRec.spatialEvidence, 'spatial_evidence_disposed', 'invalid_spatial_evidence'
    );
    if (!revRead.ok) {
      throw rejection('Unverified complex spatial ' + siteId + ': ' + revRead.reason, { reason: revRead.reason });
    }
    if (revRead.revision !== preparedRec.spatialRevision) {
      throw rejection('Unverified complex spatial ' + siteId + ': spatial_revision_changed', {
        reason: 'spatial_revision_changed',
      });
    }
  }
  if (preparedRec.visibilityEvidence || preparedRec.visibilityRevision !== null) {
    const vRead = readVisibilityRevision(preparedRec.spatialEvidence, preparedRec.visibilityEvidence);
    if (!vRead.ok) {
      throw rejection('Unverified complex spatial ' + siteId + ': ' + vRead.reason, { reason: vRead.reason });
    }
    if (vRead.revision !== preparedRec.visibilityRevision) {
      throw rejection('Unverified complex spatial ' + siteId + ': visibility_revision_changed', {
        reason: 'visibility_revision_changed',
      });
    }
  }
}

// One activation per interest revision (camera sector, door state, occupied
// landing or budget change). No geometry, callbacks or lease IDs enter saves.
// Only trusted, explicitly bound, independently reviewed configurations mount;
// neither a layout study nor a saved room reference can authorize a building.
export class ComplexWorld {
  #generation = 0;
  #disposed = false;
  #ownedLibraries = new WeakSet();
  #inFlightCandidates = new Set();
  #activeOwnedLibraries = new Set();
  #preparedRecords = new Map();
  #rejectedPrepares = new Map();

  constructor(game) {
    this.game = game;
    this.active = new Map();
    this.dormant = new Map();
    this.preparedLibraries = new Map();
    this.compatibility = new Map();
    this.lastRejection = null;
  }

  get disposed() {
    return this.#disposed;
  }

  #disposeIfUnusedOwned(lib) {
    if (!lib || !this.#ownedLibraries.has(lib) || lib.disposed) return;
    if (this.#activeOwnedLibraries.has(lib)) return;
    for (const v of this.preparedLibraries.values()) {
      if (v === lib) return;
    }
    for (const rec of this.#preparedRecords.values()) {
      if (rec.lib === lib) return;
    }
    lib.dispose();
  }

  #disposeBatch(batchCandidates) {
    for (const item of batchCandidates.values()) {
      if (item.owned) {
        this.#inFlightCandidates.delete(item.lib);
        this.#disposeIfUnusedOwned(item.lib);
      }
    }
    batchCandidates.clear();
  }

  #detachRowSubscriptions(row) {
    if (!row?.unsubscribers) return;
    for (let i = 0; i < row.unsubscribers.length; i += 1) {
      try {
        row.unsubscribers[i]();
      } catch {
        // Ignore unsubscribe failures during teardown.
      }
    }
    row.unsubscribers.length = 0;
  }

  #attachRowSubscriptions(row) {
    const markStale = (reason) => {
      if (this.#disposed || row.disposed) return;
      row.spatialStale = true;
      row.staleReason = reason;
      row.stream.invalidate();
      row.token = null;
    };
    if (row.spatialEvidence && typeof row.spatialEvidence.subscribe === 'function') {
      try {
        const unsub = row.spatialEvidence.subscribe((evt) => markStale(evt?.reason ?? 'spatial_revision_changed'));
        if (typeof unsub === 'function') row.unsubscribers.push(unsub);
      } catch {
        markStale('spatial_subscribe_failed');
      }
    }
    if (row.visibilityEvidence && typeof row.visibilityEvidence.subscribe === 'function') {
      try {
        const unsub = row.visibilityEvidence.subscribe((evt) => markStale(evt?.reason ?? 'visibility_revision_changed'));
        if (typeof unsub === 'function') row.unsubscribers.push(unsub);
      } catch {
        markStale('visibility_subscribe_failed');
      }
    }
  }

  #clearActive() {
    for (const row of this.active.values()) {
      row.disposed = true;
      this.#detachRowSubscriptions(row);
      row.stream.dispose();
    }
    this.active.clear();
    this.dormant.clear();
    this.compatibility.clear();
  }

  #evictCandidate(siteId) {
    const rec = this.#preparedRecords.get(siteId);
    const activeRow = this.active.get(siteId);
    if (rec && (!activeRow || activeRow.preparedRecord !== rec)) {
      this.#preparedRecords.delete(siteId);
      if (this.preparedLibraries.get(siteId) === rec.lib) {
        this.preparedLibraries.delete(siteId);
      }
      if (activeRow?.preparedRecord) {
        this.#preparedRecords.set(siteId, activeRow.preparedRecord);
        if (activeRow.ownedLibrary && !activeRow.ownedLibrary.disposed) {
          this.preparedLibraries.set(siteId, activeRow.ownedLibrary);
        }
      }
      if (rec.owned) this.#disposeIfUnusedOwned(rec.lib);
    }
  }

  #openSite(rawConfig, seed, snapshot, worldKey, livePreparedRecords) {
    const preCheck = inspectOwnDataRecord(rawConfig);
    if (!preCheck.ok) {
      throw rejection('Invalid complex config: ' + preCheck.reason, { reason: 'invalid_config' });
    }
    const rawSiteId = preCheck.value.siteId;
    const plan = readComplexPlan(preCheck.value.spec);
    const planDigest = computeCanonicalStateHash(plan);
    const siteId = isNonEmptyString(rawSiteId) ? rawSiteId : null;
    const preparedRec = siteId ? livePreparedRecords.get(siteId) ?? null : null;
    const borrowedLib = preCheck.value.prototypeLibrary instanceof PrototypeLibrary
      ? preCheck.value.prototypeLibrary
      : preCheck.value.library instanceof PrototypeLibrary
        ? preCheck.value.library
        : null;
    const envelope = inspectConfigEnvelope(
      rawConfig, this.game, seed, plan, planDigest, Boolean(preparedRec && preparedRec.lib)
    );
    const { cfg, isPilot, usesCompatibilityGate, review } = envelope;

    if (!siteId) {
      throw rejection('Invalid complex siteId', { reason: 'invalid_site_id', findings: envelope.gaps });
    }
    if (envelope.fatalReasons.size > 0) {
      const first = envelope.gaps[0];
      const compat = runCompatibilityReview(envelope, plan, borrowedLib ?? preparedRec?.lib ?? null,
        cfg.library instanceof Map ? cfg.library : null, cfg.measurements, 'restore');
      throw rejection('Unverified complex ' + siteId + ': ' + (first?.reason ?? 'invalid_config'), {
        reason: first?.reason ?? 'invalid_config',
        compatibility: compat,
        findings: compat.gaps,
      });
    }

    const currentFp = computeConfigFingerprint(worldKey, plan, planDigest, envelope, true);
    let protoLib = borrowedLib;
    let ownedLibrary = null;
    let matchedPrepared = null;

    if (protoLib) {
      if (preparedRec && preparedRec.lib === protoLib) {
        verifyPreparedFreshness(siteId, preparedRec, cfg, worldKey, currentFp);
        matchedPrepared = preparedRec;
      }
    } else if (cfg.loadPrototypes === true || preparedRec) {
      const rej = this.#rejectedPrepares.get(siteId);
      const fpMismatch = !preparedRec || preparedRec.worldKey !== worldKey ||
        (preparedRec.buildModules && preparedRec.fingerprint !== currentFp);
      if (rej && rej.worldKey === worldKey && rej.fingerprint === currentFp && fpMismatch) {
        const liveSpatial = cfg.spatialEvidence
          ? readEvidenceRevision(cfg.spatialEvidence, 'spatial_evidence_disposed', 'invalid_spatial_evidence')
          : { ok: true, revision: null, disposed: false };
        if (liveSpatial.revision === rej.spatialRevision && liveSpatial.disposed === rej.spatialDisposed) {
          throw rejection(rej.message, {
            reason: rej.reason,
            compatibility: rej.compatibility,
            findings: rej.findings,
          });
        }
      }
      if (!preparedRec || !preparedRec.lib) {
        throw rejection('Unprepared complex prototype library ' + siteId, { reason: 'unprepared' });
      }
      verifyPreparedFreshness(siteId, preparedRec, cfg, worldKey, currentFp);
      if (!preparedRec.buildModules) {
        const unbuiltExport = preparedRec.lib.toRenderLibrary(plan, { requireDigest: true, requireVerified: true });
        if (!unbuiltExport.ok) {
          const compat = runCompatibilityReview(envelope, plan, preparedRec.lib, null, cfg.measurements, 'restore');
          throw rejection('Unverified complex prototypes ' + siteId + ': ' + (unbuiltExport.findings[0]?.code ?? 'incomplete'), {
            reason: unbuiltExport.findings[0]?.code ?? 'incomplete',
            compatibility: compat,
            findings: unbuiltExport.findings,
          });
        }
      }
      protoLib = preparedRec.lib;
      ownedLibrary = preparedRec.owned ? preparedRec.lib : null;
      matchedPrepared = preparedRec;
    }

    const result = createComplexSite({
      siteId,
      seed,
      plan,
      transform: cfg.transform,
      sample: cfg.sample,
      protectedAreas: cfg.protectedAreas,
      snapshot,
    });
    if (!result.ok) throw rejection('Complex site ' + siteId + ': ' + result.reason, { reason: result.reason });
    const { site } = result;

    let sourceLibrary = cfg.library;
    if (protoLib) {
      if (!protoLib.loaded || protoLib.disposed) {
        throw rejection('Unprepared complex prototype library ' + siteId, { reason: 'unprepared' });
      }
      const exported = protoLib.toRenderLibrary(plan, { requireDigest: true, requireVerified: true });
      if (!exported.ok) {
        const compat = runCompatibilityReview(envelope, plan, protoLib, null, cfg.measurements, 'restore');
        throw rejection('Unverified complex prototypes ' + siteId + ': ' + (exported.findings[0]?.code ?? 'incomplete'), {
          reason: exported.findings[0]?.code ?? 'incomplete',
          compatibility: compat,
          findings: exported.findings,
        });
      }
      const lodCheck = verifyCachedPrototypeLods(plan, protoLib);
      if (!lodCheck.ok) {
        const compat = runCompatibilityReview(envelope, plan, protoLib, null, cfg.measurements, 'restore');
        throw rejection('Unverified complex prototypes ' + siteId + ': ' + lodCheck.reason, {
          reason: lodCheck.reason,
          compatibility: compat,
          findings: Object.freeze([makeGap(`complex.${plan.id}.${lodCheck.moduleId}`, lodCheck.reason)]),
        });
      }
      sourceLibrary = exported.library;
    }

    const verified = site.survey.status === 'passed' &&
      checkVerifiedReceipt(review, envelope.reviewDigestsValid, plan, planDigest, siteId, sourceLibrary);
    if (!verified || typeof cfg.measure !== 'function' || typeof cfg.interest !== 'function' ||
        typeof cfg.otherRoots !== 'function') {
      const compat = usesCompatibilityGate
        ? runCompatibilityReview(envelope, plan, protoLib, sourceLibrary instanceof Map ? sourceLibrary : null, cfg.measurements, 'restore')
        : undefined;
      throw rejection('Unverified complex ' + siteId, {
        reason: compat?.reason ?? 'unverified',
        compatibility: compat,
        findings: compat?.gaps,
      });
    }

    let compatibility = null;
    if (usesCompatibilityGate) {
      compatibility = runCompatibilityReview(envelope, plan, protoLib, sourceLibrary, cfg.measurements, 'restore');
      if (!compatibility.ok) {
        throw rejection('Unverified complex ' + siteId + ': ' + compatibility.reason, {
          reason: compatibility.reason,
          compatibility,
          findings: compatibility.gaps,
        });
      }
    }

    const checkedSite = validateSpatialAndRoutes(site, cfg.measure, envelope, isPilot, usesCompatibilityGate);
    if (!checkedSite.ok) {
      const prefix = checkedSite.kind === 'spatial' ? 'Unverified complex spatial ' : 'Unverified complex routes ';
      throw rejection(prefix + siteId + ': ' + checkedSite.reason, {
        reason: checkedSite.reason,
        findings: checkedSite.findings,
      });
    }

    // Pin this generation. A hot-replaced library must re-enter through restore
    // with its own review instead of borrowing the previous site's approval.
    const library = new Map(plan.modules.map(({ id }) => [id, sourceLibrary.get(id).map((l) => ({ ...l }))]));
    const stream = createComplexStream(site, { ...cfg, library });
    return {
      site,
      stream,
      config: rawConfig,
      measure: cfg.measure,
      interest: cfg.interest,
      onTransition: cfg.onTransition,
      isPilot,
      usesCompatibilityGate,
      envelope,
      worldKey,
      ownedLibrary,
      preparedRecord: matchedPrepared,
      token: null,
      compatibility,
      spatialEvidence: cfg.spatialEvidence,
      visibilityEvidence: cfg.visibilityEvidence,
      spatialOptions: Object.freeze({ ...envelope.spatialOptions }),
      spatialRevision: checkedSite.spatialRevision,
      verifiedSpatialRevision: checkedSite.spatialRevision,
      visibilityRevision: checkedSite.visibilityRevision,
      verifiedVisibilityRevision: checkedSite.visibilityRevision,
      spatialStale: false,
      staleReason: null,
      disposed: false,
      unsubscribers: [],
    };
  }

  async prepare(options = {}) {
    if (this.#disposed) {
      return Object.freeze({
        ok: false,
        stale: true,
        reason: 'disposed',
        generation: this.#generation,
        sites: Object.freeze([]),
      });
    }
    const optCheck = inspectOwnDataRecord(options);
    if (!optCheck.ok) throw TypeError('Invalid prepare options');
    const buildModules = optCheck.value.buildModules === true;
    const gen = ++this.#generation;
    const startWorldKey = currentWorldKey(this.game);
    const isStale = () => this.#disposed || this.#generation !== gen || currentWorldKey(this.game) !== startWorldKey;
    const staleReason = () => (this.#disposed ? 'disposed' : this.#generation !== gen ? 'superseded' : 'world_changed');
    const makeStaleReport = () => Object.freeze({
      ok: false,
      stale: true,
      superseded: !this.#disposed && this.#generation !== gen,
      reason: staleReason(),
      generation: gen,
      sites: Object.freeze([]),
    });

    let configs;
    try {
      configs = readComplexConfigs(this.game);
    } catch (error) {
      return Object.freeze({
        ok: false,
        stale: false,
        reason: error instanceof Error ? error.message : 'invalid_config',
        generation: gen,
        sites: Object.freeze([]),
      });
    }

    const batchCandidates = new Map();
    const batchRejections = new Map();
    const seenSiteIds = new Set();
    const sites = [];
    let allOk = true;
    let lazyEligible = !buildModules;

    for (let i = 0; i < configs.length; i += 1) {
      if (isStale()) {
        this.#disposeBatch(batchCandidates);
        return makeStaleReport();
      }
      const rawConfig = configs[i];
      const preCheck = inspectOwnDataRecord(rawConfig);
      if (!preCheck.ok || !isNonEmptyString(preCheck.value.siteId)) {
        allOk = false;
        lazyEligible = false;
        sites.push(Object.freeze({
          siteId: typeof preCheck.value?.siteId === 'string' ? preCheck.value.siteId : null,
          planId: null,
          revision: null,
          loaded: false,
          reason: preCheck.ok ? 'invalid_site_id' : preCheck.reason,
          inspection: null,
          compatibility: null,
        }));
        continue;
      }
      const siteId = preCheck.value.siteId;
      if (seenSiteIds.has(siteId)) {
        allOk = false;
        lazyEligible = false;
        sites.push(Object.freeze({
          siteId,
          planId: null,
          revision: null,
          loaded: false,
          reason: 'duplicate_site',
          inspection: null,
          compatibility: null,
        }));
        continue;
      }
      seenSiteIds.add(siteId);

      let plan;
      let planDigest;
      let envelope;
      try {
        plan = readComplexPlan(preCheck.value.spec);
        planDigest = computeCanonicalStateHash(plan);
        envelope = inspectConfigEnvelope(rawConfig, this.game, this.game.seed, plan, planDigest, false);
      } catch (error) {
        allOk = false;
        lazyEligible = false;
        const msg = error instanceof Error ? error.message : String(error);
        sites.push(Object.freeze({
          siteId,
          planId: plan?.id ?? null,
          revision: plan?.revision ?? null,
          loaded: false,
          reason: msg,
          inspection: null,
          compatibility: null,
        }));
        continue;
      }

      const { cfg, isPilot, usesCompatibilityGate } = envelope;
      const fp = computeConfigFingerprint(startWorldKey, plan, planDigest, envelope, buildModules);
      const recordRejection = (message, reason, compatibility = null, findings = Object.freeze([])) => {
        const liveSpatial = cfg.spatialEvidence
          ? readEvidenceRevision(cfg.spatialEvidence, 'spatial_evidence_disposed', 'invalid_spatial_evidence')
          : { ok: true, revision: null, disposed: false };
        batchRejections.set(siteId, {
          generation: gen,
          worldKey: startWorldKey,
          fingerprint: computeConfigFingerprint(startWorldKey, plan, planDigest, envelope, true),
          spatialRevision: liveSpatial.revision,
          spatialDisposed: liveSpatial.disposed,
          message,
          reason,
          compatibility,
          findings,
        });
      };

      let initSpatialRev = null;
      let initVisRev = null;
      if (cfg.spatialEvidence !== undefined) {
        const sRead = readEvidenceRevision(cfg.spatialEvidence, 'spatial_evidence_disposed', 'invalid_spatial_evidence');
        if (!sRead.ok) {
          allOk = false;
          lazyEligible = false;
          recordRejection('Unverified complex spatial ' + siteId + ': ' + sRead.reason, sRead.reason);
          sites.push(Object.freeze({
            siteId, planId: plan.id, revision: plan.revision, loaded: false,
            reason: sRead.reason, inspection: null, compatibility: null,
          }));
          continue;
        }
        initSpatialRev = sRead.revision;
        if (envelope.expectedSweepRev !== undefined && initSpatialRev !== envelope.expectedSweepRev) {
          allOk = false;
          lazyEligible = false;
          recordRejection('Unverified complex spatial ' + siteId + ': stale_spatial_revision', 'stale_spatial_revision');
          sites.push(Object.freeze({
            siteId, planId: plan.id, revision: plan.revision, loaded: false,
            reason: 'stale_spatial_revision', inspection: null, compatibility: null,
          }));
          continue;
        }
      } else if (envelope.expectedSweepRev !== undefined) {
        allOk = false;
        lazyEligible = false;
        recordRejection('Unverified complex spatial ' + siteId + ': missing_spatial_evidence', 'missing_spatial_evidence');
        sites.push(Object.freeze({
          siteId, planId: plan.id, revision: plan.revision, loaded: false,
          reason: 'missing_spatial_evidence', inspection: null, compatibility: null,
        }));
        continue;
      }
      if (cfg.visibilityEvidence !== undefined || cfg.spatialEvidence?.getVisibilityRevision) {
        const vRead = readVisibilityRevision(cfg.spatialEvidence, cfg.visibilityEvidence);
        if (!vRead.ok) {
          allOk = false;
          lazyEligible = false;
          recordRejection('Unverified complex spatial ' + siteId + ': ' + vRead.reason, vRead.reason);
          sites.push(Object.freeze({
            siteId, planId: plan.id, revision: plan.revision, loaded: false,
            reason: vRead.reason, inspection: null, compatibility: null,
          }));
          continue;
        }
        initVisRev = vRead.revision;
      }
      if (envelope.expectedVisibilityRev !== undefined) {
        const effVis = initVisRev !== null ? initVisRev : initSpatialRev;
        if (effVis === null) {
          allOk = false;
          lazyEligible = false;
          recordRejection('Unverified complex spatial ' + siteId + ': missing_spatial_evidence', 'missing_spatial_evidence');
          sites.push(Object.freeze({
            siteId, planId: plan.id, revision: plan.revision, loaded: false,
            reason: 'missing_spatial_evidence', inspection: null, compatibility: null,
          }));
          continue;
        }
        if (effVis !== envelope.expectedVisibilityRev) {
          allOk = false;
          lazyEligible = false;
          recordRejection('Unverified complex spatial ' + siteId + ': stale_visibility_revision', 'stale_visibility_revision');
          sites.push(Object.freeze({
            siteId, planId: plan.id, revision: plan.revision, loaded: false,
            reason: 'stale_visibility_revision', inspection: null, compatibility: null,
          }));
          continue;
        }
      }

      if (envelope.fatalReasons.size > 0) {
        allOk = false;
        lazyEligible = false;
        const firstReason = envelope.gaps[0]?.reason ?? 'invalid_config';
        const compat = runCompatibilityReview(
          envelope, plan, null, cfg.library instanceof Map ? cfg.library : null, cfg.measurements, 'restore'
        );
        recordRejection('Unverified complex ' + siteId + ': ' + firstReason, firstReason, compat, compat.gaps);
        sites.push(Object.freeze({
          siteId, planId: plan.id, revision: plan.revision, loaded: false,
          reason: firstReason, inspection: null, compatibility: compat,
        }));
        continue;
      }

      let lib = cfg.prototypeLibrary ?? (cfg.library instanceof PrototypeLibrary ? cfg.library : null);
      let owned = false;
      if (!lib && cfg.loadPrototypes === true) {
        try {
          lib = new PrototypeLibrary({
            ...(cfg.prototypeDigests !== undefined ? { digests: cfg.prototypeDigests } : {}),
            ...(cfg.loadEntries !== undefined ? { loadEntries: cfg.loadEntries } : {}),
            ...(cfg.profile !== undefined ? { profile: cfg.profile } : {}),
          });
        } catch (error) {
          allOk = false;
          lazyEligible = false;
          const msg = error instanceof Error ? error.message : String(error);
          recordRejection(msg, 'invalid_prototype_options');
          sites.push(Object.freeze({
            siteId, planId: plan.id, revision: plan.revision, loaded: false,
            reason: msg, inspection: null, compatibility: null,
          }));
          continue;
        }
        owned = true;
        this.#ownedLibraries.add(lib);
        this.#inFlightCandidates.add(lib);
        batchCandidates.set(siteId, { lib, owned, record: null });
      }

      if (!lib) {
        const compat = this.review(rawConfig);
        if ((isPilot || usesCompatibilityGate) && !compat.ok) {
          allOk = false;
          lazyEligible = false;
        }
        sites.push(Object.freeze({
          siteId, planId: plan.id, revision: plan.revision, loaded: false,
          inspection: null, compatibility: compat,
        }));
        continue;
      }

      let loaded;
      try {
        loaded = await lib.load();
      } catch (error) {
        loaded = { ok: false, reason: error instanceof Error ? error.message : String(error) };
      }
      if (isStale()) {
        this.#disposeBatch(batchCandidates);
        return makeStaleReport();
      }
      if (!loaded || !loaded.ok) {
        allOk = false;
        lazyEligible = false;
        const reason = loaded?.reason ?? 'load_failed';
        recordRejection('Complex prototype load failed ' + siteId + ': ' + reason, reason);
        sites.push(Object.freeze({
          siteId, planId: plan.id, revision: plan.revision, loaded: false,
          reason, inspection: null, compatibility: null,
        }));
        continue;
      }

      if (buildModules) {
        for (let m = 0; m < plan.modules.length; m += 1) {
          if (isStale()) {
            this.#disposeBatch(batchCandidates);
            return makeStaleReport();
          }
          lib.buildModule(plan, plan.modules[m].id);
        }
      }

      if (cfg.spatialEvidence !== undefined) {
        const afterSpatial = readEvidenceRevision(
          cfg.spatialEvidence, 'spatial_evidence_disposed', 'invalid_spatial_evidence'
        );
        if (!afterSpatial.ok || afterSpatial.revision !== initSpatialRev) {
          allOk = false;
          lazyEligible = false;
          const reason = !afterSpatial.ok ? afterSpatial.reason : 'spatial_revision_changed';
          recordRejection('Unverified complex spatial ' + siteId + ': ' + reason, reason);
          sites.push(Object.freeze({
            siteId, planId: plan.id, revision: plan.revision, loaded: true,
            reason, inspection: null, compatibility: null,
          }));
          continue;
        }
      }
      if (cfg.visibilityEvidence !== undefined || cfg.spatialEvidence?.getVisibilityRevision) {
        const afterVis = readVisibilityRevision(cfg.spatialEvidence, cfg.visibilityEvidence);
        if (!afterVis.ok || afterVis.revision !== initVisRev) {
          allOk = false;
          lazyEligible = false;
          const reason = !afterVis.ok ? afterVis.reason : 'visibility_revision_changed';
          recordRejection('Unverified complex spatial ' + siteId + ': ' + reason, reason);
          sites.push(Object.freeze({
            siteId, planId: plan.id, revision: plan.revision, loaded: true,
            reason, inspection: null, compatibility: null,
          }));
          continue;
        }
      }

      const inspection = lib.inspectPlan(plan);
      const compatibility = runCompatibilityReview(envelope, plan, lib, null, cfg.measurements, 'restore');
      let siteOk = compatibility.ok;
      let siteReason = compatibility.ok ? null : compatibility.reason;
      let siteSpatialRevision = initSpatialRev;
      let siteVisRevision = initVisRev;

      if (!siteOk) {
        allOk = false;
        if (buildModules) {
          recordRejection('Unverified complex ' + siteId + ': ' + (siteReason ?? 'unverified'), siteReason ?? 'unverified', compatibility, compatibility.gaps);
        }
      } else if (buildModules) {
        const lodCheck = verifyCachedPrototypeLods(plan, lib);
        if (!lodCheck.ok) {
          siteOk = false;
          allOk = false;
          siteReason = lodCheck.reason;
          recordRejection('Unverified complex prototypes ' + siteId + ': ' + lodCheck.reason, lodCheck.reason, compatibility);
        } else {
          let created;
          try {
            created = createComplexSite({
              siteId,
              seed: this.game.seed,
              plan,
              transform: cfg.transform,
              sample: cfg.sample,
              protectedAreas: cfg.protectedAreas,
            });
          } catch (error) {
            created = { ok: false, reason: error instanceof Error ? error.message : 'invalid_site' };
          }
          if (!created.ok) {
            siteOk = false;
            allOk = false;
            siteReason = created.reason;
            recordRejection('Complex site ' + siteId + ': ' + created.reason, created.reason, compatibility);
          } else if (created.site.survey.status !== 'passed') {
            siteOk = false;
            allOk = false;
            siteReason = 'site_survey_' + created.site.survey.status;
            recordRejection('Unverified complex ' + siteId + ': ' + siteReason, siteReason, compatibility);
          } else if (typeof cfg.measure === 'function') {
            let checkedSite;
            try {
              checkedSite = validateSpatialAndRoutes(created.site, cfg.measure, envelope, isPilot, usesCompatibilityGate);
            } catch (error) {
              checkedSite = { ok: false, kind: 'routes', reason: error instanceof Error ? error.message : 'measure_failed', findings: Object.freeze([]) };
            }
            if (!checkedSite.ok) {
              siteOk = false;
              allOk = false;
              siteReason = checkedSite.reason;
              const prefix = checkedSite.kind === 'spatial' ? 'Unverified complex spatial ' : 'Unverified complex routes ';
              recordRejection(prefix + siteId + ': ' + checkedSite.reason, checkedSite.reason, compatibility, checkedSite.findings);
            } else {
              siteSpatialRevision = checkedSite.spatialRevision;
              siteVisRevision = checkedSite.visibilityRevision;
            }
          }
        }
      }

      const record = {
        lib,
        owned,
        generation: gen,
        worldKey: startWorldKey,
        fingerprint: fp,
        spatialEvidence: cfg.spatialEvidence,
        spatialRevision: siteSpatialRevision,
        visibilityEvidence: cfg.visibilityEvidence,
        visibilityRevision: siteVisRevision,
        buildModules,
      };
      batchCandidates.set(siteId, { lib, owned, record });
      sites.push(Object.freeze({
        siteId,
        planId: plan.id,
        revision: plan.revision,
        loaded: true,
        ...(siteReason ? { reason: siteReason } : {}),
        spatialRevision: siteSpatialRevision,
        visibilityRevision: siteVisRevision,
        inspection,
        compatibility,
      }));
    }

    if (isStale()) {
      this.#disposeBatch(batchCandidates);
      return makeStaleReport();
    }

    if (allOk) {
      this.#rejectedPrepares.clear();
      for (const [oldSiteId, oldRec] of [...this.#preparedRecords.entries()]) {
        if (batchCandidates.has(oldSiteId)) continue;
        if (this.active.get(oldSiteId)?.preparedRecord === oldRec) continue;
        this.#preparedRecords.delete(oldSiteId);
        if (this.preparedLibraries.get(oldSiteId) === oldRec.lib) {
          this.preparedLibraries.delete(oldSiteId);
        }
        if (oldRec.owned) this.#disposeIfUnusedOwned(oldRec.lib);
      }
      for (const [siteId, item] of batchCandidates.entries()) {
        if (item.owned) this.#inFlightCandidates.delete(item.lib);
        const prevRec = this.#preparedRecords.get(siteId);
        const prevLib = this.preparedLibraries.get(siteId);
        this.#preparedRecords.set(siteId, item.record);
        if (item.owned) {
          this.preparedLibraries.set(siteId, item.lib);
        } else if (prevLib && prevLib !== item.lib) {
          this.preparedLibraries.delete(siteId);
        }
        if (prevRec && prevRec.owned && prevRec.lib !== item.lib) {
          this.#disposeIfUnusedOwned(prevRec.lib);
        }
        if (prevLib && prevLib !== item.lib && this.#ownedLibraries.has(prevLib)) {
          this.#disposeIfUnusedOwned(prevLib);
        }
      }
    } else if (lazyEligible) {
      for (const [siteId, item] of batchCandidates.entries()) {
        if (this.active.has(siteId)) {
          if (item.owned) {
            this.#inFlightCandidates.delete(item.lib);
            this.#disposeIfUnusedOwned(item.lib);
          }
          continue;
        }
        if (item.owned) this.#inFlightCandidates.delete(item.lib);
        const prevRec = this.#preparedRecords.get(siteId);
        const prevLib = this.preparedLibraries.get(siteId);
        this.#preparedRecords.set(siteId, item.record);
        if (item.owned) this.preparedLibraries.set(siteId, item.lib);
        if (prevRec && prevRec.owned && prevRec.lib !== item.lib) {
          this.#disposeIfUnusedOwned(prevRec.lib);
        }
        if (prevLib && prevLib !== item.lib && this.#ownedLibraries.has(prevLib)) {
          this.#disposeIfUnusedOwned(prevLib);
        }
      }
    } else {
      // Failed build batch: dispose every newly created candidate library immediately
      // and preserve all active sites and their prepared libraries untouched.
      this.#disposeBatch(batchCandidates);
      for (const [siteId, rej] of batchRejections.entries()) {
        this.#rejectedPrepares.set(siteId, rej);
      }
    }

    return Object.freeze({
      ok: allOk,
      stale: false,
      generation: gen,
      sites: Object.freeze(sites),
    });
  }

  review(config, options = {}) {
    const optCheck = inspectOwnDataRecord(options);
    if (!optCheck.ok) {
      return Object.freeze({
        ok: false,
        reason: 'invalid_options',
        enabled: Object.freeze([]),
        disabled: Object.freeze([]),
        gaps: Object.freeze([makeGap('complex', 'invalid_options', optCheck.reason)]),
        seedReview: null,
      });
    }
    const opts = optCheck.value;
    const preCheck = inspectOwnDataRecord(config);
    if (!preCheck.ok) {
      return Object.freeze({
        ok: false,
        reason: 'invalid_config',
        enabled: Object.freeze([]),
        disabled: Object.freeze([]),
        gaps: Object.freeze([makeGap('complex', 'invalid_config', preCheck.reason)]),
        seedReview: null,
      });
    }
    const plan = readComplexPlan(preCheck.value.spec);
    const planDigest = computeCanonicalStateHash(plan);
    const siteId = isNonEmptyString(preCheck.value.siteId) ? preCheck.value.siteId : null;
    const preparedLib = siteId ? (this.#preparedRecords.get(siteId)?.lib ?? this.preparedLibraries.get(siteId) ?? null) : null;
    const envelope = inspectConfigEnvelope(config, this.game, this.game.seed, plan, planDigest, Boolean(preparedLib));
    const protoLib = envelope.cfg.prototypeLibrary ??
      (envelope.cfg.library instanceof PrototypeLibrary ? envelope.cfg.library : null) ??
      preparedLib;
    const mapLib = envelope.cfg.library instanceof Map ? envelope.cfg.library : null;
    return runCompatibilityReview(envelope, plan, protoLib, mapLib, envelope.cfg.measurements, opts.mode ?? 'restore', {
      world: opts.world,
      supported: opts.supported,
      review: opts.review,
      measurements: opts.measurements,
    });
  }

  restore(rows = []) {
    if (this.#disposed) {
      throw rejection('ComplexWorld is disposed', { reason: 'disposed' });
    }
    const pending = savedSites(rows);
    const configs = readComplexConfigs(this.game);
    const worldKey = currentWorldKey(this.game);
    const next = new Map();
    const touchedSiteIds = [];
    const seenIds = new Set();
    let currentSiteId = null;
    try {
      for (let i = 0; i < configs.length; i += 1) {
        const pre = inspectOwnDataRecord(configs[i]);
        if (pre.ok && isNonEmptyString(pre.value.siteId)) {
          if (seenIds.has(pre.value.siteId)) {
            currentSiteId = pre.value.siteId;
            throw rejection('Duplicate complex site', { reason: 'duplicate_site' });
          }
          seenIds.add(pre.value.siteId);
        }
      }
      for (let i = 0; i < configs.length; i += 1) {
        const rawConfig = configs[i];
        const pre = inspectOwnDataRecord(rawConfig);
        const siteId = pre.ok && isNonEmptyString(pre.value.siteId) ? pre.value.siteId : null;
        currentSiteId = siteId;
        if (siteId) touchedSiteIds.push(siteId);
        if (siteId && next.has(siteId)) throw rejection('Duplicate complex site', { reason: 'duplicate_site' });
        const entry = this.#openSite(
          rawConfig,
          this.game.seed,
          siteId ? pending.get(siteId) : undefined,
          worldKey,
          this.#preparedRecords
        );
        next.set(entry.site.siteId, entry);
        pending.delete(entry.site.siteId);
      }
    } catch (error) {
      for (const item of next.values()) item.stream.dispose();
      // Release any newly staged non-active candidate libraries from the rejected swap
      // while preserving previously active sites and their libraries.
      for (let i = 0; i < touchedSiteIds.length; i += 1) {
        this.#evictCandidate(touchedSiteIds[i]);
      }
      if (currentSiteId) this.#evictCandidate(currentSiteId);
      this.lastRejection = Object.freeze({
        ok: false,
        siteId: currentSiteId,
        reason: error instanceof Error ? error.message : String(error),
        code: error?.reason ?? null,
        compatibility: error?.compatibility ?? null,
        findings: error?.findings ?? Object.freeze([]),
      });
      throw error;
    }

    const prevActiveOwned = new Set(this.#activeOwnedLibraries);
    const nextActiveOwned = new Set();
    for (const entry of next.values()) {
      if (entry.ownedLibrary) nextActiveOwned.add(entry.ownedLibrary);
    }
    this.#generation += 1;
    this.#clearActive();
    this.initialized = true;
    this.lastRejection = null;
    this.active = next;
    this.dormant = pending;
    this.#activeOwnedLibraries = nextActiveOwned;
    for (const [siteId, entry] of next.entries()) {
      if (entry.compatibility) this.compatibility.set(siteId, entry.compatibility);
      this.#attachRowSubscriptions(entry);
    }
    for (const [siteId, rec] of [...this.#preparedRecords.entries()]) {
      if (!next.has(siteId) && (!rec.owned || !nextActiveOwned.has(rec.lib))) {
        this.#preparedRecords.delete(siteId);
        if (this.preparedLibraries.get(siteId) === rec.lib) {
          this.preparedLibraries.delete(siteId);
        }
        if (rec.owned) this.#disposeIfUnusedOwned(rec.lib);
      }
    }
    for (const [siteId, lib] of [...this.preparedLibraries.entries()]) {
      if (!next.has(siteId) && !nextActiveOwned.has(lib)) {
        this.preparedLibraries.delete(siteId);
        this.#disposeIfUnusedOwned(lib);
      }
    }
    for (const lib of prevActiveOwned) {
      if (!nextActiveOwned.has(lib)) this.#disposeIfUnusedOwned(lib);
    }
  }

  serialize() {
    return [...this.dormant.values(), ...Array.from(this.active.values(), (a) => a.site.snapshot())]
      .sort((a, b) => (a.siteId < b.siteId ? -1 : 1))
      .map((r) => structuredClone(r));
  }

  change(siteId, change) {
    if (this.#disposed) return { ok: false, reason: 'disposed' };
    const session = this.game.multiplayerRuntime?.session;
    if (session?.roomId && session.role !== 'host') return { ok: false, reason: 'not_host' };
    const row = this.active.get(siteId);
    if (!row) return { ok: false, reason: 'unknown_site' };
    if (row.worldKey !== currentWorldKey(this.game)) {
      row.spatialStale = true;
      row.staleReason = 'world_changed';
      return { ok: false, reason: 'world_changed' };
    }
    const { site } = row;
    const before = site.snapshot();
    const result = site.apply(change);
    if (!result.ok || !result.changed) return result;
    try {
      const measured = row.measure(site);
      const payload = verifyMeasuredPayload(site, measured, row.isPilot, row.usesCompatibilityGate);
      if (!payload.ok) {
        site.restore(before);
        return { ok: false, reason: 'unverified_routes', detail: payload.reason };
      }
      const proof = site.travel(measured);
      if (proof.status !== 'passed' || proof.findings.length || !proof.paths.length) {
        throw Error('Updated room is unreachable');
      }
      if (row.spatialEvidence !== undefined || row.visibilityEvidence !== undefined) {
        const spatial = verifySpatialEvidence(site, measured, row.spatialEvidence, row.spatialOptions, {
          visibilityEvidence: row.visibilityEvidence,
        });
        if (!spatial.ok) {
          site.restore(before);
          return { ok: false, reason: 'unverified_spatial', detail: spatial.reason };
        }
        row.spatialRevision = spatial.revision;
        row.verifiedSpatialRevision = spatial.revision;
        row.visibilityRevision = spatial.visibilityRevision;
        row.verifiedVisibilityRevision = spatial.visibilityRevision;
        row.spatialStale = false;
        row.staleReason = null;
      }
      row.stream.invalidate();
      row.token = null;
      return result;
    } catch {
      site.restore(before);
      return { ok: false, reason: 'unverified_routes' };
    }
  }

  step(position, underground) {
    if (this.#disposed) return;
    const liveWorldKey = currentWorldKey(this.game);
    for (const row of this.active.values()) {
      const { site, stream } = row;
      if (row.worldKey !== liveWorldKey) {
        row.spatialStale = true;
        row.staleReason = 'world_changed';
        stream.invalidate();
        row.token = null;
      }
      if (row.spatialEvidence !== undefined) {
        const sRead = readEvidenceRevision(row.spatialEvidence, 'spatial_evidence_disposed', 'invalid_spatial_evidence');
        if (!sRead.ok || sRead.revision !== row.verifiedSpatialRevision) {
          row.spatialStale = true;
          row.staleReason = !sRead.ok ? sRead.reason : 'spatial_revision_changed';
          if (isSafeRev(sRead.revision)) row.spatialRevision = sRead.revision;
          stream.invalidate();
          row.token = null;
        } else if (readOwnData(row.config, 'spatialEvidence') !== row.spatialEvidence) {
          row.spatialStale = true;
          row.staleReason = 'spatial_evidence_changed';
          stream.invalidate();
          row.token = null;
        }
      }
      if (row.visibilityEvidence !== undefined || row.verifiedVisibilityRevision !== null) {
        const vRead = readVisibilityRevision(row.spatialEvidence, row.visibilityEvidence);
        if (!vRead.ok || vRead.revision !== row.verifiedVisibilityRevision) {
          row.spatialStale = true;
          row.staleReason = !vRead.ok ? vRead.reason : 'visibility_revision_changed';
          if (isSafeRev(vRead.revision)) row.visibilityRevision = vRead.revision;
          stream.invalidate();
          row.token = null;
        }
      }
      if (row.spatialStale && !underground) continue;

      const view = underground ? null : row.interest(site, position);
      const token = view == null ? 'hidden' : view.revision;
      if (view != null && (!isSafeInt(token) || token < 0)) {
        throw TypeError('Invalid complex interest revision');
      }
      if (row.token === token) continue;
      row.token = token;
      const job = stream.update(view ?? { focus: [0, 0, 0] });
      const pending = job.catch((error) => ({ ok: false, reason: 'load_failed', error })).then((result) => {
        const canNotify = !this.#disposed && (!row.spatialStale || underground) &&
          this.active.get(site.siteId) === row && row.token === token && row.pending === pending;
        if (canNotify) {
          row.result = result;
          try {
            row.onTransition?.(site.siteId, result);
          } catch (error) {
            row.observerError = error;
          }
        }
        return result;
      });
      row.pending = pending;
    }
  }

  dispose() {
    if (this.#disposed) return;
    this.#disposed = true;
    this.#generation += 1;
    this.#clearActive();
    for (const lib of this.#activeOwnedLibraries) {
      if (!lib.disposed) lib.dispose();
    }
    this.#activeOwnedLibraries.clear();
    for (const lib of this.#inFlightCandidates) {
      if (!lib.disposed) lib.dispose();
    }
    this.#inFlightCandidates.clear();
    for (const lib of this.preparedLibraries.values()) {
      if (this.#ownedLibraries.has(lib) && !lib.disposed) lib.dispose();
    }
    this.preparedLibraries.clear();
    for (const rec of this.#preparedRecords.values()) {
      if (rec.owned && rec.lib && !rec.lib.disposed) rec.lib.dispose();
    }
    this.#preparedRecords.clear();
    this.#rejectedPrepares.clear();
  }
}
