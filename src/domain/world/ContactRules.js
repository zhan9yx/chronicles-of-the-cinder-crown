/**
 * @file src/domain/world/ContactRules.js
 * Pure, deterministic directed-contact rules, status effect definitions, and
 * wind-drive projection helper (docs/UNIVERSAL_WORLD_FRAMEWORK_PLAN.md 4.2, 4.3).
 *
 * Guarantees:
 * - Zero mutable module state, zero clocks, zero DOM/Three.js/heavy catalog imports.
 * - Pure-data validation using own enumerable data descriptors only (never invokes getters).
 * - Runtime rejections return frozen `{ ok: false, reason }` without throwing.
 * - `resolveContacts` runs deterministic breadth-first propagation sorted by
 *   Unicode code point, deduplicates by `(rootEventId, ruleId, targetKey)`,
 *   enforces extinguish-over-ignite priority, blocks same-step self-excitation,
 *   skips unloaded/invisible targets, and reports observable truncation.
 * - Hearth/light ports require explicit fuel (and verified flue for hearths) and
 *   emit `intents` rather than bypassing `FacilityActions` / `HearthCycle`.
 * - Windmill speed is emitted strictly as a read-only projection cue.
 */

import { subjectKey, worldFact } from './WorldContext.js';
import { lookupSurface } from '../../rules/expansions/SurfaceRules.js';

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export const CONTACT_TYPES = Object.freeze([
  'contact.heat',
  'contact.water',
  'contact.cold',
  'contact.wind',
]);
const VALID_CONTACT_TYPE_SET = new Set(CONTACT_TYPES);

export const CONTACT_PRIORITY = Object.freeze({
  'contact.water': 100,
  'contact.cold': 60,
  'contact.heat': 50,
  'contact.wind': 20,
});

const WET_TARGET_KINDS = Object.freeze(['actor', 'cell', 'item', 'port', 'site']);
const BURNING_TARGET_KINDS = Object.freeze(['cell', 'item', 'port', 'site']);
const WET_TARGET_SET = new Set(WET_TARGET_KINDS);
const BURNING_TARGET_SET = new Set(BURNING_TARGET_KINDS);

/**
 * Trusted status effect definitions for `compileStatuses` (Plan section 4.2).
 * Uses the fixed cross-seat IDs `surface.wet` and `surface.burning`.
 */
export const contactEffects = Object.freeze([
  Object.freeze({
    id: 'surface.wet',
    targets: WET_TARGET_KINDS,
    unit: 'gameSec',
    policy: 'refresh',
    maxStacks: 1,
    modifiers: Object.freeze([
      Object.freeze({ field: 'moisture01', op: 'add', value: 1 }),
      Object.freeze({ field: 'flammability', op: 'mul', value: 0 }),
    ]),
    tags: Object.freeze(['wet']),
  }),
  Object.freeze({
    id: 'surface.burning',
    targets: BURNING_TARGET_KINDS,
    unit: 'gameSec',
    policy: 'refresh',
    maxStacks: 1,
    modifiers: Object.freeze([
      Object.freeze({ field: 'heatC', op: 'add', value: 45 }),
      Object.freeze({ field: 'burning01', op: 'add', value: 1 }),
    ]),
    tags: Object.freeze(['burning']),
  }),
]);

// Saturating wind-rotor projection constants (aligned with EnvironmentSample wind chill scale).
const MAX_DRIVE_RAD_PER_SEC = 6.0;
const DRIVE_HALF_WIND_MPS = 8.0;

// Default contact thresholds and durations (seconds of absolute world clock).
const RAIN_WET_THRESHOLD = 0.05;
const DEFAULT_IGNITION_TEMP_C = 150;
const DEFAULT_BURN_DURATION_SEC = 60;
const DEFAULT_WET_DURATION_SEC = 120;

const RESOLVE_REQUIRED_KEYS = ['fact', 'frame', 'subjects', 'neighbors', 'environment', 'limits'];
const RESOLVE_ALLOWED_KEYS = new Set([...RESOLVE_REQUIRED_KEYS, 'rows']);
const DRIVE_ALLOWED_KEYS = new Set(['wind', 'axis']);
const VEC2_KEYS = new Set(['x', 'z']);
const VEC3_KEYS = new Set(['x', 'y', 'z']);
const LIMITS_KEYS = new Set(['maxDepth', 'maxVisits']);
const SUBJECT_ALLOWED_KEYS = new Set(['key', 'kind', 'tags', 'values', 'active']);
const ROW_KEYS = ['targetKey', 'effectId', 'sourceKey', 'stacks', 'expiresAt'];
const ACTIVE_ALLOWED_KEYS = new Set([...ROW_KEYS, 'unit', 'remainingSec']);
const ENV_KEYS = new Set(['ambientC', 'rain01', 'shelter01', 'wind', 'heatC']);
const VALID_AUTHORITIES = new Set(['solo', 'host', 'guest']);
const MAX_JSON_DEPTH = 32;

const FLAMMABLE_TAGS = new Set([
  'flammable',
  'wood',
  'dry_wood',
  'tinder',
  'oil',
  'grease',
  'web',
  'pine_resin',
  'entangling_vines',
  'cloth',
]);
const FIREPROOF_TAGS = new Set(['fireproof', 'nonflammable']);
const SURFACE_TAG_CANDIDATES = Object.freeze([
  'fire',
  'raging_fire',
  'oil_inferno',
  'oil',
  'grease',
  'pine_resin',
  'web',
  'entangling_vines',
  'water',
  'rain',
  'ice',
  'slippery_ice',
  'blood',
  'frozen_blood',
  'steam_cloud',
  'electrified_water',
  'shattered_ice',
  'necrotic_miasma',
  'poison_cloud',
  'deathfog',
  'consecrated_ground',
]);
const SURFACE_TAG_SET = new Set(SURFACE_TAG_CANDIDATES);
const BURNING_SURFACE_SET = new Set(['fire', 'raging_fire', 'oil_inferno']);
const INVISIBLE_OR_UNLOADED_TAGS = new Set(['invisible', 'hidden', 'occluded', 'unseen', 'unloaded']);
const HEARTH_OR_LIGHT_TAGS = new Set(['hearth', 'fireplace', 'light', 'brazier']);
const FLUE_REQUIRED_TAGS = new Set(['hearth', 'fireplace', 'requires_flue']);
const WIND_DRIVEN_TAGS = new Set(['windmill', 'wind_driven', 'rotor']);

