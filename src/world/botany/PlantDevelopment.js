/**
 * @file src/world/botany/PlantDevelopment.js
 * Pure, deterministic plant profile compilation and development evaluation
 * (docs/TURN19_SEED_PLAN.md section 2.1).
 *
 * Guarantees:
 * - Zero mutable module state, zero extra clocks, zero DOM/Three.js dependencies.
 * - Strict pure-data validation using own enumerable data descriptors (never invokes getters).
 * - Rejects malformed profiles, fields, times, and roll values with frozen `{ ok: false, reason }`
 *   (plus `profileId` and `field` during profile compilation when known).
 * - Age derives solely from `initialAge + (gameSec - originSec) / secondsPerAge` with non-negative
 *   elapsed time (`gameSec >= originSec`); never accumulates per-frame deltas.
 * - `shapeSeed` forks from `siteKey`, `profileId`, `version`, purpose, and optional `roll` draws,
 *   independent of LOD, load order, wall clock, `gameSec`, stage index, and habitat.
 * - Downstream consumers: `PlantStand.js` (`buildPlant`), `WP-19I`, `WP-19M` (`PlantWorld.js`), `WP-19O`.
 */

import { computeDeterministicHash128 } from '../../core/IdentityIds.js';
import { validatePlantHabitat, validatePlantProfile } from './PlantHabit.js';

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const PROFILE_KEYS = new Set(['profileId', 'version', 'secondsPerAge', 'form', 'stages']);
const DEV_INPUT_KEYS = new Set(['siteKey', 'initialAge', 'originSec', 'gameSec', 'habitat', 'roll']);
const MAX_PROFILE_ID_LENGTH = 256;
const MAX_SITE_KEY_LENGTH = 2048;
const SHAPE_SEED_LANES = 4;
const NEXT_UP_GUARD_LIMIT = 8;

const cleanZero = (value) => (value === 0 ? 0 : value);
const isNonEmptyTrimmed = (value) => typeof value === 'string' && value.length > 0 && value.trim() === value;
const isNonNegativeFinite = (value) => typeof value === 'number' && Number.isFinite(value) && value >= 0;

function fail(reason) {
  return Object.freeze({ ok: false, reason });
}

function rejectProfile(reason, field, profileId) {
  const out = { ok: false, reason };
  if (profileId) out.profileId = profileId;
  if (field) out.field = field;
  return Object.freeze(out);
}

function isPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function readSafeProfileId(spec) {
  if (!isPlainRecord(spec)) return null;
  const desc = Object.getOwnPropertyDescriptor(spec, 'profileId');
  if (!desc || !desc.enumerable || !Object.hasOwn(desc, 'value')) return null;
  return isNonEmptyTrimmed(desc.value) && desc.value.length <= MAX_PROFILE_ID_LENGTH ? desc.value : null;
}

function readRecordFields(value, allowedKeys, invalidReason, onReject) {
  if (!isPlainRecord(value)) return onReject(invalidReason, null);
  const out = {};
  for (const key of Reflect.ownKeys(value)) {
    if (typeof key !== 'string') return onReject('invalid_field_key', String(key));
    if (DANGEROUS_KEYS.has(key)) return onReject('dangerous_property', key);
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (!desc) return onReject(invalidReason, key);
    if (!Object.hasOwn(desc, 'value')) return onReject('accessor_property', key);
    if (!desc.enumerable) return onReject('non_enumerable_property', key);
    if (!allowedKeys.has(key)) return onReject('unknown_field', key);
    out[key] = desc.value;
  }
  return out;
}

function freezeStage(stage) {
  const frozen = {
    minAge: stage.minAge,
    heightM: Object.freeze([...stage.heightM]),
    radiusM: Object.freeze([...stage.radiusM]),
    branchCount: Object.freeze([...stage.branchCount]),
    leafDensity: Object.freeze([...stage.leafDensity]),
    flex: Object.freeze([...stage.flex]),
  };
  if (Object.hasOwn(stage, 'firstBranchM')) {
    frozen.firstBranchM = Object.freeze([...stage.firstBranchM]);
  }
  return Object.freeze(frozen);
}

