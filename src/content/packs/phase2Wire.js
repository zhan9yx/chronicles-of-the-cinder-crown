/**
 * @file src/content/packs/phase2Wire.js
 * Lazy zero-eager-build override helper wiring Phase 2 S2/S4/S5 asset modules
 * into existing pack descriptors while preserving contract fields, budgetVariant,
 * and lazy pack chunking.
 */

import { MASTER, upgrade } from '../../core/VoxelV3SurfaceCraft.js';
import { locomotors, motionDNA } from '../../core/creature_motion/CreatureMotionDNA.js';
import { creatureVocabulary } from '../../core/creature_motion/CreatureVocabulary.js';
import { readWaterLayout } from '../../core/water/WaterLayout.js';
import { replacementSystem } from '../../core/asset_runtime/WorldAssetPolicy.js';
import { BASE_CLASS_REGISTRY_METHODS } from './PackLoader.js';
import { retrofitLegacyCreatureEntry } from './legacyCreatureRetrofit.js';
import singleVersionPendingData from '../../../data/asset_standards/single_version_merge_traits_pending.json' with { type: 'json' };

const SINGLE_VERSION_MERGE_TRAITS_PENDING_IDS = new Set(
  (singleVersionPendingData?.mergeTraitsPending || []).map((item) => item?.id).filter(Boolean)
);