const CUE_ORDER = Object.freeze({
  'contact.extinguished': 0,
  'contact.blocked': 1,
  'drive.sample': 2,
  'contact.ignited': 3,
  'surface.proposal': 4,
  'contact.chilled': 5,
});

function hasOwn(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

function fail(reason) {
  return Object.freeze({ ok: false, reason });
}

function cleanZero(value) {
  return value === 0 ? 0 : value;
}

function isNonEmptyTrimmed(value) {
  return typeof value === 'string' && value.length > 0 && value.trim() === value;
}

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function isNonNegativeSafeInt(value) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function compareCodePoint(a, b) {
  if (a === b) return 0;
  let i = 0;
  while (i < a.length && i < b.length) {
    const ca = a.codePointAt(i);
    const cb = b.codePointAt(i);
    if (ca !== cb) return ca < cb ? -1 : 1;
    i += ca > 0xffff ? 2 : 1;
  }
  return a.length < b.length ? -1 : 1;
}

function isPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isDensePlainArray(value) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return false;
  if (Reflect.ownKeys(value).length !== value.length + 1) return false;
  for (let i = 0; i < value.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(value, i);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return false;
  }
  return true;
}

function readAllowedFields(input, allowedKeys, invalidReason) {
  if (!isPlainRecord(input)) return fail(invalidReason);
  const out = {};
  const keys = Reflect.ownKeys(input);
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string') return fail('invalid_field_key');
    if (DANGEROUS_KEYS.has(k)) return fail('dangerous_property');
    if (!allowedKeys.has(k)) return fail('unknown_field');
    const desc = Object.getOwnPropertyDescriptor(input, k);
    if (!desc) return fail(invalidReason);
    if (!hasOwn(desc, 'value')) return fail('accessor_property');
    if (!desc.enumerable) return fail('non_enumerable_property');
    out[k] = desc.value;
  }
  return out;
}

function isPureJsonValue(value, depth, seen) {
  if (value === null || typeof value === 'boolean' || typeof value === 'string') return true;
  if (typeof value === 'number') return Number.isFinite(value);
  if (typeof value !== 'object' || depth > MAX_JSON_DEPTH || seen.has(value)) return false;
  seen.add(value);
  try {
    if (Array.isArray(value)) {
      if (!isDensePlainArray(value)) return false;
      for (let i = 0; i < value.length; i += 1) {
        if (!isPureJsonValue(value[i], depth + 1, seen)) return false;
      }
      return true;
    }
    if (!isPlainRecord(value)) return false;
    const keys = Reflect.ownKeys(value);
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i];
      if (typeof k !== 'string' || DANGEROUS_KEYS.has(k)) return false;
      const desc = Object.getOwnPropertyDescriptor(value, k);
      if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return false;
      if (!isPureJsonValue(desc.value, depth + 1, seen)) return false;
    }
    return true;
  } finally {
    seen.delete(value);
  }
}

function parseCanonicalSubjectKey(raw) {
  if (typeof raw !== 'string' || raw.length < 7 || raw[0] !== '[' || raw[raw.length - 1] !== ']') {
    return null;
  }
  let parts;
  try {
    parts = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!Array.isArray(parts) || parts.length !== 3) return null;
  const [worldId, kind, id] = parts;
  if (!isNonEmptyTrimmed(worldId) || !isNonEmptyTrimmed(kind) || !isNonEmptyTrimmed(id)) {
    return null;
  }
  if (JSON.stringify(parts) !== raw) return null;
  const canonical = subjectKey({ worldId, kind, id });
  if (typeof canonical !== 'string' || canonical !== raw) return null;
  return { worldId, kind, id };
}

function parsePortAddress(id) {
  if (typeof id !== 'string' || id.length < 5 || id[0] !== '[' || id[id.length - 1] !== ']') {
    return null;
  }
  let parts;
  try {
    parts = JSON.parse(id);
  } catch {
    return null;
  }
  if (!Array.isArray(parts) || parts.length !== 2) return null;
  const [hostId, portId] = parts;
  if (!isNonEmptyTrimmed(hostId) || !isNonEmptyTrimmed(portId)) return null;
  if (JSON.stringify(parts) !== id) return null;
  return { hostId, portId };
}

function readVec(raw, invalidReason) {
  if (Array.isArray(raw)) {
    if (!isDensePlainArray(raw) || raw.length !== 3) return fail(invalidReason);
    const [x, y, z] = raw;
    if (!isFiniteNumber(x) || !isFiniteNumber(y) || !isFiniteNumber(z)) return fail(invalidReason);
    return { x: cleanZero(x), y: cleanZero(y), z: cleanZero(z) };
  }
  if (!isPlainRecord(raw)) return fail(invalidReason);
  const fields = readAllowedFields(raw, VEC3_KEYS, invalidReason);
  if (fields.ok === false) return fields;
  const hasY = hasOwn(raw, 'y');
  if (!hasOwn(raw, 'x') || !hasOwn(raw, 'z')) return fail(invalidReason);
  const x = fields.x;
  const y = hasY ? fields.y : 0;
  const z = fields.z;
  if (!isFiniteNumber(x) || !isFiniteNumber(y) || !isFiniteNumber(z)) return fail(invalidReason);
  return { x: cleanZero(x), y: cleanZero(y), z: cleanZero(z) };
}

function unitVec3(x, y, z) {
  const peak = Math.max(Math.abs(x), Math.abs(y), Math.abs(z));
  if (peak === 0 || !Number.isFinite(peak)) return null;
  let sx = x;
  let sy = y;
  let sz = z;
  if (peak > 1e150) {
    sx *= 1e-300;
    sy *= 1e-300;
    sz *= 1e-300;
  } else if (peak < 1e-150) {
    sx *= 1e300;
    sy *= 1e300;
    sz *= 1e300;
  }
  const len = Math.hypot(sx, sy, sz);
  if (!(len > 0) || !Number.isFinite(len)) return null;
  return { ux: sx / len, uy: sy / len, uz: sz / len };
}