function stageIndexForAge(stages, age) {
  let lo = 0;
  let hi = stages.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (age >= stages[mid].minAge) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

function nextFloatUp(value) {
  if (value === 0) return Number.MIN_VALUE;
  const view = new DataView(new ArrayBuffer(8));
  view.setFloat64(0, value, false);
  let hi = view.getUint32(0, false);
  let lo = view.getUint32(4, false);
  if (value > 0) {
    lo = (lo + 1) >>> 0;
    if (lo === 0) hi = (hi + 1) >>> 0;
  } else {
    if (lo === 0) hi = (hi - 1) >>> 0;
    lo = (lo - 1) >>> 0;
  }
  view.setUint32(0, hi, false);
  view.setUint32(4, lo, false);
  return view.getFloat64(0, false);
}

function readRollFailureReason(draw) {
  if (draw === null || typeof draw !== 'object') return null;
  const okDesc = Object.getOwnPropertyDescriptor(draw, 'ok');
  if (!okDesc || !Object.hasOwn(okDesc, 'value') || okDesc.value !== false) return null;
  const reasonDesc = Object.getOwnPropertyDescriptor(draw, 'reason');
  if (reasonDesc && Object.hasOwn(reasonDesc, 'value') && isNonEmptyTrimmed(reasonDesc.value)) {
    return reasonDesc.value;
  }
  return 'invalid_roll_value';
}

/**
 * Compiles and validates a versioned plant development profile specification.
 * Reuses `PlantHabit` stage bounds and ordering rules (1..64 stages, `minAge`
 * starting at 0 and strictly increasing, finite metres/unit/count ranges).
 *
 * Returns a deeply frozen pure-JSON compiled profile directly on success, or
 * frozen `{ ok: false, reason, profileId?, field? }` on rejection without throwing.
 *
 * @param {object} spec
 * @param {string} spec.profileId
 * @param {number} spec.version
 * @param {number} spec.secondsPerAge
 * @param {string} spec.form
 * @param {ReadonlyArray<object>} spec.stages
 */
export function compilePlantProfile(spec) {
  const safeId = readSafeProfileId(spec);
  const fields = readRecordFields(
    spec,
    PROFILE_KEYS,
    'invalid_profile',
    (reason, field) => rejectProfile(reason, field, safeId)
  );
  if (fields.ok === false) return fields;

  const { profileId, version, secondsPerAge, form, stages } = fields;
  if (!isNonEmptyTrimmed(profileId) || profileId.length > MAX_PROFILE_ID_LENGTH) {
    return rejectProfile('invalid_profile_id', 'profileId', safeId);
  }
  if (typeof version !== 'number' || !Number.isSafeInteger(version) || version < 1) {
    return rejectProfile('invalid_version', 'version', profileId);
  }
  if (
    typeof secondsPerAge !== 'number' ||
    !Number.isFinite(secondsPerAge) ||
    secondsPerAge <= 0 ||
    secondsPerAge > Number.MAX_SAFE_INTEGER ||
    !Number.isFinite(1 / secondsPerAge)
  ) {
    return rejectProfile('invalid_seconds_per_age', 'secondsPerAge', profileId);
  }

  const checked = validatePlantProfile({ form, stages }, true);
  if (!checked.ok) {
    return rejectProfile(checked.reason, checked.field, profileId);
  }

  const normalizedStages = checked.value.stages;
  for (let i = 0; i < normalizedStages.length; i += 1) {
    if (!Number.isFinite(normalizedStages[i].minAge * secondsPerAge)) {
      return rejectProfile('invalid_stage_timing', 'stages[' + i + '].minAge', profileId);
    }
  }

  return Object.freeze({
    profileId,
    version,
    secondsPerAge: cleanZero(secondsPerAge),
    form: checked.value.form,
    stages: Object.freeze(normalizedStages.map(freezeStage)),
  });
}

/**
 * Evaluates a plant's deterministic development state at absolute world time `gameSec`.
 * Jumps directly to the matching stage regardless of elapsed duration.
 *
 * Returns frozen `{ age, stageIndex, nextGameSec, shapeSeed }` (`nextGameSec` is `null`
 * at the final stage), or frozen `{ ok: false, reason }` on rejection without throwing.
 *
 * @param {object} profile Compiled or valid plant profile spec
 * @param {object} input
 * @param {string} input.siteKey Stable site identifier (e.g. `subjectKey` or `plant.id`)
 * @param {number} input.initialAge Non-negative finite starting age at `originSec`
 * @param {number} input.originSec Non-negative finite absolute world second origin
 * @param {number} input.gameSec Non-negative finite absolute world second (`>= originSec`)
 * @param {object} [input.habitat] Optional `{ moisture, competition, exposure }` in `[0, 1]`
 * @param {(purpose: string, ordinal: number) => number | { ok: false, reason: string }} [input.roll]
 */
export function plantDevelopment(profile, input) {
  const compiled = compilePlantProfile(profile);
  if (compiled.ok === false) return compiled;

  const fields = readRecordFields(input, DEV_INPUT_KEYS, 'invalid_development_input', (reason) => fail(reason));
  if (fields.ok === false) return fields;

  const { siteKey, initialAge, originSec, gameSec, habitat, roll } = fields;
  if (!isNonEmptyTrimmed(siteKey) || siteKey.length > MAX_SITE_KEY_LENGTH) {
    return fail('invalid_site_key');
  }
  if (!isNonNegativeFinite(initialAge)) return fail('invalid_initial_age');
  if (!isNonNegativeFinite(originSec)) return fail('invalid_origin_sec');
  if (!isNonNegativeFinite(gameSec)) return fail('invalid_game_sec');

  const cleanInitialAge = cleanZero(initialAge);
  const cleanOriginSec = cleanZero(originSec);
  const cleanGameSec = cleanZero(gameSec);
  if (cleanGameSec < cleanOriginSec) return fail('game_sec_before_origin');

  if (habitat !== undefined) {
    const env = validatePlantHabitat(habitat, true);
    if (!env.ok) return fail(env.reason);
  }
  if (roll !== undefined && typeof roll !== 'function') {
    return fail('invalid_roll');
  }

  const elapsedSec = cleanGameSec - cleanOriginSec;
  const deltaAge = elapsedSec / compiled.secondsPerAge;
  if (!Number.isFinite(deltaAge)) return fail('age_overflow');
  const rawAge = cleanInitialAge + deltaAge;
  if (!Number.isFinite(rawAge)) return fail('age_overflow');
  const age = cleanZero(rawAge);

  const stageIndex = stageIndexForAge(compiled.stages, age);
  let nextGameSec = null;
  if (stageIndex < compiled.stages.length - 1) {
    const nextMinAge = compiled.stages[stageIndex + 1].minAge;
    const rawNext = cleanOriginSec + (nextMinAge - cleanInitialAge) * compiled.secondsPerAge;
    if (!Number.isFinite(rawNext)) return fail('time_overflow');
    let candidate = rawNext;
    let guard = 0;
    while (
      guard < NEXT_UP_GUARD_LIMIT &&
      Number.isFinite(candidate) &&
      cleanInitialAge + (candidate - cleanOriginSec) / compiled.secondsPerAge < nextMinAge
    ) {
      candidate = nextFloatUp(candidate);
      guard += 1;
    }
    if (
      !Number.isFinite(candidate) ||
      cleanInitialAge + (candidate - cleanOriginSec) / compiled.secondsPerAge < nextMinAge
    ) {
      return fail('time_overflow');
    }
    nextGameSec = cleanZero(candidate);
  }

  let lanes = null;
  if (roll !== undefined) {
    const purpose = 'plant.shape:' + computeDeterministicHash128(
      JSON.stringify([compiled.profileId, compiled.version])
    );
    lanes = new Array(SHAPE_SEED_LANES);
    for (let ordinal = 0; ordinal < SHAPE_SEED_LANES; ordinal += 1) {
      let draw;
      try {
        draw = roll(purpose, ordinal);
      } catch {
        return fail('invalid_roll_value');
      }
      if (draw instanceof Promise) {
        draw.catch(() => {});
        return fail('invalid_roll_value');
      }
      const rejectionReason = readRollFailureReason(draw);
      if (rejectionReason !== null) return fail(rejectionReason);
      if (typeof draw !== 'number' || !Number.isFinite(draw) || draw < 0 || draw >= 1) {
        return fail('invalid_roll_value');
      }
      lanes[ordinal] = Math.floor(draw * 4294967296) >>> 0;
    }
  }

  const shapeSeed = 'pseed_v1_' + computeDeterministicHash128(
    JSON.stringify([
      'cinder:plant_shape:v1',
      siteKey,
      compiled.profileId,
      compiled.version,
      'plant.shape',
      lanes,
    ])
  );

  return Object.freeze({ age, stageIndex, nextGameSec, shapeSeed });
}