const hasOwn = (obj, key) => obj != null && Object.prototype.hasOwnProperty.call(obj, key);
const LEGACY_SLOT_SET = new Set(creatureVocabulary.legacySlots);
const HEAVY_PRESET_CLAWS = Object.freeze(['attack_claw_l', 'attack_claw_r']);
const REST_TO_SLEEP_RE = /===?\s*['"]rest['"]\s*\?\s*['"]sleep['"]/;

// Audited legacy wrapper and deer rest-alias modules (exact entryId + packId + target, no regex).
const AUDITED_LEGACY_WRAPPERS = Object.freeze({
  c6_mhe_abyss_lantern_shark: Object.freeze({ packId: 'pack_c6_mh_monster_ecology_parts', key: 'dash', target: 'run' }),
  c7_life_blueback_mackerel: Object.freeze({ packId: 'pack_c7_seasonal_crops_orchards_fish', key: 'dash', target: 'run' }),
  c7_life_goldwhisker_river_carp: Object.freeze({ packId: 'pack_c7_seasonal_crops_orchards_fish', key: 'dash', target: 'run' }),
  c7_life_redspot_brook_trout: Object.freeze({ packId: 'pack_c7_seasonal_crops_orchards_fish', key: 'dash', target: 'run' }),
  c10_amb_stream_red_koi: Object.freeze({ packId: 'pack_c10_ambient_wildlife_and_critters', key: 'dash', target: 'run' }),
  c2_fauna_thicket_hedgehog: Object.freeze({ packId: 'pack_c2_fauna_natural_wildlife', key: 'curl', target: 'sleep' }),
  cfam_slime_mire_gel: Object.freeze({ packId: 'pack_fauna_creature_families_core', key: 'pulse', target: 'special' }),
  c6_mhe_gloomglow_medusa: Object.freeze({ packId: 'pack_c6_mh_monster_ecology_parts', key: 'pulse', target: 'idle' }),
  c5_fau_cliff_mountain_goat: Object.freeze({ packId: 'pack_c2_fauna_natural_wildlife', key: 'headbutt', target: 'attack_charge' }),
  c2_fauna_mountain_brown_bear: Object.freeze({ packId: 'pack_c2_fauna_natural_wildlife', key: 'stand', target: 'roar' }),
  c2_fauna_plow_water_ox: Object.freeze({ packId: 'pack_c2_fauna_natural_wildlife', key: 'charge', target: 'attack_charge' }),
  c2_fauna_forest_sika_deer: Object.freeze({ packId: 'pack_c2_fauna_natural_wildlife', key: 'rest', target: 'sleep', alias: true }),
  c5_fau_forest_spotted_deer: Object.freeze({ packId: 'pack_c2_fauna_natural_wildlife', key: 'rest', target: 'sleep', alias: true }),
});

const VOCAB_CONTEXT_KEYS = Object.freeze([
  'environment',
  'surface',
  'allowPreviewGauge',
  'timeline',
  'equipment',
  'prop',
  'authorizedSkills',
  'skillId',
  'occupiedHands',
  'target',
  'targetLocal',
  'targetId',
  'anchorId',
  'targetVisible',
  'isPublic',
  'targetLost',
  'sourceLost',
  'reachable',
  'hasFood',
  'hasSupport',
  'ceilingSupport',
  'webAnchor',
  'nest',
  'load',
  'hasLoad',
  'harness',
  'landing',
  'landingPoint',
  'displacementReceipt',
  'publicEvidence',
]);

const WRAPPED_PACKS = new WeakMap();
const SCOPE_BOUND_HANDLES = new WeakMap();
const HANDLE_PROVEN_WRAPPERS = new WeakMap();
const ENTRY_PROVEN_WRAPPERS = new WeakMap();

// Pure-data sidecars forwarded from Phase 2 modules onto wired entries. Each is read from the
// camelCase export, the UPPER_SNAKE export, or the module default entry, in that order.
const FORWARDED_SIDECARS = Object.freeze([
  'eyeProfile',
  'eyeSockets',
  'expressionSpec',
  'bodyMask',
  'speciesTaxonomy',
  'intelligenceTier',
  'emergentActions',
  'emergentPrimitives',
  'anatomicalPreset',
  'bendSign',
  'wingBind',
  'attackStyle',
  'fluidContainers',
  'fluidSources',
  'hydroRotors',
  'roomKit',
  'architecture',
  'windPropulsion',
  'riggingLines',
  'windSwaySpec',
  'leafSprigCards',
  'atmosphereProfile',
  'anomalyOverrideSpec',
  'weatherRecipe',
]);
const FLUID_SIDECARS = new Set(['fluidContainers', 'fluidSources', 'hydroRotors']);
const ARCHITECTURAL_ROOMKIT_CATEGORIES = new Set(['building', 'complex']);
const SIDECAR_UPPER_NAMES = Object.freeze(
  Object.fromEntries(FORWARDED_SIDECARS.map((k) => [k, k.replace(/[A-Z]/g, (c) => `_${c}`).toUpperCase()]))
);

function readModSidecars(mod, def, { skipFluid = false, nonArchitecturalRoomKit = false } = {}) {
  const out = {};
  for (const key of FORWARDED_SIDECARS) {
    if (skipFluid && FLUID_SIDECARS.has(key)) continue;
    const value = mod?.[key] ?? mod?.[SIDECAR_UPPER_NAMES[key]] ?? def?.[key];
    if (value !== undefined && value !== null) {
      if (key === 'roomKit' && nonArchitecturalRoomKit) {
        out.cabinRoomKit = value;
      } else {
        out[key] = value;
      }
    }
  }
  return out;
}

function readOwnDataDesc(obj, prop) {
  if (!obj || typeof obj !== 'object') return { present: false, ok: true, value: undefined };
  const desc = Object.getOwnPropertyDescriptor(obj, prop);
  if (!desc) return { present: false, ok: true, value: undefined };
  if (desc.get || (desc.set && !('value' in desc))) return { present: true, ok: false, value: undefined };
  return { present: true, ok: true, value: desc.value };
}

function readOwnHandleIdentity(handle) {
  const asset = readOwnDataDesc(handle, 'assetId');
  const id = readOwnDataDesc(handle, 'id');
  if (!asset.ok || !id.ok) return null;
  if (asset.present) {
    if (typeof asset.value !== 'string' || asset.value.length === 0) return null;
    if (id.present && id.value !== asset.value) return null;
    return { key: 'assetId', value: asset.value };
  }
  if (id.present) {
    if (typeof id.value !== 'string' || id.value.length === 0) return null;
    return { key: 'id', value: id.value };
  }
  return null;
}

function readOwnHandleAnimate(handle) {
  const desc = readOwnDataDesc(handle, 'animate');
  if (!desc.present || !desc.ok || typeof desc.value !== 'function') return null;
  return desc.value;
}

function isPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  if (typeof value.then === 'function') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isWritableProp(obj, prop) {
  if (!obj || typeof obj !== 'object') return false;
  let cur = obj;
  while (cur) {
    const desc = Object.getOwnPropertyDescriptor(cur, prop);
    if (desc) {
      if (typeof desc.set === 'function') return true;
      if (desc.get) return false;
      return desc.writable === true && (cur === obj || Object.isExtensible(obj));
    }
    cur = Object.getPrototypeOf(cur);
  }
  return Object.isExtensible(obj);
}

function isEntityInstance(value) {
  return Boolean(
    value &&
      typeof value === 'object' &&
      typeof value.id === 'string' &&
      value.id.length > 0 &&
      !value.object3D &&
      !value.stats
  );
}

function addStringItems(target, source) {
  if (!source) return;
  if (Array.isArray(source) || source instanceof Set) {
    for (const item of source) {
      if (typeof item === 'string' && item.length > 0) target.add(item);
    }
    return;
  }
  if (isPlainRecord(source)) {
    for (const [k, v] of Object.entries(source)) {
      if (v && typeof k === 'string' && k.length > 0) target.add(k);
    }
  }
}

function sameStringArray(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

function animateMapsRestToSleep(fn) {
  if (typeof fn !== 'function') return false;
  try {
    return REST_TO_SLEEP_RE.test(Function.prototype.toString.call(fn));
  } catch (_err) {
    return false;
  }
}

function bindScopeDispose(handle, ctx) {
  if (!handle || typeof handle.dispose !== 'function') return handle;
  const scope = ctx?.scope;
  if (!scope || typeof scope.onDispose !== 'function' || scope.disposed) return handle;
  let scopes = SCOPE_BOUND_HANDLES.get(handle);
  if (scopes?.has(scope)) return handle;
  const rawDispose = handle.dispose.bind(handle);
  let done = false;
  let cancel = null;
  const safeDispose = () => {
    if (done) return;
    done = true;
    const fn = cancel;
    cancel = null;
    fn?.();
    rawDispose();
  };
  cancel = scope.onDispose(safeDispose);
  if (!scopes) {
    scopes = new WeakSet();
    SCOPE_BOUND_HANDLES.set(handle, scopes);
  }
  scopes.add(scope);
  if (isWritableProp(handle, 'dispose')) {
    handle.dispose = safeDispose;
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

const SHEET_COMMON_KEYS = ['position', 'size', 'rotation', 'tint', 'id', 'name', 'axis', 'rotationY', 'rotY', 'color'];
const GLASS_PANE_KEYS = new Set([...SHEET_COMMON_KEYS, 'opacity']);
const CLOTH_PART_KEYS = new Set([...SHEET_COMMON_KEYS, 'pin', 'pinnedEdge', 'amplitude', 'phase', 'kind', 'continuous']);

// Pure-math quaternion helpers ([x, y, z, w]) matching three.js Euler 'XYZ' conventions.
function quatFromAxisAngle(ax, ay, az, angle) {
  const s = Math.sin(angle / 2);
  return [ax * s, ay * s, az * s, Math.cos(angle / 2)];
}

function quatFromEulerXYZ(x, y, z) {
  const c1 = Math.cos(x / 2);
  const c2 = Math.cos(y / 2);
  const c3 = Math.cos(z / 2);
  const s1 = Math.sin(x / 2);
  const s2 = Math.sin(y / 2);
  const s3 = Math.sin(z / 2);
  return [
    s1 * c2 * c3 + c1 * s2 * s3,
    c1 * s2 * c3 - s1 * c2 * s3,
    c1 * c2 * s3 + s1 * s2 * c3,
    c1 * c2 * c3 - s1 * s2 * s3,
  ];
}

function quatMultiply(a, b) {
  const [ax, ay, az, aw] = a;
  const [bx, by, bz, bw] = b;
  return [
    ax * bw + aw * bx + ay * bz - az * by,
    ay * bw + aw * by + az * bx - ax * bz,
    az * bw + aw * bz + ax * by - ay * bx,
    aw * bw - ax * bx - ay * by - az * bz,
  ];
}

function eulerXYZFromQuat([x, y, z, w]) {
  const m11 = 1 - 2 * (y * y + z * z);
  const m12 = 2 * (x * y - w * z);
  const m13 = 2 * (x * z + w * y);
  const m22 = 1 - 2 * (x * x + z * z);
  const m23 = 2 * (y * z - w * x);
  const m32 = 2 * (y * z + w * x);
  const m33 = 1 - 2 * (x * x + y * y);
  const ey = Math.asin(Math.min(1, Math.max(-1, m13)));
  if (Math.abs(m13) < 0.9999999) {
    return [Math.atan2(-m23, m33), ey, Math.atan2(-m12, m11)];
  }
  return [Math.atan2(m32, m22), ey, 0];
}

const _Q_TURN_Y = Object.freeze(quatFromAxisAngle(0, 1, 0, Math.PI / 2));
const _Q_TURN_X = Object.freeze(quatFromAxisAngle(1, 0, 0, -Math.PI / 2));

function composeSheetRotation(p, turnQuat) {
  let rx = 0;
  let ry = 0;
  let rz = 0;
  if (Array.isArray(p.rotation) && p.rotation.length === 3 && p.rotation.every(Number.isFinite)) {
    [rx, ry, rz] = p.rotation;
  } else if (Number.isFinite(p.rotationY ?? p.rotY)) {
    ry = p.rotationY ?? p.rotY;
  } else if (p.axis === 'x') {
    ry = Math.PI / 2;
  }
  if (!turnQuat) return [rx, ry, rz];
  const [ex, ey, ez] = eulerXYZFromQuat(quatMultiply(quatFromEulerXYZ(rx, ry, rz), turnQuat));
  return [+ex.toFixed(6), +ey.toFixed(6), +ez.toFixed(6)];
}

function normalizeSheetParts(parts, isCloth) {
  if (!Array.isArray(parts) || parts.length === 0) return parts;
  const allowed = isCloth ? CLOTH_PART_KEYS : GLASS_PANE_KEYS;
  let changed = false;
  const out = [];
  for (const p of parts) {
    if (!p || typeof p !== 'object' || Array.isArray(p)) {
      changed = true;
      continue;
    }
    // Preserve XPBD wearable garment clothParts verbatim without stripping XPBD keys.
    if (isCloth && ('socketId' in p || 'anchorBones' in p || 'minClearanceM' in p)) {
      out.push(p);
      continue;
    }
    const keys = Object.keys(p);
    const hasExtra = keys.some((k) => !allowed.has(k));
    const isVec3Size = Array.isArray(p.size) && p.size.length === 3 && p.size.every(Number.isFinite);
    if (!hasExtra && !isVec3Size) {
      out.push(p);
      continue;
    }
    changed = true;
    const next = {};
    for (const k of keys) {
      if (allowed.has(k)) next[k] = p[k];
    }
    if (isVec3Size) {
      const [dx, dy, dz] = p.size;
      if (dz <= dx && dz <= dy) {
        next.size = Object.freeze([dx, dy]);
      } else if (dx <= dy && dx <= dz) {
        next.size = Object.freeze([dz, dy]);
        next.rotation = Object.freeze(composeSheetRotation(p, _Q_TURN_Y));
        delete next.axis;
        delete next.rotationY;
        delete next.rotY;
      } else {
        next.size = Object.freeze([dx, dz]);
        next.rotation = Object.freeze(composeSheetRotation(p, _Q_TURN_X));
        delete next.axis;
        delete next.rotationY;
        delete next.rotY;
      }
    }
    out.push(Object.freeze(next));
  }
  return changed ? Object.freeze(out) : parts;
}

function sanitizeWaterId(raw, fallback, used) {
  let base = typeof raw === 'string' ? raw.toLowerCase().replace(/[^a-z0-9_]+/g, '_').replace(/^_+/, '') : '';
  if (!base || !/^[a-z]/.test(base)) base = `${fallback}_${base || used.size + 1}`;
  let cand = base;
  let n = 2;
  while (used.has(cand)) {
    cand = `${base}_${n}`;
    n += 1;
  }
  used.add(cand);
  return cand;
}

function rectOutline(minX, maxX, minZ, maxZ) {
  if (![minX, maxX, minZ, maxZ].every(Number.isFinite) || maxX <= minX + 1e-4 || maxZ <= minZ + 1e-4) return null;
  const r = (v) => +v.toFixed(5);
  return [
    [r(minX), r(minZ)],
    [r(maxX), r(minZ)],
    [r(maxX), r(maxZ)],
    [r(minX), r(maxZ)],
  ];
}

function regularPolyOutline(cx, cz, radius, sides = 8) {
  if (![cx, cz, radius].every(Number.isFinite) || radius <= 1e-4) return null;
  const pts = [];
  for (let i = 0; i < sides; i += 1) {
    const a = ((i + 0.5) * Math.PI * 2) / sides;
    pts.push([+(cx + radius * Math.cos(a)).toFixed(5), +(cz + radius * Math.sin(a)).toFixed(5)]);
  }
  return pts;
}

function extractPoolOutline(b) {
  if (Array.isArray(b.outlineXZ) && b.outlineXZ.length >= 3) {
    return b.outlineXZ.map((pt) => (Array.isArray(pt) && pt.length === 2 ? [+pt[0], +pt[1]] : null)).filter(Boolean);
  }
  if (Number.isFinite(b.minX) && Number.isFinite(b.maxX) && Number.isFinite(b.minZ) && Number.isFinite(b.maxZ)) {
    return rectOutline(b.minX, b.maxX, b.minZ, b.maxZ);
  }
  if (b.bounds && Number.isFinite(b.bounds.minX) && Number.isFinite(b.bounds.maxX)) {
    return rectOutline(b.bounds.minX, b.bounds.maxX, b.bounds.minZ, b.bounds.maxZ);
  }
  if (Array.isArray(b.min) && b.min.length === 3 && Array.isArray(b.max) && b.max.length === 3) {
    return rectOutline(b.min[0], b.max[0], b.min[2], b.max[2]);
  }
  if (b.boundsMeters?.min && b.boundsMeters?.max) {
    return rectOutline(b.boundsMeters.min.x, b.boundsMeters.max.x, b.boundsMeters.min.z, b.boundsMeters.max.z);
  }
  const c = Array.isArray(b.center) ? b.center : null;
  const cx = c ? c[0] : b.center?.x;
  const cz = c ? (c.length === 3 ? c[2] : c[1]) : b.center?.z;
  if (Number.isFinite(cx) && Number.isFinite(cz)) {
    if (Array.isArray(b.halfExtents) && b.halfExtents.length >= 2) {
      const hx = b.halfExtents[0];
      const hz = b.halfExtents.length === 3 ? b.halfExtents[2] : b.halfExtents[1];
      return rectOutline(cx - hx, cx + hx, cz - hz, cz + hz);
    }
    const rad = b.innerRadiusMeters ?? b.radiusMeters ?? b.radius ?? b.outerRadiusMeters;
    if (Number.isFinite(rad)) {
      const sides = b.shape === 'hexagon' ? 6 : b.shape === 'circle' ? 12 : 8;
      return regularPolyOutline(cx, cz, rad, sides);
    }
  }
  return null;
}

function poolCentroid(outline) {
  let sx = 0;
  let sz = 0;
  for (const [x, z] of outline) {
    sx += x;
    sz += z;
  }
  return [sx / outline.length, sz / outline.length];
}

function tryAcceptFlow(pool, cand) {
  try {
    readWaterLayout({ version: 2, pools: [pool], flows: [cand] });
    return true;
  } catch (_err) {
    return false;
  }
}

function normalizeWaterLayout(raw) {
  if (!raw || typeof raw !== 'object') return null;
  try {
    readWaterLayout(raw);
    return raw;
  } catch (_err) {
    // Convert authoring shorthand (basins/spouts/from-to flows/scalar spanXZ) to strict v2 input shape.
  }
  const srcPools = Array.isArray(raw.pools) ? raw.pools : Array.isArray(raw.basins) ? raw.basins : [];
  if (!srcPools.length) return null;
  const usedIds = new Set();
  const pools = [];
  const rawIdToPool = new Map();
  for (const b of srcPools) {
    if (!b || typeof b !== 'object') continue;
    const outlineXZ = extractPoolOutline(b);
    if (!outlineXZ || outlineXZ.length < 3) continue;
    const bottomY = b.bottomY ?? b.floorY ?? b.basinFloorY ?? b.min?.[1] ?? b.boundsMeters?.min?.y;
    const rimY = b.rimY ?? b.rimTopY ?? b.max?.[1] ?? b.boundsMeters?.max?.y;
    let levelY = b.levelY ?? b.surfaceY ?? b.waterSurfaceY ?? b.waterLevelY;
    if (![bottomY, rimY, levelY].every(Number.isFinite) || rimY <= bottomY + 1e-4) continue;
    if (!(bottomY < levelY && levelY < rimY)) {
      levelY = +(bottomY + (rimY - bottomY) * 0.72).toFixed(5);
    }
    const maxWave = Math.min((levelY - bottomY) * 0.25, (rimY - levelY) * 0.25);
    const waveM = +Math.max(0, Math.min(Number.isFinite(b.waveM) ? b.waveM : 0.015, maxWave)).toFixed(5);
    const id = sanitizeWaterId(b.id, 'pool', usedIds);
    const pool = { id, outlineXZ, bottomY, levelY, rimY, waveM };
    try {
      readWaterLayout({ version: 2, pools: [pool], flows: [] });
      pools.push(pool);
      rawIdToPool.set(b.id ?? id, pool);
      rawIdToPool.set(id, pool);
    } catch (_poolErr) {
      // Skip degenerate basin.
    }
  }
  if (!pools.length) return null;

  const flows = [];
  const srcFlows = Array.isArray(raw.flows) ? raw.flows : [];
  for (const f of srcFlows) {
    if (!f || typeof f !== 'object') continue;
    if (['jet', 'pour', 'cascade'].includes(f.kind) && Array.isArray(f.source) && Array.isArray(f.landingXZ)) {
      const pool = rawIdToPool.get(f.receiver);
      if (!pool) continue;
      const cand = {
        id: sanitizeWaterId(f.id, 'flow', usedIds),
        kind: f.kind,
        source: f.source.slice(0, 3),
        receiver: pool.id,
        landingXZ: f.landingXZ.slice(0, 2),
        widthM: Number.isFinite(f.widthM) && f.widthM > 0 ? f.widthM : 0.2,
      };
      if (f.kind === 'jet' && Number.isFinite(f.apexY)) cand.apexY = f.apexY;
      if (f.kind === 'cascade') {
        if (Array.isArray(f.spanXZ) && f.spanXZ.length === 2 && f.spanXZ.every(Number.isFinite)) {
          const len = Math.hypot(f.spanXZ[0], f.spanXZ[1]);
          cand.spanXZ = len > 1e-6 ? [f.spanXZ[0] / len, f.spanXZ[1] / len] : [1, 0];
        } else {
          const dx = cand.landingXZ[0] - cand.source[0];
          const dz = cand.landingXZ[1] - cand.source[2];
          const len = Math.hypot(dx, dz);
          cand.spanXZ = len > 1e-6 ? [-dz / len, dx / len] : [1, 0];
        }
      }
      if (tryAcceptFlow(pool, cand)) flows.push(cand);
    } else if (Array.isArray(f.from) && f.from.length === 3 && Array.isArray(f.to) && f.to.length === 3) {
      const targetXZ = [f.to[0], f.to[2]];
      for (const pool of pools) {
        if (f.to[1] <= pool.levelY + pool.waveM + 0.05) continue;
        const cand = {
          id: sanitizeWaterId(f.id, 'flow', usedIds),
          kind: 'pour',
          source: f.to.slice(0, 3),
          receiver: pool.id,
          landingXZ: targetXZ,
          widthM: Number.isFinite(f.widthM) && f.widthM > 0 ? Math.min(f.widthM, 0.45) : 0.2,
        };
        if (tryAcceptFlow(pool, cand)) {
          flows.push(cand);
          break;
        }
      }
    }
  }
  const srcSpouts = Array.isArray(raw.spouts) ? raw.spouts : [];
  for (const s of srcSpouts) {
    if (!s || typeof s !== 'object' || !Array.isArray(s.position) || s.position.length !== 3) continue;
    const pool = rawIdToPool.get(s.target ?? s.receiver);
    if (!pool || s.position[1] <= pool.levelY + pool.waveM + 0.02) continue;
    const [cx, cz] = poolCentroid(pool.outlineXZ);
    const id = sanitizeWaterId(s.id, 'spout', usedIds);
    const base = { id, kind: 'pour', source: s.position.slice(0, 3), receiver: pool.id, widthM: 0.12 };
    const candidates = [
      [s.position[0], s.position[2]],
      [(s.position[0] + cx) * 0.5, (s.position[2] + cz) * 0.5],
      [cx, cz],
    ];
    for (const landingXZ of candidates) {
      const cand = { ...base, landingXZ };
      if (tryAcceptFlow(pool, cand)) {
        flows.push(cand);
        break;
      }
    }
  }

  const result = { version: 2, pools, flows };
  try {
    readWaterLayout(result);
    return Object.freeze(result);
  } catch (_err) {
    const fallback = { version: 2, pools, flows: [] };
    try {
      readWaterLayout(fallback);
      return Object.freeze(fallback);
    } catch (_err2) {
      return null;
    }
  }
}

function wireCraftEntry(entry, cfg, packId = '') {
  const { mod, vs, span, bounds: cfgBounds, kineticParts: cfgKp, furnishingMeta: cfgFm, interactionSockets: cfgSock, articulations: cfgArt } = cfg;
  const def = mod.default;
  const rawBuild = typeof mod.build === 'function' ? mod.build : typeof def?.build === 'function' ? def.build : null;
  if (!rawBuild) return entry;

  const baseEntry = entry.budgetVariant ?? entry;
  const isNonphysical = Boolean(replacementSystem(packId, baseEntry));
  const useVs = vs > 0 ? vs : entry.budget?.voxelSizeMeters ?? 0.02;
  const useSpan = Array.isArray(span) && span.length === 3 ? span : validBounds(cfgBounds) ? spanFromBounds(cfgBounds, useVs) : [32, 32, 32];

  const rawFluidContainers = mod.fluidContainers ?? mod.FLUID_CONTAINERS ?? def?.fluidContainers ?? null;
  const rawFluidSources = mod.fluidSources ?? mod.FLUID_SOURCES ?? def?.fluidSources ?? null;
  const rawHydroRotors = mod.hydroRotors ?? mod.HYDRO_ROTORS ?? def?.hydroRotors ?? null;
  const modFluidContainers = Array.isArray(rawFluidContainers) ? rawFluidContainers : null;
  const modFluidSources = Array.isArray(rawFluidSources) ? rawFluidSources : null;
  const modHydroRotors = Array.isArray(rawHydroRotors) ? rawHydroRotors : null;
  const modWaterLayout = modFluidContainers
    ? null
    : normalizeWaterLayout(mod.waterLayout ?? def?.waterLayout ?? null);
  const modClothParts = normalizeSheetParts(mod.clothParts ?? def?.clothParts ?? null, true);
  const modGlassPanes = normalizeSheetParts(mod.glassPanes ?? def?.glassPanes ?? null, false);
  const modAtomic = mod.atomicSpec ?? def?.atomicSpec ?? null;
  const modFurn = mod.furnishingMeta ?? def?.furnishingMeta ?? cfgFm ?? null;
  const modSpec = mod.spec ?? def?.spec ?? null;
  const modFacade = mod.facadePlan ?? def?.facadePlan ?? null;
  const modInterior = mod.interiorMeta ?? def?.interiorMeta ?? null;
  const modFacilities = mod.facilities ?? def?.facilities ?? null;
  const modKinetic = mod.kineticMetadata ?? def?.kineticMetadata ?? null;
  const modKineticParts = mod.kineticParts ?? def?.kineticParts ?? cfgKp ?? null;
  const modBuilding = mod.buildingMeta ?? def?.buildingMeta ?? null;
  const rawModColliders = mod.colliders ?? def?.colliders ?? null;
  const modColliders = Array.isArray(rawModColliders) && rawModColliders.length > 0 ? rawModColliders : null;
  const modInteractionSockets = mod.interactionSockets ?? def?.interactionSockets ?? cfgSock ?? null;
  const isArchitecturalEntry = ARCHITECTURAL_ROOMKIT_CATEGORIES.has(baseEntry.category);
  const modSidecars = readModSidecars(mod, def, {
    skipFluid: true,
    nonArchitecturalRoomKit: !isArchitecturalEntry,
  });

  const buildFn = (id, ctx = {}) => {
    let handle = rawBuild(id, ctx);
    if (!handle || (!handle.stats && !handle.object3D && !handle.buffers)) {
      handle = rawBuild(ctx);
    }
    if (handle) {
      handle.craftTier = MASTER;
      if (modAtomic && !handle.atomicSpec) handle.atomicSpec = modAtomic;
      if (modSidecars.architecture && !handle.architecture) {
        handle.architecture = modSidecars.architecture;
      }
      if (!handle.fluidContainers && modFluidContainers) {
        handle.fluidContainers = modFluidContainers;
      }
      if (!handle.fluidSources && modFluidSources) {
        handle.fluidSources = modFluidSources;
      }
      if (!handle.hydroRotors && modHydroRotors) {
        handle.hydroRotors = modHydroRotors;
      }
      const hasFluidContainers = Array.isArray(handle.fluidContainers);
      if (hasFluidContainers) {
        if (handle.waterFeatures) delete handle.waterFeatures;
        if (handle.waterLayout) delete handle.waterLayout;
      } else {
        if (handle.waterLayout) {
          const normWater = normalizeWaterLayout(handle.waterLayout);
          if (normWater) handle.waterLayout = normWater;
          else delete handle.waterLayout;
        } else if (modWaterLayout) {
          handle.waterLayout = modWaterLayout;
        }
        if (handle.waterLayout && handle.waterFeatures) delete handle.waterFeatures;
      }
      if (
        handle.interiorMeta &&
        typeof handle.interiorMeta === 'object' &&
        (handle.fluidContainers || handle.fluidSources || handle.hydroRotors)
      ) {
        const nextInterior = {
          ...handle.interiorMeta,
          ...(handle.fluidContainers && !handle.interiorMeta.fluidContainers
            ? { fluidContainers: handle.fluidContainers }
            : {}),
          ...(handle.fluidSources && !handle.interiorMeta.fluidSources
            ? { fluidSources: handle.fluidSources }
            : {}),
          ...(handle.hydroRotors && !handle.interiorMeta.hydroRotors
            ? { hydroRotors: handle.hydroRotors }
            : {}),
        };
        handle.interiorMeta = Object.isFrozen(handle.interiorMeta)
          ? Object.freeze(nextInterior)
          : nextInterior;
      }
      if (Array.isArray(handle.clothParts)) {
        if (handle.clothParts.length) {
          handle.clothParts = normalizeSheetParts(handle.clothParts, true);
        }
      } else if (Array.isArray(modClothParts) && modClothParts.length) {
        handle.clothParts = modClothParts;
      }
      if (Array.isArray(handle.glassPanes)) {
        if (handle.glassPanes.length) {
          handle.glassPanes = normalizeSheetParts(handle.glassPanes, false);
        }
      } else if (Array.isArray(modGlassPanes) && modGlassPanes.length) {
        handle.glassPanes = modGlassPanes;
      }
      if (Array.isArray(handle.kineticParts) && handle.kineticParts.length) {
        handle.kineticParts = normalizeKineticParts(handle.kineticParts);
      }
    }
    return handle;
  };

  const upgraded = upgrade(baseEntry, buildFn, useVs, useSpan);
  const outBounds = validBounds(cfgBounds) ? cfgBounds : upgraded.bounds;
  const outColliders = modColliders
    ? modColliders
    : validBounds(cfgBounds)
      ? rescaleColliders(baseEntry, cfgBounds)
      : upgraded.colliders;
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

  const syncedInterior =
    modInterior && (modFluidContainers || modFluidSources || modHydroRotors)
      ? Object.freeze({
          ...modInterior,
          ...(modFluidContainers && !modInterior.fluidContainers ? { fluidContainers: modFluidContainers } : {}),
          ...(modFluidSources && !modInterior.fluidSources ? { fluidSources: modFluidSources } : {}),
          ...(modHydroRotors && !modInterior.hydroRotors ? { hydroRotors: modHydroRotors } : {}),
        })
      : modInterior;

  const v2Out = {
    ...upgraded,
    bounds: outBounds,
    ...(outColliders ? { colliders: outColliders } : {}),
    budgetVariant: baseEntry,
    allowSubmergedBelowZero: outBounds.min.y < 0 ? true : false,
    ...(modBuilding ? { buildingMeta: modBuilding } : {}),
    ...(modSpec ? { spec: modSpec } : {}),
    ...(modFacade ? { facadePlan: modFacade } : {}),
    ...(syncedInterior ? { interiorMeta: syncedInterior } : {}),
    ...(modFacilities ? { facilities: modFacilities } : {}),
    ...(modKinetic ? { kineticMetadata: modKinetic } : {}),
    ...(Array.isArray(modKineticParts) && modKineticParts.length
      ? { kineticParts: normalizeKineticParts(modKineticParts) }
      : {}),
    ...(!isNonphysical && modAtomic && modAtomic.version === 1 ? { atomicSpec: modAtomic } : {}),
    ...(mergedFurn ? { furnishingMeta: mergedFurn } : {}),
    ...(mergedFurn?.interactionSockets
      ? { interactionSockets: mergedFurn.interactionSockets }
      : modInteractionSockets
        ? { interactionSockets: modInteractionSockets }
        : {}),
    ...(Array.isArray(modClothParts) && modClothParts.length ? { clothParts: modClothParts } : {}),
    ...(Array.isArray(modGlassPanes) && modGlassPanes.length ? { glassPanes: modGlassPanes } : {}),
    ...modSidecars,
    ...(modFluidContainers ? { fluidContainers: modFluidContainers } : {}),
    ...(modFluidSources ? { fluidSources: modFluidSources } : {}),
    ...(modHydroRotors ? { hydroRotors: modHydroRotors } : {}),
    ...(!modFluidContainers && modWaterLayout ? { waterLayout: modWaterLayout } : {}),
  };
  if (v2Out.fluidContainers) {
    delete v2Out.waterFeatures;
    delete v2Out.waterLayout;
  } else if (v2Out.waterLayout) {
    delete v2Out.waterFeatures;
  }

  // Dual-Variant Building Architecture:
  // Restore Version 1 (`laXX`) mastercraft buildings as the default primary style
  // while preserving Version 2 (`p3b`/`p4s2`/`p5b`/`p4b`/`r18`) alongside as
  // Variant B (`styleVariants.v2` / `variantB`) with zero entry-count mutation.
  const entryVs = entry.budget?.voxelSizeMeters ?? 0;
  const isDualVariantLaPrimary = Boolean(
    entry.craftTier === MASTER &&
      hasOwn(v2Out, 'roomKit') &&
      entryVs >= 0.06 &&
      (entry.spec || entry.shellSpec)
  );
  if (!isDualVariantLaPrimary) {
    return Object.freeze(v2Out);
  }

  const v1HasRoomKit = hasOwn(entry, 'roomKit');
  const v1HasAtomic = Boolean(entry.atomicSpec && entry.atomicSpec.version === 1);
  const v1Bounds = validBounds(entry.bounds) ? entry.bounds : outBounds;
  const contractOwner = v1HasAtomic ? entry : v2Out;
  const mergedFluidContainers = contractOwner.fluidContainers ?? entry.fluidContainers ?? v2Out.fluidContainers ?? null;
  const mergedFluidSources = contractOwner.fluidSources ?? entry.fluidSources ?? v2Out.fluidSources ?? null;
  const mergedHydroRotors = contractOwner.hydroRotors ?? entry.hydroRotors ?? v2Out.hydroRotors ?? null;
  const mergedWaterLayout = mergedFluidContainers
    ? null
    : (contractOwner.waterLayout ?? entry.waterLayout ?? v2Out.waterLayout ?? null);
  const v1OwnKineticParts =
    Array.isArray(entry.kineticParts) && entry.kineticParts.length ? entry.kineticParts : null;
  const v1OwnWaterLayout = !entry.fluidContainers && entry.waterLayout ? entry.waterLayout : null;
  const v1KineticParts =
    Array.isArray(contractOwner.kineticParts) && contractOwner.kineticParts.length
      ? contractOwner.kineticParts
      : v1OwnKineticParts;
  const v1ClothParts =
    Array.isArray(entry.clothParts) && entry.clothParts.length ? entry.clothParts : null;
  const v1GlassPanes =
    Array.isArray(entry.glassPanes) && entry.glassPanes.length ? entry.glassPanes : null;

  // When dualOut renders the default v1 (`entry`) geometry while carrying v2Out's descriptor
  // contract for atomicSpec/AssetRoutes parity, explicitly bind handle.kineticParts (and v1
  // waterLayout when present) so featureSpec(handle, dualOut) never grafts missing v2 child
  // nodes onto v1 meshes (see KineticAndWaterDriver.js:15 handle-level channel suppression).
  const mergedArchitecture = entry.architecture ?? v2Out.architecture ?? null;
  const needsV1KineticSuppression = Boolean(v1KineticParts && v1KineticParts !== v1OwnKineticParts);
  const bindV1HandleChannels = (handle) => {
    if (!handle || typeof handle !== 'object') return handle;
    const setKinetic = needsV1KineticSuppression && !hasOwn(handle, 'kineticParts');
    const setWaterLayout = Boolean(v1OwnWaterLayout && !hasOwn(handle, 'waterLayout'));
    const setArchitecture = Boolean(mergedArchitecture && !hasOwn(handle, 'architecture'));
    if (!setKinetic && !setWaterLayout && !setArchitecture) return handle;
    if (Object.isFrozen(handle) || !Object.isExtensible(handle)) {
      return {
        ...handle,
        ...(setKinetic ? { kineticParts: v1OwnKineticParts ?? [] } : {}),
        ...(setWaterLayout ? { waterLayout: v1OwnWaterLayout } : {}),
        ...(setArchitecture ? { architecture: mergedArchitecture } : {}),
      };
    }
    if (setKinetic) handle.kineticParts = v1OwnKineticParts ?? [];
    if (setWaterLayout) handle.waterLayout = v1OwnWaterLayout;
    if (setArchitecture) handle.architecture = mergedArchitecture;
    return handle;
  };

  const keepPendingDualBuilding = SINGLE_VERSION_MERGE_TRAITS_PENDING_IDS.has(entry.id);
  let pendingDualFields = null;
  let v1Descriptor = null;
  let v2Descriptor = null;
  if (keepPendingDualBuilding) {
    v1Descriptor = Object.freeze({
      ...entry,
      styleVariant: 'v1',
      styleLabel: '版本 1 (主风格)',
      isPrimaryStyle: true,
    });
    v2Descriptor = Object.freeze({
      ...v2Out,
      styleVariant: 'v2',
      styleLabel: '版本 2 (变体 B)',
      isPrimaryStyle: false,
    });
    const styleVariants = Object.freeze({
      v1: v1Descriptor,
      v2: v2Descriptor,
    });
    pendingDualFields = {
      defaultStyleVariant: 'v1',
      styleVariants,
      variantB: v2Descriptor,
    };
  }

  const dualOut = {
    ...v2Out,
    ...entry,
    bounds: v1Bounds,
    ...(entry.colliders ? { colliders: entry.colliders } : outColliders ? { colliders: outColliders } : {}),
    budget: entry.budget ?? v2Out.budget,
    budgetVariant: baseEntry,
    allowSubmergedBelowZero: v1Bounds.min.y < 0 ? true : false,
    ...(contractOwner.atomicSpec ? { atomicSpec: contractOwner.atomicSpec } : {}),
    ...(contractOwner.furnishingMeta
      ? { furnishingMeta: contractOwner.furnishingMeta }
      : entry.furnishingMeta
        ? { furnishingMeta: entry.furnishingMeta }
        : {}),
    ...(contractOwner.interactionSockets
      ? { interactionSockets: contractOwner.interactionSockets }
      : entry.interactionSockets
        ? { interactionSockets: entry.interactionSockets }
        : {}),
    ...(v1KineticParts ? { kineticParts: v1KineticParts } : {}),
    ...(v1ClothParts ? { clothParts: v1ClothParts } : {}),
    ...(v1GlassPanes ? { glassPanes: v1GlassPanes } : {}),
    ...(mergedFluidContainers ? { fluidContainers: mergedFluidContainers } : {}),
    ...(mergedFluidSources ? { fluidSources: mergedFluidSources } : {}),
    ...(mergedHydroRotors ? { hydroRotors: mergedHydroRotors } : {}),
    ...(mergedWaterLayout ? { waterLayout: mergedWaterLayout } : {}),
    ...(v1HasRoomKit ? { roomKit: entry.roomKit } : v2Out.roomKit ? { roomKit: v2Out.roomKit } : {}),
    ...(mergedArchitecture ? { architecture: mergedArchitecture } : {}),
    ...(pendingDualFields || {}),
    buildVisual(ctx = {}) {
      if (ctx?.contractBudget) return baseEntry.buildVisual(ctx);
      if (keepPendingDualBuilding) {
        const requested = ctx?.styleVariant ?? ctx?.variant;
        if (requested === 'v2' || requested === 'variantB') {
          return v2Descriptor.buildVisual(ctx);
        }
        if (requested === 'v1' || requested === 'primary') {
          return bindV1HandleChannels(v1Descriptor.buildVisual(ctx));
        }
        if (ctx?.layout && !v1HasRoomKit) {
          return v2Descriptor.buildVisual(ctx);
        }
        return bindV1HandleChannels(v1Descriptor.buildVisual(ctx));
      }
      if (ctx?.layout && !v1HasRoomKit) {
        return v2Out.buildVisual(ctx);
      }
      return bindV1HandleChannels(entry.buildVisual(ctx));
    },
  };
  if (!keepPendingDualBuilding) {
    delete dualOut.styleVariants;
    delete dualOut.variantB;
    delete dualOut.defaultStyleVariant;
    delete dualOut.hasDualVariant;
    delete dualOut.styleVariant;
    delete dualOut.styleLabel;
    delete dualOut.isPrimaryStyle;
  }
  if (!v1KineticParts) delete dualOut.kineticParts;
  if (!v1ClothParts) delete dualOut.clothParts;
  if (!v1GlassPanes) delete dualOut.glassPanes;
  if (dualOut.fluidContainers) {
    delete dualOut.waterFeatures;
    delete dualOut.waterLayout;
  } else if (dualOut.waterLayout) {
    delete dualOut.waterFeatures;
  }
  return Object.freeze(dualOut);
}

function collectExplicitWrapperProofs(sources) {
  const out = Object.create(null);
  for (const src of sources) {
    if (!isPlainRecord(src)) continue;
    for (const key of Object.keys(src)) {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
      if (!hasOwn(out, key)) out[key] = src[key];
    }
  }
  return out;
}

function getAuditedWrapperSpec(entryId, mod, def) {
  if (typeof entryId !== 'string' || !hasOwn(AUDITED_LEGACY_WRAPPERS, entryId)) return null;
  const spec = AUDITED_LEGACY_WRAPPERS[entryId];
  const modItemId = mod?.ITEM_ID ?? mod?.ASSET_ID ?? def?.id;
  const modPackId = mod?.PACK_ID ?? def?.packId;
  if (modItemId !== entryId || modPackId !== spec.packId) return null;
  return spec;
}

function readSpecialHint(entry, mod, def, useMotion) {
  const explicit = mod?.SPECIAL ?? def?.special ?? entry?.special;
  if (typeof explicit === 'string' && explicit.length > 0) return explicit;
  const arch = useMotion?.archetype ?? def?.motionProfile?.archetype ?? entry?.motionProfile?.archetype;
  const rigArch = def?.creatureMeta?.rigCategory ?? entry?.creatureMeta?.rigCategory;
  if (arch === 'slime_elemental' || rigArch === 'slime_elemental') return 'pulse';
  if (arch === 'serpentine' || arch === 'floating_ethereal') return 'special';
  return null;
}

function readVocabContext(safeCtx) {
  const out = {};
  let hasAny = false;
  for (const key of VOCAB_CONTEXT_KEYS) {
    if (safeCtx[key] !== undefined) {
      out[key] = safeCtx[key];
      hasAny = true;
    }
  }
  return hasAny ? out : undefined;
}

function normalizeJointsForVocab(joints) {
  if (!joints) return undefined;
  if (joints instanceof Map) {
    const out = Object.create(null);
    for (const [k, v] of joints.entries()) {
      if (typeof k === 'string') out[k] = v;
    }
    return out;
  }
  if (isPlainRecord(joints)) {
    const out = Object.create(null);
    for (const key of Reflect.ownKeys(joints)) {
      if (typeof key !== 'string') return joints;
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') return joints;
      const desc = Object.getOwnPropertyDescriptor(joints, key);
      if (!desc || desc.get || desc.set) return joints;
      if (!desc.enumerable) continue;
      out[key] = desc.value;
    }
    return out;
  }
  if (Array.isArray(joints) || joints instanceof Set) return joints;
  return undefined;
}

function filterBaseActionsForRig(keys, allowedBase) {
  const out = [];
  const seen = new Set();
  for (const raw of keys) {
    if (typeof raw !== 'string') continue;
    let key = raw;
    if (creatureVocabulary.categoryOf(raw) === 'alias') {
      const aliased = creatureVocabulary.resolveAlias(raw);
      if (!aliased.ok) continue;
      key = aliased.key;
    }
    if (!creatureVocabulary.isBase(key)) continue;
    if (allowedBase && !allowedBase.has(key)) continue;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(key);
  }
  return out;
}

function classifyDescriptorActions({ entry, mod, def, cfg, useMotion, baseActionsRaw, modActionsRaw, hasModActions }) {
  const entryId = typeof entry.id === 'string' ? entry.id : null;
  const rawArchetype = useMotion?.archetype ?? entry.creatureMeta?.rigCategory ?? null;
  const isWagon = rawArchetype === 'wagon';
  const rawSource = hasModActions ? modActionsRaw : baseActionsRaw;
  const rawSet = new Set(rawSource.filter((k) => typeof k === 'string'));

  // Preserve legacy core slots from base only when a non-wagon override omitted them.
  const orderedSource = [];
  if (hasModActions && !isWagon && baseActionsRaw.length > 0) {
    const missingBaseLegacy = creatureVocabulary.legacySlots.filter(
      (slot) => baseActionsRaw.includes(slot) && !rawSet.has(slot)
    );
    if (missingBaseLegacy.length > 0) {
      const slotPool = new Set(missingBaseLegacy);
      for (const k of rawSource) {
        if (LEGACY_SLOT_SET.has(k)) slotPool.add(k);
      }
      for (const slot of creatureVocabulary.legacySlots) {
        if (slotPool.has(slot)) orderedSource.push(slot);
      }
      for (const k of rawSource) {
        if (!LEGACY_SLOT_SET.has(k)) orderedSource.push(k);
      }
    } else {
      orderedSource.push(...rawSource);
    }
  } else {
    orderedSource.push(...rawSource);
  }

  const explicitProofs = collectExplicitWrapperProofs([cfg.legacyWrappers, mod.legacyWrappers, def.legacyWrappers]);
  const inheritedProofs = !hasModActions ? ENTRY_PROVEN_WRAPPERS.get(entry) : null;
  const auditedSpec = getAuditedWrapperSpec(entryId, mod, def);
  const specialHint = readSpecialHint(entry, mod, def, useMotion);

  const actions = [];
  const baseActions = [];
  const extraActions = [];
  const seen = new Set();
  const seenBase = new Set();
  const aliases = Object.create(null);
  const provenWrappers = Object.create(null);
  let hasAliases = false;
  let hasProven = false;

  const pushUnique = (list, set, key) => {
    if (set.has(key)) return;
    set.add(key);
    list.push(key);
  };

  for (const raw of orderedSource) {
    if (typeof raw !== 'string') continue;
    const cat = creatureVocabulary.categoryOf(raw);
    if (!cat) continue;
    if (cat === 'base') {
      pushUnique(actions, seen, raw);
      pushUnique(baseActions, seenBase, raw);
      continue;
    }
    if (cat === 'alias') {
      const resolved = creatureVocabulary.resolveAlias(raw);
      if (resolved.ok && creatureVocabulary.isBase(resolved.key)) {
        aliases[raw] = resolved.key;
        hasAliases = true;
        pushUnique(actions, seen, resolved.key);
        pushUnique(baseActions, seenBase, resolved.key);
      }
      continue;
    }
    if (cat === 'variant' || cat === 'conditional' || cat === 'primitive') {
      if (!seen.has(raw)) {
        seen.add(raw);
        actions.push(raw);
        extraActions.push(raw);
      }
      continue;
    }
    if (cat === 'legacy_wrapper') {
      const spec = creatureVocabulary.legacyWrappers[raw];
      if (!spec || spec.kind === 'alias') continue;
      let proof = null;
      if (hasOwn(explicitProofs, raw)) {
        proof = explicitProofs[raw];
      } else if (inheritedProofs && hasOwn(inheritedProofs, raw)) {
        proof = inheritedProofs[raw];
      } else if (auditedSpec && !auditedSpec.alias && auditedSpec.key === raw) {
        proof = { verified: true, target: auditedSpec.target };
      }
      if (!proof) continue;
      const check = creatureVocabulary.verifyLegacyWrapper(raw, {
        entryId,
        special: specialHint,
        legacyWrappers: { [raw]: proof },
      });
      if (check.ok) {
        provenWrappers[raw] = Object.freeze({ verified: true, target: check.target });
        hasProven = true;
        if (!seen.has(raw)) {
          seen.add(raw);
          actions.push(raw);
          extraActions.push(raw);
        }
      }
    }
  }

  // Only recognize the two audited deer `rest -> sleep` aliases when `sleep` is declared and proven.
  if (seenBase.has('sleep') && (hasOwn(explicitProofs, 'rest') || (auditedSpec?.alias && auditedSpec.key === 'rest'))) {
    const restProof = hasOwn(explicitProofs, 'rest')
      ? explicitProofs.rest
      : { verified: true, target: auditedSpec.target };
    const check = creatureVocabulary.verifyLegacyWrapper('rest', {
      entryId,
      legacyWrappers: { rest: restProof },
    });
    if (check.ok && check.kind === 'alias') {
      aliases.rest = check.target;
      hasAliases = true;
      provenWrappers.rest = Object.freeze({ verified: true, target: check.target });
      hasProven = true;
    }
  }

  return {
    actions: actions.length ? Object.freeze(actions) : hasModActions ? Object.freeze([]) : undefined,
    baseActions: Object.freeze(baseActions),
    extraActions: Object.freeze(extraActions),
    aliases: hasAliases ? Object.freeze({ ...aliases }) : undefined,
    provenWrappers: hasProven ? Object.freeze({ ...provenWrappers }) : null,
    explicitProofs,
    auditedSpec,
    hasDeclaredList: hasModActions || baseActionsRaw.length > 0,
    isWagon,
    modDeclaredSet: hasModActions ? rawSet : null,
  };
}

function buildRuntimeWrapperProofs({
  entryId,
  handle,
  handleRawSet,
  safeCtx,
  cfg,
  mod,
  def,
  plan,
}) {
  const proofs = {};
  const ownAnimate = readOwnHandleAnimate(handle);
  const ownIdentity = readOwnHandleIdentity(handle);
  const inheritedRecord = HANDLE_PROVEN_WRAPPERS.get(handle) ?? null;
  const inheritedValid =
    inheritedRecord &&
    ownAnimate !== null &&
    inheritedRecord.animate === ownAnimate &&
    typeof entryId === 'string' &&
    entryId.length > 0 &&
    inheritedRecord.entryId === entryId &&
    ownIdentity !== null &&
    ownIdentity.key === inheritedRecord.identityKey &&
    ownIdentity.value === entryId
      ? inheritedRecord.wrappers
      : null;
  const explicit = collectExplicitWrapperProofs([
    safeCtx.legacyWrappers,
    handle.legacyWrappers,
    cfg.legacyWrappers,
    mod.legacyWrappers,
    def.legacyWrappers,
  ]);
  const hasAnimate = ownAnimate !== null;

  for (const [key, spec] of Object.entries(creatureVocabulary.legacyWrappers)) {
    if (!hasAnimate) continue;
    if (spec.kind === 'alias') {
      if (hasOwn(explicit, key)) {
        proofs[key] = explicit[key];
      } else if (inheritedValid && hasOwn(inheritedValid, key)) {
        proofs[key] = inheritedValid[key];
      } else if (
        plan.auditedSpec?.alias &&
        plan.auditedSpec.key === key &&
        entryId === (mod?.ITEM_ID ?? def?.id) &&
        animateMapsRestToSleep(handle.animate)
      ) {
        proofs[key] = { verified: true, target: plan.auditedSpec.target };
      }
      continue;
    }
    // Non-alias legacy wrappers must actually be present on the built handle.
    if (!handleRawSet.has(key)) continue;
    if (hasOwn(explicit, key)) {
      proofs[key] = explicit[key];
    } else if (inheritedValid && hasOwn(inheritedValid, key)) {
      proofs[key] = inheritedValid[key];
    } else if (
      plan.auditedSpec &&
      !plan.auditedSpec.alias &&
      plan.auditedSpec.key === key &&
      plan.modDeclaredSet?.has(key)
    ) {
      proofs[key] = { verified: true, target: plan.auditedSpec.target };
    }
  }
  return proofs;
}

function reconcileHandleActions(handle, { entry, mod, def, cfg, useMotion, safeCtx, plan }) {
  if (!handle || typeof handle !== 'object' || !Array.isArray(handle.availableActions)) return;
  const entryId = typeof entry.id === 'string' ? entry.id : typeof handle.assetId === 'string' ? handle.assetId : null;
  const rawHandleActions = handle.availableActions.filter((k) => typeof k === 'string');
  const handleRawSet = new Set(rawHandleActions);
  const rawArchetype = handle.archetype ?? useMotion?.archetype ?? entry.creatureMeta?.rigCategory ?? null;
  const isWagon = rawArchetype === 'wagon';
  const runtimeVariants = isPlainRecord(handle.variants) ? handle.variants : null;
  const runtimeMotionFit = isPlainRecord(handle.motionFit) ? handle.motionFit : null;
  const runtimeBodyBinding = isPlainRecord(handle.bodyBinding)
    ? handle.bodyBinding
    : isPlainRecord(safeCtx.bodyBinding)
      ? safeCtx.bodyBinding
      : null;

  // Base actions: runtime intersection of handle's actual actions with declared candidates
  // (plus legacy 5 slots on non-wagon rigs and heavy-preset claw clips emitted by VoxelV3RigKernel).
  let allowedBase = null;
  if (plan.hasDeclaredList) {
    allowedBase = new Set(plan.baseActions);
    if (!isWagon) {
      for (const slot of creatureVocabulary.legacySlots) allowedBase.add(slot);
    }
    if (runtimeMotionFit?.preset === 'heavy') {
      for (const claw of HEAVY_PRESET_CLAWS) allowedBase.add(claw);
    }
  }

  const playableBase = new Set();
  for (const raw of rawHandleActions) {
    const cat = creatureVocabulary.categoryOf(raw);
    if (cat === 'base') {
      if (!allowedBase || allowedBase.has(raw)) playableBase.add(raw);
    } else if (cat === 'alias') {
      const aliased = creatureVocabulary.resolveAlias(raw);
      if (aliased.ok && creatureVocabulary.isBase(aliased.key) && (!allowedBase || allowedBase.has(aliased.key))) {
        playableBase.add(aliased.key);
      }
    }
  }

  const implementations = new Set();
  if (runtimeVariants?.hearing) implementations.add('hearing');
  if (runtimeVariants?.handAction) implementations.add('hand_action');
  if (handle.fitted) {
    implementations.add('fitted_motion');
    implementations.add('posture_cycle');
  }
  if (handle.motionProfile) implementations.add('driver_idle');
  addStringItems(implementations, handle.implementations);
  addStringItems(implementations, safeCtx.implementations);
  addStringItems(implementations, cfg.implementations);
  addStringItems(implementations, runtimeBodyBinding?.implementations);

  const legacyWrappers = buildRuntimeWrapperProofs({
    entryId,
    handle,
    handleRawSet,
    safeCtx,
    cfg,
    mod,
    def,
    plan,
  });

  const runtimeSpecial =
    typeof handle.special === 'string' && handle.special.length > 0
      ? handle.special
      : Array.isArray(handle.clips) && typeof handle.clips[4] === 'string' && handle.clips[4].length > 0
        ? handle.clips[4]
        : null;
  const handleChainsDesc = readOwnDataDesc(handle, 'chains');
  const bodyChainsDesc = runtimeBodyBinding ? readOwnDataDesc(runtimeBodyBinding, 'chains') : { present: false, ok: true, value: undefined };
  const useBodyChains = !handleChainsDesc.present && bodyChainsDesc.present && bodyChainsDesc.ok && bodyChainsDesc.value != null;
  const handleAppDesc = readOwnDataDesc(handle, 'appendageChains');
  const bodyAppDesc = runtimeBodyBinding ? readOwnDataDesc(runtimeBodyBinding, 'appendageChains') : { present: false, ok: true, value: undefined };
  const appDesc = handleAppDesc.present
    ? handleAppDesc
    : !handleChainsDesc.present && bodyAppDesc.present
      ? bodyAppDesc
      : { present: false, ok: true, value: undefined };
  const runtimeSkeleton =
    useBodyChains && runtimeBodyBinding && isPlainRecord(runtimeBodyBinding.skeleton)
      ? runtimeBodyBinding.skeleton
      : undefined;

  const binding = {
    ...(entryId ? { entryId } : {}),
    ...(rawArchetype ? { archetype: rawArchetype } : {}),
    ...(runtimeSpecial ? { special: runtimeSpecial } : {}),
    availableActions: [...playableBase],
    implementations: [...implementations],
    ...(runtimeVariants ? { variants: runtimeVariants } : {}),
    ...(runtimeMotionFit ? { motionFit: runtimeMotionFit } : {}),
    ...(runtimeBodyBinding?.actions ? { actions: runtimeBodyBinding.actions } : {}),
    ...(runtimeBodyBinding?.wearable ? { wearable: runtimeBodyBinding.wearable } : {}),
    ...(normalizeJointsForVocab(handle.joints) !== undefined ? { joints: normalizeJointsForVocab(handle.joints) } : {}),
    ...(handleChainsDesc.present && handleChainsDesc.ok && handleChainsDesc.value
      ? { chains: handleChainsDesc.value }
      : useBodyChains
        ? { chains: bodyChainsDesc.value }
        : {}),
    ...(appDesc.present && appDesc.ok && appDesc.value !== undefined ? { appendageChains: appDesc.value } : {}),
    ...(runtimeSkeleton !== undefined ? { skeleton: runtimeSkeleton } : {}),
    ...(handle.anchors ? { anchors: handle.anchors } : {}),
    ...(handle.sockets ? { sockets: handle.sockets } : {}),
    ...(handle.brokenParts ? { brokenParts: handle.brokenParts } : safeCtx.brokenParts ? { brokenParts: safeCtx.brokenParts } : {}),
    ...(handle.independentEars !== undefined ? { independentEars: handle.independentEars } : {}),
    ...(handle.orientedTorso !== undefined ? { orientedTorso: handle.orientedTorso } : {}),
    ...(isPlainRecord(handle.anchorAliases) ? { anchorAliases: handle.anchorAliases } : {}),
    ...(Object.keys(legacyWrappers).length ? { legacyWrappers } : {}),
  };
  if (appDesc.present && !appDesc.ok) {
    Object.defineProperty(binding, 'appendageChains', {
      enumerable: true,
      get() {
        return undefined;
      },
    });
  }

  const vocabContext = readVocabContext(safeCtx);
  const playable = [];
  const seen = new Set();
  const runtimeAliases = Object.create(null);
  const verifiedWrappers = Object.create(null);
  let hasAliases = false;
  let hasVerified = false;

  const tryAccept = (raw, allowBase) => {
    if (typeof raw !== 'string') return;
    const cat = creatureVocabulary.categoryOf(raw);
    if (cat === 'base') {
      if (allowBase && playableBase.has(raw) && !seen.has(raw)) {
        seen.add(raw);
        playable.push(raw);
      }
      return;
    }
    if (cat === 'alias') {
      const aliased = creatureVocabulary.resolveAlias(raw);
      if (aliased.ok && playableBase.has(aliased.key)) {
        runtimeAliases[raw] = aliased.key;
        hasAliases = true;
        if (allowBase && !seen.has(aliased.key)) {
          seen.add(aliased.key);
          playable.push(aliased.key);
        }
      }
      return;
    }
    if (cat === 'legacy_wrapper') {
      const res = creatureVocabulary.resolve({ key: raw, binding, context: vocabContext });
      if (!res.ok) return;
      verifiedWrappers[raw] = Object.freeze({ verified: true, target: res.baseClip });
      hasVerified = true;
      if (res.wrapperProof?.kind === 'alias') {
        runtimeAliases[raw] = res.key;
        hasAliases = true;
      } else if (!seen.has(res.key)) {
        seen.add(res.key);
        playable.push(res.key);
      }
      return;
    }
    if (cat === 'variant' || cat === 'conditional' || cat === 'primitive') {
      const res = creatureVocabulary.resolve({ key: raw, binding, context: vocabContext });
      if (res.ok && !seen.has(res.key)) {
        seen.add(res.key);
        playable.push(res.key);
      }
      return;
    }
    // Bound custom exclusive action (never shadows standard keys inside CreatureVocabulary).
    if (runtimeBodyBinding?.actions?.mappings && hasOwn(runtimeBodyBinding.actions.mappings, raw)) {
      const res = creatureVocabulary.resolve({ key: raw, binding, context: vocabContext });
      if (res.ok && !seen.has(res.key)) {
        seen.add(res.key);
        playable.push(res.key);
      }
    }
  };

  // 1. Keep verified keys from handle.availableActions in their original order.
  for (const key of rawHandleActions) tryAccept(key, true);
  // 2. Restore executable variant clips bound directly on handle.variants (e.g. alert on wrapped deer).
  if (Array.isArray(runtimeVariants?.clips)) {
    for (const key of runtimeVariants.clips) tryAccept(key, false);
  }
  // 3. Admit declared non-base candidates only when the runtime binding proves support.
  for (const key of plan.extraActions) tryAccept(key, false);
  // 4. Preserve declared standard aliases whose canonical target is actually playable.
  if (plan.aliases) {
    for (const [alias, target] of Object.entries(plan.aliases)) {
      if (alias !== 'rest' && playableBase.has(target)) {
        runtimeAliases[alias] = target;
        hasAliases = true;
      }
    }
  }
  // 5. Verify deer rest -> sleep alias against the actual handle even if absent from availableActions.
  if (hasOwn(legacyWrappers, 'rest') && !hasOwn(runtimeAliases, 'rest')) {
    tryAccept('rest', false);
  }

  const handleAnimate = readOwnHandleAnimate(handle);
  const handleIdentity = readOwnHandleIdentity(handle);
  if (
    hasVerified &&
    typeof entryId === 'string' &&
    entryId.length > 0 &&
    handleAnimate !== null &&
    handleIdentity !== null &&
    handleIdentity.value === entryId
  ) {
    HANDLE_PROVEN_WRAPPERS.set(
      handle,
      Object.freeze({
        animate: handleAnimate,
        entryId,
        identityKey: handleIdentity.key,
        wrappers: Object.freeze({ ...verifiedWrappers }),
      })
    );
  } else {
    HANDLE_PROVEN_WRAPPERS.delete(handle);
  }

  if (isWritableProp(handle, 'availableActions')) {
    if (!sameStringArray(handle.availableActions, playable) || !Object.isFrozen(handle.availableActions)) {
      handle.availableActions = Object.freeze(playable);
    }
  }
  if (hasAliases && isWritableProp(handle, 'actionAliases')) {
    handle.actionAliases = Object.freeze({ ...runtimeAliases });
  }
}

function wireCreatureEntry(entry, cfg) {
  const { mod, vs, bounds: cfgBounds } = cfg;
  const def = mod.default && typeof mod.default === 'object' ? mod.default : {};
  const rawBuildOwner =
    typeof mod.buildVisual === 'function'
      ? mod
      : typeof def.buildVisual === 'function'
        ? def
        : typeof mod.build === 'function'
          ? mod
          : null;
  const rawBuildVisual = rawBuildOwner
    ? typeof rawBuildOwner.buildVisual === 'function'
      ? rawBuildOwner.buildVisual
      : rawBuildOwner.build
    : null;
  if (!rawBuildVisual) return entry;

  const baseEntry = entry.budgetVariant ?? entry;
  const useBounds = validBounds(def.bounds) ? def.bounds : validBounds(cfgBounds) ? cfgBounds : entry.bounds;
  const useVs = mod.VOXEL_SIZE ?? mod.VOXEL_SIZE_METERS ?? vs ?? mod.VOXEL_SIZE_M ?? def.voxelSizeMeters ?? def.budget?.voxelSizeMeters ?? entry.budget?.voxelSizeMeters;
  const useColliders = rescaleColliders(baseEntry, useBounds);
  const creatureSidecars = readModSidecars(mod, def);
  const creatureMotionFit = mod.MOTION_FIT ?? mod.motionFit ?? def.motionFit ?? null;

  const modPolymorphic = isEntityInstance(def.polymorphicInstance)
    ? def.polymorphicInstance
    : isEntityInstance(mod.polymorphicInstance)
      ? mod.polymorphicInstance
      : null;
  const entryPolymorphic = isEntityInstance(entry.polymorphicInstance) ? entry.polymorphicInstance : null;
  const createInstance =
    typeof cfg.createInstance === 'function'
      ? cfg.createInstance
      : typeof entry.createInstance === 'function'
        ? entry.createInstance
        : modPolymorphic
          ? () => modPolymorphic
          : typeof mod.createInstance === 'function'
            ? () => mod.createInstance()
            : typeof def.createInstance === 'function'
              ? () => def.createInstance()
              : entryPolymorphic
                ? () => entryPolymorphic
                : undefined;

  const modMotion = mod.MOTION_PROFILE ?? mod.motionProfile ?? def.motionProfile;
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

  const baseActionsRaw = Array.isArray(entry.availableActions) ? entry.availableActions : [];
  const modActionsRaw = mod.AVAILABLE_ACTIONS ?? mod.availableActions ?? def.availableActions;
  const hasModActions = Array.isArray(modActionsRaw);
  const plan = classifyDescriptorActions({
    entry,
    mod,
    def,
    cfg,
    useMotion,
    baseActionsRaw,
    modActionsRaw: hasModActions ? modActionsRaw : [],
    hasModActions,
  });

  const rigAllowedBase = plan.hasDeclaredList
    ? new Set([
        ...plan.baseActions,
        ...(plan.isWagon ? [] : creatureVocabulary.legacySlots),
      ])
    : null;

  const buildPrimaryVisual = (ctx = {}) => {
    const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
    if (safeCtx.contractBudget && typeof baseEntry.buildVisual === 'function') {
      return baseEntry.buildVisual(safeCtx);
    }
    let nextCtx = safeCtx;
    if (Array.isArray(safeCtx.availableActions)) {
      const sanitized = filterBaseActionsForRig(safeCtx.availableActions, rigAllowedBase);
      if (!sameStringArray(safeCtx.availableActions, sanitized)) {
        nextCtx = { ...safeCtx, availableActions: Object.freeze(sanitized) };
      }
    } else if (!hasModActions && plan.baseActions.length > 0) {
      nextCtx = { ...safeCtx, availableActions: plan.baseActions };
    }
    const handle = rawBuildVisual.call(rawBuildOwner, nextCtx);
    if (handle && typeof handle === 'object' && Object.isExtensible(handle)) {
      for (const k of ['eyeSockets', 'expressionSpec', 'bodyMask', 'speciesTaxonomy']) {
        if (creatureSidecars[k] !== undefined && handle[k] === undefined) {
          handle[k] = creatureSidecars[k];
        }
      }
      if (creatureMotionFit && handle.motionFit === undefined) {
        handle.motionFit = creatureMotionFit;
      }
    }
    reconcileHandleActions(handle, { entry, mod, def, cfg, useMotion, safeCtx, plan });
    return bindScopeDispose(handle, safeCtx);
  };

  const out = {
    ...entry,
    ...creatureSidecars,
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
    ...(creatureMotionFit ? { motionFit: creatureMotionFit } : {}),
    ...(def.rigSchema ? { rigSchema: def.rigSchema } : {}),
    ...(def.variantMatrix ?? mod.VARIANT_MATRIX ? { variantMatrix: def.variantMatrix ?? mod.VARIANT_MATRIX } : {}),
    ...(modPolymorphic ? { polymorphicInstance: modPolymorphic } : {}),
    ...(createInstance ? { createInstance } : {}),
    buildVisual: buildPrimaryVisual,
  };

  if (plan.actions !== undefined) {
    out.availableActions = plan.actions;
  } else {
    delete out.availableActions;
  }
  if (plan.aliases) {
    out.actionAliases = plan.aliases;
  } else {
    delete out.actionAliases;
  }

  // Single-Version Creature Consolidation:
  // Retire dual-variant styleVariants/variantB/hasDualVariant on all pure-v1 creature winners,
  // preserving v2 only for entries in `SINGLE_VERSION_MERGE_TRAITS_PENDING_IDS`.
  const canExposeDualCreature = Boolean(
    baseEntry &&
      typeof baseEntry.buildVisual === 'function' &&
      !plan.isWagon &&
      (useMotion || (Array.isArray(plan.actions) && plan.actions.length > 0))
  );
  const keepPendingDualCreature = Boolean(
    canExposeDualCreature && SINGLE_VERSION_MERGE_TRAITS_PENDING_IDS.has(entry.id)
  );
  if (keepPendingDualCreature) {
    const v1Base = { ...out };
    delete v1Base.styleVariants;
    delete v1Base.variantB;
    delete v1Base.defaultStyleVariant;
    delete v1Base.hasDualVariant;
    const v1Descriptor = Object.freeze({
      ...v1Base,
      styleVariant: 'v1',
      styleLabel: '版本 1 (主风格)',
      isPrimaryStyle: true,
      buildVisual: buildPrimaryVisual,
    });
    const v2Descriptor = retrofitLegacyCreatureEntry(baseEntry, v1Descriptor, {
      cfg,
      useMotion,
      creatureMotionFit,
      creatureSidecars,
      plan,
    });
    const styleVariants = Object.freeze({
      v1: v1Descriptor,
      v2: v2Descriptor,
    });
    out.defaultStyleVariant = 'v1';
    out.hasDualVariant = true;
    out.styleVariants = styleVariants;
    out.variantB = v2Descriptor;
    out.buildVisual = function buildDualCreatureVisual(ctx = {}) {
      const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
      if (safeCtx.contractBudget && typeof baseEntry.buildVisual === 'function') {
        return baseEntry.buildVisual(safeCtx);
      }
      const requested = safeCtx.styleVariant ?? safeCtx.variant;
      if (requested === 'v2' || requested === 'variantB') {
        return bindScopeDispose(v2Descriptor.buildVisual(safeCtx), safeCtx);
      }
      return buildPrimaryVisual(safeCtx);
    };
    if (plan.provenWrappers) {
      ENTRY_PROVEN_WRAPPERS.set(v1Descriptor, plan.provenWrappers);
    }
  } else if (canExposeDualCreature) {
    delete out.styleVariants;
    delete out.variantB;
    delete out.defaultStyleVariant;
    delete out.hasDualVariant;
    delete out.styleVariant;
    delete out.styleLabel;
    delete out.isPrimaryStyle;
    out.buildVisual = function buildSingleCreatureVisual(ctx = {}) {
      const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
      if (safeCtx.contractBudget && typeof baseEntry.buildVisual === 'function') {
        return baseEntry.buildVisual(safeCtx);
      }
      return buildPrimaryVisual(safeCtx);
    };
  }

  const frozen = Object.freeze(out);
  if (plan.provenWrappers) {
    ENTRY_PROVEN_WRAPPERS.set(frozen, plan.provenWrappers);
  }
  return frozen;
}

function instantiatePackEntry(entry) {
  if (typeof entry.createInstance === 'function') return entry.createInstance();
  if (entry.polymorphicInstance && typeof entry.polymorphicInstance === 'object') {
    return entry.polymorphicInstance;
  }
  return entry;
}

function isOwnedDisposable(entry, inst) {
  return Boolean(
    inst &&
      typeof inst === 'object' &&
      inst !== entry &&
      inst !== entry.polymorphicInstance &&
      typeof inst.dispose === 'function'
  );
}

function disposeOwnedList(items) {
  for (let i = items.length - 1; i >= 0; i -= 1) {
    try {
      items[i].dispose();
    } catch (_err) {
      // Continue cleaning up remaining allocated instances.
    }
  }
  items.length = 0;
}

function canReuseBaseInstance(inst, entry) {
  if (!inst || typeof inst !== 'object') return false;
  if (typeof entry.createInstance !== 'function') {
    return inst === entry || inst === entry.polymorphicInstance;
  }
  if (hasOwn(inst, 'instance')) return false;
  return entry.id === undefined || inst.id === entry.id;
}

function materializePackInstances(entries, rootEntries, baseLoaded, rootHasReplacedFactory) {
  const baseInstances =
    !rootHasReplacedFactory && Array.isArray(baseLoaded?.instances) && baseLoaded.instances.length === entries.length
      ? baseLoaded.instances
      : null;
  const instances = [];
  const ownedDisposables = [];
  try {
    for (let i = 0; i < entries.length; i += 1) {
      const entry = entries[i];
      if (baseInstances && entry === rootEntries[i] && canReuseBaseInstance(baseInstances[i], entry)) {
        instances.push(baseInstances[i]);
        continue;
      }
      const inst = instantiatePackEntry(entry);
      if (isOwnedDisposable(entry, inst)) ownedDisposables.push(inst);
      instances.push(inst);
    }
    return { instances: Object.freeze(instances), ownedDisposables };
  } catch (err) {
    disposeOwnedList(ownedDisposables);
    throw err;
  }
}

function cloneFrozenWrapperProofs(wrappers) {
  if (!wrappers || typeof wrappers !== 'object') return null;
  const out = {};
  let count = 0;
  for (const key of Object.keys(wrappers)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
    const entry = wrappers[key];
    if (!entry || entry.verified !== true || typeof entry.target !== 'string') continue;
    out[key] = Object.freeze({ verified: true, target: entry.target });
    count += 1;
  }
  return count > 0 ? Object.freeze(out) : null;
}

/**
 * Return a deeply frozen read-only copy of verified legacy wrapper proofs registered
 * by phase2Wire for a built visual handle, or null when the handle is unregistered
 * or its own animate function or registered entry identity is missing or changed.
 *
 * @param {object} handle
 * @returns {Readonly<Record<string, Readonly<{ verified: true, target: string }>>> | null}
 */
export function getProvenLegacyWrappers(handle) {
  if (!handle || typeof handle !== 'object') return null;
  const record = HANDLE_PROVEN_WRAPPERS.get(handle);
  if (!record) return null;
  const animate = readOwnHandleAnimate(handle);
  if (animate === null || record.animate !== animate) return null;
  const identity = readOwnHandleIdentity(handle);
  if (
    identity === null ||
    identity.key !== record.identityKey ||
    identity.value !== record.entryId
  ) {
    return null;
  }
  return cloneFrozenWrapperProofs(record.wrappers);
}

/**
 * Wrap a pack descriptor lazily, applying Phase 2 module overrides by entry.id.
 * @param {object} basePack
 * @param {Record<string, { mod: object, creature?: boolean, vs?: number, span?: number[], bounds?: object, createInstance?: Function, legacyWrappers?: Record<string, { verified: boolean, target: string }>, implementations?: string[] }>} overrides
 */
export function applyPhase2Pack(basePack, overrides) {
  if (!basePack || !Array.isArray(basePack.entries) || !overrides) return basePack;
  const parentInfo = WRAPPED_PACKS.get(basePack) ?? null;
  const rootBasePack = parentInfo ? parentInfo.basePack : basePack;
  const rootEntries = Array.isArray(rootBasePack.entries) ? rootBasePack.entries : basePack.entries;

  const entries = Object.freeze(
    basePack.entries.map((entry) => {
      if (!entry?.id || !Object.hasOwn(overrides, entry.id)) return entry;
      const cfg = overrides[entry.id];
      if (!cfg || typeof cfg !== 'object') return entry;
      return cfg.creature ? wireCreatureEntry(entry, cfg) : wireCraftEntry(entry, cfg, basePack.packId || '');
    })
  );

  const rootHasReplacedFactory =
    rootEntries.length !== entries.length ||
    entries.some((entry, idx) => entry?.createInstance !== rootEntries[idx]?.createInstance);
  const activeLoads = new Set();

  const wrapped = {
    ...basePack,
    entries,
    async load(scope = null) {
      const scopeWasDisposed = Boolean(scope?.disposed);
      const shouldDelegateBaseLoad = typeof rootBasePack.load === 'function' && !rootHasReplacedFactory;
      const baseLoaded = shouldDelegateBaseLoad ? await rootBasePack.load(scope) : null;
      let built;
      try {
        if (!scopeWasDisposed && scope?.disposed) {
          throw new Error(`ResourceScope disposed while loading pack "${basePack.packId}"`);
        }
        built = materializePackInstances(entries, rootEntries, baseLoaded, rootHasReplacedFactory);
      } catch (err) {
        if (baseLoaded && typeof baseLoaded.dispose === 'function') {
          try {
            baseLoaded.dispose();
          } catch (_disposeErr) {
            // Preserve the original load failure.
          }
        }
        throw err;
      }

      const { instances, ownedDisposables } = built;
      let disposed = false;
      let cancelScope = null;
      const dispose = () => {
        if (disposed) return;
        disposed = true;
        activeLoads.delete(dispose);
        const cancel = cancelScope;
        cancelScope = null;
        cancel?.();
        disposeOwnedList(ownedDisposables);
        if (baseLoaded && typeof baseLoaded.dispose === 'function') {
          baseLoaded.dispose();
        }
      };

      activeLoads.add(dispose);
      if (scope && !scope.disposed && typeof scope.onDispose === 'function') {
        cancelScope = scope.onDispose(() => {
          cancelScope = null;
          dispose();
        });
      }

      const record = {};
      if (baseLoaded && typeof baseLoaded === 'object') {
        const descs = Object.getOwnPropertyDescriptors(baseLoaded);
        for (const key of Object.keys(descs)) {
          if (key === 'entries' || key === 'instances' || key === 'dispose' || key === 'disposed') continue;
          Object.defineProperty(record, key, descs[key]);
        }
      }
      if (!hasOwn(record, 'packId')) record.packId = basePack.packId;
      record.entries = entries;
      record.instances = instances;
      Object.defineProperty(record, 'disposed', {
        enumerable: true,
        get() {
          return disposed || Boolean(baseLoaded?.disposed);
        },
      });
      record.dispose = dispose;
      return Object.freeze(record);
    },
    dispose() {
      for (const stop of Array.from(activeLoads)) {
        try {
          stop();
        } catch (_err) {
          // Continue releasing remaining load records.
        }
      }
      if (typeof basePack.dispose === 'function') {
        basePack.dispose();
      }
    },
  };

  if (typeof basePack.registerInto === 'function') {
    const canUseMap = entries.every((e) => e?.baseClass && Object.hasOwn(BASE_CLASS_REGISTRY_METHODS, e.baseClass));
    if (canUseMap) {
      wrapped.registerInto = (registry) => {
        if (!registry || typeof registry !== 'object') {
          throw new TypeError('Target WorldContentRegistry instance is required');
        }
        const planRows = entries.map((entry) => {
          const method = BASE_CLASS_REGISTRY_METHODS[entry.baseClass];
          if (typeof registry[method] !== 'function') {
            throw new TypeError(`Target WorldContentRegistry must expose ${method}()`);
          }
          return { entry, method };
        });
        const pending = [];
        const ownedDisposables = [];
        try {
          for (const row of planRows) {
            const inst = instantiatePackEntry(row.entry);
            if (isOwnedDisposable(row.entry, inst)) ownedDisposables.push(inst);
            pending.push({ method: row.method, inst });
          }
          for (const item of pending) {
            registry[item.method](item.inst);
          }
          return pending.length;
        } catch (err) {
          disposeOwnedList(ownedDisposables);
          throw err;
        }
      };
    } else {
      wrapped.registerInto = (registry) => {
        const proxy = Object.create(basePack, {
          entries: { value: entries, enumerable: true },
        });
        return basePack.registerInto.call(proxy, registry);
      };
    }
  }

  const frozenWrapped = Object.freeze(wrapped);
  WRAPPED_PACKS.set(frozenWrapped, { basePack: rootBasePack });
  return frozenWrapped;
}