/**
 * Projects a local wind velocity (m/s) onto a rotor shaft axis to yield a
 * bounded, finite, signed angular velocity in rad/s (odd in both `wind` and `axis`).
 *
 * Accepts `wind` and `axis` as `{ x, z }`, `{ x, y, z }`, or `[x, y, z]` plain data.
 * Pure projection only; never mutates inputs or authoritative inventory.
 * Returns frozen `{ ok: false, reason }` on invalid or zero-length axis inputs.
 *
 * @param {object} input
 * @param {object | ReadonlyArray<number>} input.wind Wind velocity in m/s.
 * @param {object | ReadonlyArray<number>} input.axis Rotor shaft axis vector (non-zero).
 * @returns {number | Readonly<{ ok: false, reason: string }>}
 */
export function sampleDrive(input) {
  const fields = readAllowedFields(input, DRIVE_ALLOWED_KEYS, 'invalid_input');
  if (fields.ok === false) return fields;
  if (!hasOwn(input, 'wind')) return fail('invalid_wind');
  if (!hasOwn(input, 'axis')) return fail('invalid_axis');

  const wind = readVec(fields.wind, 'invalid_wind');
  if (wind.ok === false) return wind;
  const axis = readVec(fields.axis, 'invalid_axis');
  if (axis.ok === false) return axis;

  const u = unitVec3(axis.x, axis.y, axis.z);
  if (!u) return fail('zero_axis');

  if (wind.x === 0 && wind.y === 0 && wind.z === 0) return 0;

  const axialMps = wind.x * u.ux + wind.y * u.uy + wind.z * u.uz;
  if (!Number.isFinite(axialMps)) {
    const wUnit = unitVec3(wind.x, wind.y, wind.z);
    if (!wUnit) return 0;
    const cos = wUnit.ux * u.ux + wUnit.uy * u.uy + wUnit.uz * u.uz;
    if (cos === 0) return 0;
    return cleanZero(Math.sign(cos) * MAX_DRIVE_RAD_PER_SEC);
  }
  if (axialMps === 0) return 0;

  const mag = Math.abs(axialMps);
  const ratio = Number.isFinite(mag + DRIVE_HALF_WIND_MPS) ? mag / (mag + DRIVE_HALF_WIND_MPS) : 1;
  const omega = Math.sign(axialMps) * MAX_DRIVE_RAD_PER_SEC * ratio;
  return Number.isFinite(omega) ? cleanZero(omega) : cleanZero(Math.sign(axialMps) * MAX_DRIVE_RAD_PER_SEC);
}

function parseFrame(frame) {
  if (!isPlainRecord(frame) || !isPureJsonValue(frame, 0, new Set())) {
    return fail('invalid_frame');
  }
  if (!hasOwn(frame, 'worldId') || !isNonEmptyTrimmed(frame.worldId)) {
    return fail('invalid_frame');
  }
  const worldCheck = subjectKey({ worldId: frame.worldId, kind: 'world_probe', id: 'probe' });
  if (typeof worldCheck !== 'string') return fail('invalid_frame');
  if (!hasOwn(frame, 'gameSec') || !isFiniteNumber(frame.gameSec) || frame.gameSec < 0) {
    return fail('invalid_frame');
  }
  if (hasOwn(frame, 'authority') && (typeof frame.authority !== 'string' || !VALID_AUTHORITIES.has(frame.authority))) {
    return fail('invalid_frame');
  }
  if (hasOwn(frame, 'paused') && typeof frame.paused !== 'boolean') {
    return fail('invalid_frame');
  }
  return {
    worldId: frame.worldId,
    gameSec: cleanZero(frame.gameSec),
  };
}

function parseLimits(limits) {
  const fields = readAllowedFields(limits, LIMITS_KEYS, 'invalid_limits');
  if (fields.ok === false) return fail('invalid_limits');
  if (!hasOwn(limits, 'maxDepth') || !hasOwn(limits, 'maxVisits')) {
    return fail('invalid_limits');
  }
  if (!isNonNegativeSafeInt(fields.maxDepth) || !isNonNegativeSafeInt(fields.maxVisits)) {
    return fail('invalid_limits');
  }
  return { maxDepth: fields.maxDepth, maxVisits: fields.maxVisits };
}

function parseStatusEntry(raw, allowedKeys, invalidReason) {
  const fields = readAllowedFields(raw, allowedKeys, invalidReason);
  if (fields.ok === false) return fail(invalidReason);
  for (let i = 0; i < ROW_KEYS.length; i += 1) {
    if (!hasOwn(raw, ROW_KEYS[i])) return fail(invalidReason);
  }
  const { targetKey, effectId, sourceKey, stacks, expiresAt } = fields;
  if (!isNonEmptyTrimmed(targetKey) || !isNonEmptyTrimmed(effectId) || !isNonEmptyTrimmed(sourceKey)) {
    return fail(invalidReason);
  }
  if (!Number.isSafeInteger(stacks) || stacks < 1) return fail(invalidReason);
  if (expiresAt !== null && (!isFiniteNumber(expiresAt) || expiresAt < 0)) {
    return fail(invalidReason);
  }
  return { targetKey, effectId, sourceKey, expiresAt: expiresAt === null ? null : cleanZero(expiresAt) };
}

function parseSubjects(rawSubjects) {
  if (!isDensePlainArray(rawSubjects)) return fail('invalid_subjects');
  const subjectMap = new Map();
  const activeEntries = [];
  for (let i = 0; i < rawSubjects.length; i += 1) {
    const raw = rawSubjects[i];
    const fields = readAllowedFields(raw, SUBJECT_ALLOWED_KEYS, 'invalid_subject');
    if (fields.ok === false) return fail('invalid_subject');
    if (!hasOwn(raw, 'key') || !hasOwn(raw, 'kind') || !hasOwn(raw, 'tags') || !hasOwn(raw, 'values')) {
      return fail('invalid_subject');
    }
    const parsedKey = parseCanonicalSubjectKey(fields.key);
    if (!parsedKey || fields.kind !== parsedKey.kind) return fail('invalid_subject');
    if (subjectMap.has(fields.key)) return fail('duplicate_subject');

    if (!isDensePlainArray(fields.tags)) return fail('invalid_subject');
    const tagSet = new Set();
    for (let t = 0; t < fields.tags.length; t += 1) {
      if (!isNonEmptyTrimmed(fields.tags[t])) return fail('invalid_subject');
      tagSet.add(fields.tags[t]);
    }

    if (!isPlainRecord(fields.values)) return fail('invalid_subject');
    const valKeys = Reflect.ownKeys(fields.values);
    const values = Object.create(null);
    for (let v = 0; v < valKeys.length; v += 1) {
      const vk = valKeys[v];
      if (typeof vk !== 'string' || DANGEROUS_KEYS.has(vk) || !isNonEmptyTrimmed(vk)) {
        return fail('invalid_subject');
      }
      const desc = Object.getOwnPropertyDescriptor(fields.values, vk);
      if (!desc || !desc.enumerable || !hasOwn(desc, 'value') || !isFiniteNumber(desc.value)) {
        return fail('invalid_subject');
      }
      values[vk] = cleanZero(desc.value);
    }

    if (hasOwn(raw, 'active')) {
      if (!isDensePlainArray(fields.active)) return fail('invalid_subject');
      for (let a = 0; a < fields.active.length; a += 1) {
        const entry = parseStatusEntry(fields.active[a], ACTIVE_ALLOWED_KEYS, 'invalid_subject');
        if (entry.ok === false) return entry;
        if (entry.targetKey !== fields.key) return fail('invalid_subject');
        activeEntries.push(entry);
      }
    }

    subjectMap.set(fields.key, {
      key: fields.key,
      worldId: parsedKey.worldId,
      kind: parsedKey.kind,
      id: parsedKey.id,
      tags: tagSet,
      values,
    });
  }
  return { subjectMap, activeEntries };
}

function parseRowsIndex(rawRows, activeEntries, gameSec) {
  const burningByTarget = new Map();
  const wetByTarget = new Map();
  const rowAllowed = new Set(ROW_KEYS);

  const recordActive = (entry) => {
    if (entry.expiresAt !== null && gameSec >= entry.expiresAt) return;
    if (entry.effectId === 'surface.burning') {
      let set = burningByTarget.get(entry.targetKey);
      if (!set) {
        set = new Set();
        burningByTarget.set(entry.targetKey, set);
      }
      set.add(entry.sourceKey);
    } else if (entry.effectId === 'surface.wet') {
      let set = wetByTarget.get(entry.targetKey);
      if (!set) {
        set = new Set();
        wetByTarget.set(entry.targetKey, set);
      }
      set.add(entry.sourceKey);
    }
  };

  if (rawRows !== undefined) {
    if (!isDensePlainArray(rawRows)) return fail('invalid_rows');
    const seen = new Set();
    for (let i = 0; i < rawRows.length; i += 1) {
      const entry = parseStatusEntry(rawRows[i], rowAllowed, 'invalid_row');
      if (entry.ok === false) return entry;
      const tuple = JSON.stringify([entry.targetKey, entry.effectId, entry.sourceKey]);
      if (seen.has(tuple)) return fail('duplicate_row');
      seen.add(tuple);
      recordActive(entry);
    }
  }

  for (let i = 0; i < activeEntries.length; i += 1) {
    recordActive(activeEntries[i]);
  }

  return { burningByTarget, wetByTarget };
}

function parseEnvironmentSample(raw) {
  const fields = readAllowedFields(raw, ENV_KEYS, 'invalid_environment');
  if (fields.ok === false) return fail('invalid_environment');
  if (
    !hasOwn(raw, 'ambientC') ||
    !hasOwn(raw, 'rain01') ||
    !hasOwn(raw, 'shelter01') ||
    !hasOwn(raw, 'wind') ||
    !hasOwn(raw, 'heatC')
  ) {
    return fail('invalid_environment');
  }
  const { ambientC, rain01, shelter01, wind, heatC } = fields;
  if (
    !isFiniteNumber(ambientC) ||
    !isFiniteNumber(rain01) ||
    rain01 < 0 ||
    rain01 > 1 ||
    !isFiniteNumber(shelter01) ||
    shelter01 < 0 ||
    shelter01 > 1 ||
    !isFiniteNumber(heatC)
  ) {
    return fail('invalid_environment');
  }
  const windFields = readAllowedFields(wind, VEC2_KEYS, 'invalid_environment');
  if (
    windFields.ok === false ||
    !hasOwn(wind, 'x') ||
    !hasOwn(wind, 'z') ||
    !isFiniteNumber(windFields.x) ||
    !isFiniteNumber(windFields.z)
  ) {
    return fail('invalid_environment');
  }
  return {
    ambientC: cleanZero(ambientC),
    rain01: cleanZero(rain01),
    shelter01: cleanZero(shelter01),
    heatC: cleanZero(heatC),
    wind: { x: cleanZero(windFields.x), z: cleanZero(windFields.z) },
  };
}

function validateContactPayload(payload) {
  if (hasOwn(payload, 'durationSec')) {
    if (!isFiniteNumber(payload.durationSec) || payload.durationSec <= 0) {
      return fail('invalid_duration');
    }
  }
  for (const field of ['intensity', 'deltaC', 'tempC']) {
    if (hasOwn(payload, field) && !isFiniteNumber(payload[field])) {
      return fail('invalid_payload');
    }
  }
  for (const field of ['rain', 'spread']) {
    if (hasOwn(payload, field) && typeof payload[field] !== 'boolean') {
      return fail('invalid_payload');
    }
  }
  if (hasOwn(payload, 'source') && !isNonEmptyTrimmed(payload.source)) {
    return fail('invalid_payload');
  }
  if (hasOwn(payload, 'wind')) {
    const w = readVec(payload.wind, 'invalid_wind');
    if (w.ok === false) return fail('invalid_payload');
  }
  if (hasOwn(payload, 'axis')) {
    const a = readVec(payload.axis, 'invalid_axis');
    if (a.ok === false || !unitVec3(a.x, a.y, a.z)) return fail('invalid_payload');
  }
  return { ok: true };
}

function hasAnyTag(tagSet, candidates) {
  for (const tag of candidates) {
    if (tagSet.has(tag)) return true;
  }
  return false;
}

function isUnloadedOrInvisible(subj) {
  if (hasAnyTag(subj.tags, INVISIBLE_OR_UNLOADED_TAGS)) return true;
  if (hasOwn(subj.values, 'visible') && subj.values.visible <= 0) return true;
  if (hasOwn(subj.values, 'loaded') && subj.values.loaded <= 0) return true;
  if (hasOwn(subj.values, 'occluded') && subj.values.occluded > 0) return true;
  return false;
}

function isFlammable(subj) {
  if (hasAnyTag(subj.tags, FIREPROOF_TAGS)) return false;
  if (hasOwn(subj.values, 'flammability')) {
    if (subj.values.flammability <= 0) return false;
    return true;
  }
  return hasAnyTag(subj.tags, FLAMMABLE_TAGS);
}

function hasExplicitNoFuel(subj) {
  if (subj.tags.has('no_fuel')) return true;
  return hasOwn(subj.values, 'fuel') && subj.values.fuel <= 0;
}

function isHearthOrLightPort(subj) {
  return subj.kind === 'port' && hasAnyTag(subj.tags, HEARTH_OR_LIGHT_TAGS);
}

function requiresFlue(subj) {
  return hasAnyTag(subj.tags, FLUE_REQUIRED_TAGS);
}

function isVented(subj) {
  if (subj.tags.has('flue_blocked') || subj.tags.has('unverified_flue')) return false;
  return (
    subj.tags.has('flue_passed') ||
    subj.tags.has('vented') ||
    (hasOwn(subj.values, 'fluePassed') && subj.values.fluePassed > 0)
  );
}

function hasHeatImpulse(subj, payload) {
  if (hasOwn(payload, 'intensity') && payload.intensity <= 0) return false;
  if (hasOwn(payload, 'deltaC') && payload.deltaC <= 0) return false;
  if (hasOwn(payload, 'tempC')) {
    const threshold = hasOwn(subj.values, 'ignitionTempC')
      ? subj.values.ignitionTempC
      : DEFAULT_IGNITION_TEMP_C;
    if (payload.tempC < threshold) return false;
  }
  return true;
}

function resolveDuration(payload, subjValue, fallback, gameSec) {
  let durationSec = fallback;
  if (hasOwn(payload, 'durationSec')) {
    durationSec = payload.durationSec;
  } else if (isFiniteNumber(subjValue) && subjValue > 0) {
    durationSec = subjValue;
  }
  const expiry = gameSec + durationSec;
  if (!Number.isFinite(expiry) || expiry <= gameSec) return null;
  return cleanZero(durationSec);
}

function collectSubjectSurfaces(subj) {
  const out = new Set();
  for (const tag of subj.tags) {
    if (tag.startsWith('surface:') && tag.length > 8) {
      out.add(tag.slice(8).toLowerCase());
    } else if (SURFACE_TAG_SET.has(tag)) {
      out.add(tag);
    }
  }
  return Array.from(out).sort(compareCodePoint);
}

function pickSurfaceReaction(subj, trigger) {
  const surfaces = collectSubjectSurfaces(subj);
  let best = null;
  for (let i = 0; i < surfaces.length; i += 1) {
    const fromSurface = surfaces[i];
    const reaction = lookupSurface({ surface: fromSurface, trigger, context: 'world' });
    if (!reaction) continue;
    const rank = reaction.remove ? 2 : reaction.next && BURNING_SURFACE_SET.has(reaction.next) ? 1 : 0;
    if (!best || rank > best.rank || (rank === best.rank && compareCodePoint(fromSurface, best.fromSurface) < 0)) {
      best = { fromSurface, reaction, rank };
    }
  }
  return best;
}

function isWindDriven(subj) {
  if (hasAnyTag(subj.tags, WIND_DRIVEN_TAGS)) return true;
  return (
    hasOwn(subj.values, 'axisX') ||
    hasOwn(subj.values, 'axisY') ||
    hasOwn(subj.values, 'axisZ')
  );
}

function resolveSubjectAxis(subj, payload) {
  if (hasOwn(payload, 'axis')) return payload.axis;
  const hasAny =
    hasOwn(subj.values, 'axisX') ||
    hasOwn(subj.values, 'axisY') ||
    hasOwn(subj.values, 'axisZ');
  if (hasAny) {
    return [subj.values.axisX ?? 0, subj.values.axisY ?? 0, subj.values.axisZ ?? 0];
  }
  return [0, 0, 1];
}

function makeFacilityIntent(fact, ruleId, verb, subj, sourceKey, reason) {
  const portAddr = parsePortAddress(subj.id);
  const intent = {
    id: `intent:${JSON.stringify([fact.eventId, ruleId, subj.key])}`,
    verb,
    portKind: 'light',
    targetKey: subj.key,
    sourceKey,
    actorId: fact.actorId,
    rootEventId: fact.eventId,
    ruleId,
    reason,
  };
  if (portAddr) {
    intent.hostId = portAddr.hostId;
    intent.portId = portAddr.portId;
  }
  return Object.freeze(intent);
}

/**
 * Resolves a single directed elemental contact fact across a bounded,
 * deterministic breadth-first neighborhood (Plan section 4.3).
 *
 * Pass optional `rows` (or `active` entries from `StatusEffects.query` on each
 * subject) so extinguishing removes `surface.burning` rows under their exact
 * prior `sourceKey`s when fed into `compileStatuses(contactEffects).reduce`.
 * Without `rows`/`active`, extinguishing emits a `remove` edit under the contact's
 * effective source key plus a `contact.extinguished` cue with `removedSources: []`.
 *
 * @param {object} input
 * @param {object} input.fact Canonical world fact of type `contact.heat|water|cold|wind`.
 * @param {object} input.frame Canonical world frame snapshot containing `worldId` and `gameSec`.
 * @param {ReadonlyArray<object>} input.subjects Loaded subject snapshots (`{ key, kind, tags, values, active? }`).
 * @param {(key: string) => ReadonlyArray<string> | null | undefined} input.neighbors Same-domain reachable neighbor keys.
 * @param {(key: string) => object | null | undefined} input.environment Result of `sampleEnvironment` at `key`.
 * @param {{ maxDepth: number, maxVisits: number }} input.limits BFS depth and visit caps (non-negative safe ints).
 * @param {ReadonlyArray<object>} [input.rows] Optional active status rows for exact-source removal.
 * @returns {Readonly<{
 *   edits: ReadonlyArray<object>,
 *   intents: ReadonlyArray<object>,
 *   cues: ReadonlyArray<object>,
 *   truncated: boolean
 * }> | Readonly<{ ok: false, reason: string }>}
 */
export function resolveContacts(input) {
  const fields = readAllowedFields(input, RESOLVE_ALLOWED_KEYS, 'invalid_input');
  if (fields.ok === false) return fields;
  for (let i = 0; i < RESOLVE_REQUIRED_KEYS.length; i += 1) {
    if (!hasOwn(input, RESOLVE_REQUIRED_KEYS[i])) return fail('missing_field');
  }

  const fact = worldFact(fields.fact);
  if (fact.ok === false) return fact;
  if (!VALID_CONTACT_TYPE_SET.has(fact.type)) return fail('unknown_contact_type');
  if (fact.targetKey === null) return fail('missing_target_key');

  const payloadCheck = validateContactPayload(fact.payload);
  if (payloadCheck.ok === false) return payloadCheck;

  const frame = parseFrame(fields.frame);
  if (frame.ok === false) return frame;

  const parsedTarget = parseCanonicalSubjectKey(fact.targetKey);
  if (!parsedTarget) return fail('invalid_target_key');
  if (parsedTarget.worldId !== frame.worldId) return fail('cross_world_identity');

  const parsedSubjects = parseSubjects(fields.subjects);
  if (parsedSubjects.ok === false) return parsedSubjects;
  const { subjectMap, activeEntries } = parsedSubjects;

  if (typeof fields.neighbors !== 'function') return fail('invalid_neighbors');
  if (typeof fields.environment !== 'function') return fail('invalid_environment');

  const limits = parseLimits(fields.limits);
  if (limits.ok === false) return limits;

  const rowsIndex = parseRowsIndex(hasOwn(input, 'rows') ? fields.rows : undefined, activeEntries, frame.gameSec);
  if (rowsIndex.ok === false) return rowsIndex;
  const { burningByTarget, wetByTarget } = rowsIndex;

  const defaultSourceKey = subjectKey({
    worldId: frame.worldId,
    kind: 'environment',
    id: fact.type,
  });
  if (typeof defaultSourceKey !== 'string') return defaultSourceKey;
  const effectiveSourceKey = fact.sourceKey !== null ? fact.sourceKey : defaultSourceKey;

  const emptyResult = (truncated) =>
    Object.freeze({
      edits: Object.freeze([]),
      intents: Object.freeze([]),
      cues: Object.freeze([]),
      truncated,
    });

  // Never self-excite when the contact originates from its own target.
  if (fact.sourceKey !== null && fact.sourceKey === fact.targetKey) {
    return emptyResult(false);
  }

  const rootSubj = subjectMap.get(fact.targetKey);
  if (!rootSubj || rootSubj.worldId !== frame.worldId || isUnloadedOrInvisible(rootSubj)) {
    return emptyResult(false);
  }
  if (limits.maxVisits === 0) {
    return emptyResult(true);
  }

  const editsByKey = new Map();
  const intentsByKey = new Map();
  const cuesByKey = new Map();
  const extinguishedTargets = new Set();

  const addEdit = (ruleId, edit) => {
    const dedupe = JSON.stringify([fact.eventId, ruleId, edit.targetKey, edit.effectId, edit.sourceKey]);
    if (!editsByKey.has(dedupe)) editsByKey.set(dedupe, Object.freeze(edit));
  };
  const addIntent = (ruleId, intent) => {
    const dedupe = JSON.stringify([fact.eventId, ruleId, intent.targetKey]);
    if (!intentsByKey.has(dedupe)) intentsByKey.set(dedupe, intent);
  };
  const addCue = (ruleId, cue) => {
    const dedupe = JSON.stringify([fact.eventId, ruleId, cue.targetKey]);
    if (!cuesByKey.has(dedupe)) cuesByKey.set(dedupe, Object.freeze(cue));
  };

  const extinguishSubject = (subj, reason, burningSources) => {
    extinguishedTargets.add(subj.key);
    const sortedSources = burningSources ? Array.from(burningSources).sort(compareCodePoint) : [];
    const isLitPort = isHearthOrLightPort(subj) && (subj.tags.has('lit') || subj.tags.has('active') || subj.tags.has('burning') || sortedSources.length > 0);
    if (isLitPort) {
      addIntent('facility.extinguish', makeFacilityIntent(fact, 'facility.extinguish', 'extinguish', subj, effectiveSourceKey, reason));
    }
    if (sortedSources.length > 0) {
      for (let i = 0; i < sortedSources.length; i += 1) {
        addEdit('water.extinguish', {
          op: 'remove',
          targetKey: subj.key,
          targetKind: subj.kind,
          effectId: 'surface.burning',
          sourceKey: sortedSources[i],
        });
      }
    } else if (!isHearthOrLightPort(subj)) {
      addEdit('water.extinguish', {
        op: 'remove',
        targetKey: subj.key,
        targetKind: subj.kind,
        effectId: 'surface.burning',
        sourceKey: effectiveSourceKey,
      });
    }
    addCue('water.extinguish', {
      type: 'contact.extinguished',
      targetKey: subj.key,
      rootEventId: fact.eventId,
      ruleId: 'water.extinguish',
      sourceKey: effectiveSourceKey,
      reason,
      removedSources: Object.freeze(sortedSources),
    });
  };

  const emitSurfaceProposal = (subj, picked) => {
    if (!picked) return;
    addCue('surface.react', {
      type: 'surface.proposal',
      targetKey: subj.key,
      rootEventId: fact.eventId,
      ruleId: 'surface.react',
      fromSurface: picked.fromSurface,
      nextSurface: picked.reaction.next,
      remove: picked.reaction.remove,
    });
  };

  const emitBlocked = (ruleId, subj, reason) => {
    addCue(ruleId, {
      type: 'contact.blocked',
      targetKey: subj.key,
      rootEventId: fact.eventId,
      ruleId,
      reason,
    });
  };

  const evaluateSubject = (subj, env) => {
    const burningSources = burningByTarget.get(subj.key);
    const wetSources = wetByTarget.get(subj.key);
    const isBurning =
      subj.tags.has('burning') ||
      (burningSources !== undefined && burningSources.size > 0) ||
      (hasOwn(subj.values, 'burning01') && subj.values.burning01 > 0);
    const isWet =
      subj.tags.has('wet') ||
      (wetSources !== undefined && wetSources.size > 0) ||
      (hasOwn(subj.values, 'moisture01') && subj.values.moisture01 >= 0.5);
    const isRaining = env.rain01 >= RAIN_WET_THRESHOLD;
    const spreadAllowed = fact.payload.spread !== false;

    if (fact.type === 'contact.water') {
      const fromRain = fact.payload.rain === true || fact.payload.source === 'rain';
      if (fromRain && env.shelter01 >= 1) {
        emitBlocked('water.wet', subj, 'sheltered');
        return { ok: true, propagate: false };
      }
      extinguishedTargets.add(subj.key);
      if (isBurning || (isHearthOrLightPort(subj) && (subj.tags.has('lit') || subj.tags.has('active')))) {
        extinguishSubject(subj, fromRain ? 'rain' : 'contact.water', burningSources);
      }
      if (WET_TARGET_SET.has(subj.kind) && !subj.tags.has('waterproof') && !subj.tags.has('hydrophobic')) {
        const durationSec = resolveDuration(
          fact.payload,
          subj.values.wetDurationSec,
          DEFAULT_WET_DURATION_SEC,
          frame.gameSec
        );
        if (durationSec === null) return fail('invalid_duration');
        addEdit('water.wet', {
          op: 'apply',
          targetKey: subj.key,
          targetKind: subj.kind,
          effectId: 'surface.wet',
          sourceKey: effectiveSourceKey,
          durationSec,
        });
      }
      emitSurfaceProposal(subj, pickSurfaceReaction(subj, 'contact.water'));
      return {
        ok: true,
        propagate: spreadAllowed && !subj.tags.has('waterproof') && !subj.tags.has('hydrophobic'),
      };
    }

    if (fact.type === 'contact.heat') {
      if (isRaining) {
        const isLitPort = isHearthOrLightPort(subj) && (subj.tags.has('lit') || subj.tags.has('active'));
        if (isBurning || isLitPort) {
          extinguishSubject(subj, 'rain', burningSources);
        } else {
          extinguishedTargets.add(subj.key);
          emitBlocked('heat.ignite', subj, 'rain');
        }
        return { ok: true, propagate: false };
      }

      if (isHearthOrLightPort(subj)) {
        const alreadyLit = isBurning || subj.tags.has('lit') || subj.tags.has('active');
        if (isWet) {
          emitBlocked('facility.light', subj, 'wet');
          return { ok: true, propagate: false };
        }
        if (alreadyLit) {
          return { ok: true, propagate: spreadAllowed };
        }
        if (!hasHeatImpulse(subj, fact.payload)) {
          emitBlocked('facility.light', subj, 'insufficient_heat');
          return { ok: true, propagate: false };
        }
        const hasFuel =
          !subj.tags.has('no_fuel') && hasOwn(subj.values, 'fuel') && subj.values.fuel > 0;
        if (!hasFuel) {
          emitBlocked('facility.light', subj, 'no_fuel');
          return { ok: true, propagate: false };
        }
        if (requiresFlue(subj) && !isVented(subj)) {
          emitBlocked('facility.light', subj, 'unverified_flue');
          return { ok: true, propagate: false };
        }
        addIntent(
          'facility.light',
          makeFacilityIntent(fact, 'facility.light', 'light', subj, effectiveSourceKey, 'contact.heat')
        );
        return { ok: true, propagate: false };
      }

      const heatOk = hasHeatImpulse(subj, fact.payload);
      const picked = heatOk ? pickSurfaceReaction(subj, 'contact.heat') : null;
      if (picked) {
        const isIgniteProposal = picked.reaction.next !== null && BURNING_SURFACE_SET.has(picked.reaction.next);
        if (!isIgniteProposal) {
          emitSurfaceProposal(subj, picked);
        } else if (!isWet && !hasExplicitNoFuel(subj)) {
          emitSurfaceProposal(subj, picked);
        }
      }

      if (isBurning) {
        return { ok: true, propagate: spreadAllowed && !isWet };
      }

      if (!isFlammable(subj)) {
        return {
          ok: true,
          propagate: spreadAllowed && (subj.tags.has('heat_conductor') || subj.tags.has('conductive')),
        };
      }

      if (!heatOk) {
        emitBlocked('heat.ignite', subj, 'insufficient_heat');
        return { ok: true, propagate: false };
      }
      if (isWet) {
        emitBlocked('heat.ignite', subj, 'wet');
        return { ok: true, propagate: false };
      }
      if (hasExplicitNoFuel(subj)) {
        emitBlocked('heat.ignite', subj, 'no_fuel');
        return { ok: true, propagate: false };
      }
      if (!BURNING_TARGET_SET.has(subj.kind)) {
        emitBlocked('heat.ignite', subj, 'invalid_target_kind');
        return { ok: true, propagate: false };
      }

      const durationSec = resolveDuration(
        fact.payload,
        subj.values.burnDurationSec,
        DEFAULT_BURN_DURATION_SEC,
        frame.gameSec
      );
      if (durationSec === null) return fail('invalid_duration');
      addEdit('heat.ignite', {
        op: 'apply',
        targetKey: subj.key,
        targetKind: subj.kind,
        effectId: 'surface.burning',
        sourceKey: effectiveSourceKey,
        durationSec,
      });
      addCue('heat.ignite', {
        type: 'contact.ignited',
        targetKey: subj.key,
        rootEventId: fact.eventId,
        ruleId: 'heat.ignite',
        sourceKey: effectiveSourceKey,
      });
      return { ok: true, propagate: spreadAllowed };
    }

    if (fact.type === 'contact.cold') {
      const picked = pickSurfaceReaction(subj, 'contact.cold');
      emitSurfaceProposal(subj, picked);
      if (!picked && isWet) {
        addCue('cold.chill', {
          type: 'contact.chilled',
          targetKey: subj.key,
          rootEventId: fact.eventId,
          ruleId: 'cold.chill',
          sourceKey: effectiveSourceKey,
        });
      }
      return { ok: true, propagate: spreadAllowed };
    }

    // contact.wind
    if (isWindDriven(subj)) {
      const windInput = hasOwn(fact.payload, 'wind') ? fact.payload.wind : env.wind;
      const axisInput = resolveSubjectAxis(subj, fact.payload);
      const omega = sampleDrive({ wind: windInput, axis: axisInput });
      if (typeof omega !== 'number') {
        emitBlocked('wind.drive', subj, omega.reason);
      } else {
        const w = readVec(windInput, 'invalid_wind');
        addCue('wind.drive', {
          type: 'drive.sample',
          targetKey: subj.key,
          rootEventId: fact.eventId,
          ruleId: 'wind.drive',
          angularVelocityRadPerSec: omega,
          wind: Object.freeze({ x: w.x, z: w.z }),
        });
      }
    }
    return {
      ok: true,
      propagate: spreadAllowed && env.shelter01 < 1 && !subj.tags.has('windbreak'),
    };
  };

  const visited = new Set([fact.targetKey]);
  const sourceBlockedKey = fact.sourceKey;
  let frontier = [fact.targetKey];
  let depth = 0;
  let visits = 0;
  let truncated = false;

  while (frontier.length > 0) {
    const nextFrontierSet = new Set();
    for (let i = 0; i < frontier.length; i += 1) {
      const key = frontier[i];
      const subj = subjectMap.get(key);
      if (!subj || subj.worldId !== frame.worldId || isUnloadedOrInvisible(subj)) continue;
      if (visits >= limits.maxVisits) {
        truncated = true;
        break;
      }

      let rawEnv;
      try {
        rawEnv = fields.environment(key);
      } catch {
        return fail('environment_error');
      }
      if (rawEnv === null || rawEnv === undefined) continue;
      const env = parseEnvironmentSample(rawEnv);
      if (env.ok === false) return env;

      visits += 1;
      const step = evaluateSubject(subj, env);
      if (step.ok === false) return step;

      if (step.propagate) {
        let rawNeighbors;
        try {
          rawNeighbors = fields.neighbors(key);
        } catch {
          return fail('neighbors_error');
        }
        if (rawNeighbors !== null && rawNeighbors !== undefined) {
          if (!isDensePlainArray(rawNeighbors)) return fail('invalid_neighbors');
          let hasCandidate = false;
          for (let n = 0; n < rawNeighbors.length; n += 1) {
            const nk = rawNeighbors[n];
            if (typeof nk !== 'string') return fail('invalid_neighbors');
            if (visited.has(nk) || nk === sourceBlockedKey) continue;
            const nSubj = subjectMap.get(nk);
            if (!nSubj || nSubj.worldId !== frame.worldId || isUnloadedOrInvisible(nSubj)) continue;
            hasCandidate = true;
            if (depth < limits.maxDepth) {
              nextFrontierSet.add(nk);
            }
          }
          if (hasCandidate && depth >= limits.maxDepth) {
            truncated = true;
          }
        }
      }
    }

    if (truncated && visits >= limits.maxVisits) break;
    if (nextFrontierSet.size === 0) break;
    const nextFrontier = Array.from(nextFrontierSet).sort(compareCodePoint);
    if (visits >= limits.maxVisits) {
      truncated = true;
      break;
    }
    for (let i = 0; i < nextFrontier.length; i += 1) {
      visited.add(nextFrontier[i]);
    }
    frontier = nextFrontier;
    depth += 1;
  }

  const edits = [];
  for (const edit of editsByKey.values()) {
    if (edit.op === 'apply' && edit.effectId === 'surface.burning' && extinguishedTargets.has(edit.targetKey)) {
      continue;
    }
    edits.push(edit);
  }
  edits.sort(
    (a, b) =>
      (a.op === 'remove' ? 0 : 1) - (b.op === 'remove' ? 0 : 1) ||
      compareCodePoint(a.targetKey, b.targetKey) ||
      compareCodePoint(a.effectId, b.effectId) ||
      compareCodePoint(a.sourceKey, b.sourceKey)
  );

  const intents = [];
  for (const intent of intentsByKey.values()) {
    if (intent.verb === 'light' && extinguishedTargets.has(intent.targetKey)) continue;
    intents.push(intent);
  }
  intents.sort(
    (a, b) =>
      (a.verb === 'extinguish' ? 0 : 1) - (b.verb === 'extinguish' ? 0 : 1) ||
      compareCodePoint(a.targetKey, b.targetKey) ||
      compareCodePoint(a.id, b.id)
  );

  const cues = [];
  for (const cue of cuesByKey.values()) {
    if (
      cue.type === 'surface.proposal' &&
      cue.nextSurface !== null &&
      BURNING_SURFACE_SET.has(cue.nextSurface) &&
      extinguishedTargets.has(cue.targetKey)
    ) {
      continue;
    }
    if (cue.type === 'contact.ignited' && extinguishedTargets.has(cue.targetKey)) {
      continue;
    }
    cues.push(cue);
  }
  cues.sort(
    (a, b) =>
      (CUE_ORDER[a.type] ?? 99) - (CUE_ORDER[b.type] ?? 99) ||
      compareCodePoint(a.type, b.type) ||
      compareCodePoint(a.targetKey, b.targetKey) ||
      compareCodePoint(a.ruleId, b.ruleId)
  );

  return Object.freeze({
    edits: Object.freeze(edits),
    intents: Object.freeze(intents),
    cues: Object.freeze(cues),
    truncated,
  });
}
