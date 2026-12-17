/**
 * @file src/domain/dining/MealProjection.js
 * Single-source, pure, read-only meal effect projection for Turn 22 A13.
 *
 * Distinguishes:
 * - `committed`: verified first-commit serving receipt (solo/host) or canonical
 *   host-replicated actor thermal status view.
 * - `legacy`: explicitly verified no-receipt legacy local save (`authority === 'solo'`
 *   with no receipt present). Never synthesizes a consumption record or receipt.
 * - `expired`: structurally valid meal/thermal record whose time, battle count,
 *   or long-rest lifetime has reached zero at `gameSec`.
 * - `invalid`: missing proof, bad/failed/replayed receipt, preview flag, wrong
 *   authority, actor/world/recipe mismatch, stale status, or corrupt save data.
 *   A present bad receipt is never downgraded to `legacy`.
 * - `none`: cleanly empty input with no active meal effect.
 *
 * Guarantees:
 * - Zero mutable module state, zero extra clocks, zero DOM/Three.js dependencies.
 * - Never mutates inputs, debits inventory, writes back, or invokes getters.
 * - Deeply freezes every returned object/array; `travel` is strictly
 *   `'warmth' | 'heat_relief' | false` (never `null` or `undefined`).
 * - Direct combat effects come solely from debited/saved effect data; never
 *   reconstructs buffs from a recipe catalog.
 * - Reuses `ThermalStatus` for raw thermal expiry and travel-effect mapping.
 */

import { parseIdentityId } from '../../core/IdentityIds.js';
import { isMealId } from './MealBinding.js';
import { validServingReceipt } from './MealEffects.js';
import { activeMealTemperature, mealThermalProfile, mealTravelEffect } from './ThermalStatus.js';

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const VALID_AUTHORITIES = new Set(['solo', 'host', 'guest']);
const INPUT_ALLOWED_KEYS = new Set([
  'receipt',
  'activeMealBuff',
  'status',
  'gameSec',
  'authority',
  'legacy',
  'actorId',
  'worldId',
  'ambientC',
  'preview',
]);
const LEGACY_ALLOWED_KEYS = new Set([
  'eligible',
  'noReceipt',
  'actorId',
  'savedAtGameSec',
  'source',
  'saveVersion',
]);
const RAW_THERMAL_KEYS = new Set(['kind', 'startedAtGameSec']);
const ACTOR_STATUS_ALLOWED_KEYS = new Set([
  'key',
  'kind',
  'tags',
  'values',
  'active',
  'subject',
  'environment',
  'revision',
  'gameSec',
  'temporaryForm',
]);
const ACTIVE_ROW_ALLOWED_KEYS = new Set([
  'targetKey',
  'effectId',
  'sourceKey',
  'stacks',
  'expiresAt',
  'unit',
  'remainingSec',
]);
const INLINE_COMBAT_KEYS = new Set([
  'tempHp',
  'allAttackBonus',
  'attackBonus',
  'weaponDamageFlat',
  'meleeDamageFlatAvg',
  'meleeDamageBonus',
  'damageBonus',
  'rangedAttackBonus',
  'critChancePct',
  'companionLinkCritBonusPct',
  'partyLinkCritPct',
  'poiseBreakPct',
  'poiseDamageBonus',
  'spellAttackBonus',
  'spellSaveDcBonus',
  'spellDcBonus',
  'concentrationSaveBonus',
  'concentrationAdvantage',
  'allSaveBonus',
  'conSaveBonus',
  'saveBonus',
  'acBonus',
  'moveSpeedMeters',
  'moveSpeedBonus',
  'initiativeBonus',
  'meleeDamageDice',
  'postCombatRegenHp',
  'allAbilityCheckBonus',
  'ecologicalWeaknessDamagePct',
  'isMonsterCuisine',
  'saveBonuses',
  'skillBonuses',
  'resistances',
  'anglingBonus',
]);
const NUMERIC_EFFECT_NAMES = Object.freeze([
  'tempHp',
  'allAttackBonus',
  'attackBonus',
  'weaponDamageFlat',
  'meleeDamageFlatAvg',
  'meleeDamageBonus',
  'damageBonus',
  'rangedAttackBonus',
  'critChancePct',
  'companionLinkCritBonusPct',
  'poiseBreakPct',
  'poiseDamageBonus',
  'spellAttackBonus',
  'spellSaveDcBonus',
  'spellDcBonus',
  'concentrationSaveBonus',
  'allSaveBonus',
  'conSaveBonus',
  'saveBonus',
  'acBonus',
  'moveSpeedMeters',
  'moveSpeedBonus',
  'initiativeBonus',
  'postCombatRegenHp',
  'allAbilityCheckBonus',
  'ecologicalWeaknessDamagePct',
  'anglingBonus',
  'durationTurns',
]);

const WARM_DURATION_SEC = mealThermalProfile({ category: 'hearth_stew' }).durationSec;
const CHILLED_DURATION_SEC = mealThermalProfile({ id: 'dm_recipe_07_chilled_slime_jelly_honey_nectar' }).durationSec;
const MAX_CLONE_DEPTH = 16;
const MAX_BANQUET_RECEIPTS = 16;
const DEFAULT_MEAL_NAME = '营火料理';

const EMPTY_ARRAY = Object.freeze([]);
const EMPTY_RECORD = Object.freeze({});
const NONE_RESULT = Object.freeze({
  source: 'none',
  reason: null,
  combat: null,
  travel: false,
  hud: null,
});

function hasOwn(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

function cleanZero(value) {
  return value === 0 ? 0 : value;
}

function fail(reason) {
  return { ok: false, reason };
}

function makeResult(source, reason, combat, travel, hud) {
  return Object.freeze({ source, reason, combat, travel, hud });
}

function invalidResult(reason) {
  return makeResult('invalid', reason, null, false, null);
}

function expiredResult(reason) {
  return makeResult('expired', reason, null, false, null);
}

function isNonNegativeFinite(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function isPositiveSafeInt(value) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 1;
}

function inspectPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return null;
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) return null;
  const keys = Reflect.ownKeys(value);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (typeof key !== 'string' || DANGEROUS_KEYS.has(key)) return null;
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return null;
  }
  return keys;
}

function isPlainArray(value) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return false;
  if (Reflect.ownKeys(value).length !== value.length + 1) return false;
  for (let i = 0; i < value.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(value, i);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return false;
  }
  return true;
}

function cloneFrozenPlain(value, seen, depth) {
  if (depth > MAX_CLONE_DEPTH) return null;
  if (value === null) return { ok: true, value: null };
  const type = typeof value;
  if (type === 'string' || type === 'boolean') return { ok: true, value };
  if (type === 'number') {
    if (!Number.isFinite(value)) return null;
    return { ok: true, value: cleanZero(value) };
  }
  if (type !== 'object' || seen.has(value)) return null;
  seen.add(value);
  try {
    if (Array.isArray(value)) {
      if (!isPlainArray(value)) return null;
      const out = new Array(value.length);
      for (let i = 0; i < value.length; i += 1) {
        const entry = value[i];
        if (entry === undefined) return null;
        const cloned = cloneFrozenPlain(entry, seen, depth + 1);
        if (!cloned) return null;
        out[i] = cloned.value;
      }
      return { ok: true, value: Object.freeze(out) };
    }
    const keys = inspectPlainRecord(value);
    if (!keys) return null;
    const out = {};
    for (let i = 0; i < keys.length; i += 1) {
      const key = keys[i];
      const entry = value[key];
      if (entry === undefined) continue;
      const cloned = cloneFrozenPlain(entry, seen, depth + 1);
      if (!cloned) return null;
      Object.defineProperty(out, key, {
        value: cloned.value,
        enumerable: true,
        writable: false,
        configurable: false,
      });
    }
    return { ok: true, value: Object.freeze(out) };
  } finally {
    seen.delete(value);
  }
}

function isValidWorldId(value) {
  if (!isMealId(value)) return false;
  const parsed = parseIdentityId(value);
  return !parsed.valid || parsed.kind === 'world';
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
  if (!isValidWorldId(worldId) || !isMealId(kind) || !isMealId(id)) return null;
  if (JSON.stringify(parts) !== raw) return null;
  return { worldId, kind, id };
}

function isValidActorId(value) {
  if (!isMealId(value)) return false;
  if (parseCanonicalSubjectKey(value) !== null) return false;
  const parsed = parseIdentityId(value);
  return !parsed.valid || parsed.kind !== 'world';
}

function readOptionalFiniteNumber(record, key) {
  if (!hasOwn(record, key)) return { ok: true, value: null };
  const val = record[key];
  if (val === undefined || val === null) return { ok: true, value: null };
  if (typeof val !== 'number' || !Number.isFinite(val)) return { ok: false, value: null };
  return { ok: true, value: cleanZero(val) };
}

function readOptionalNonNegativeFinite(record, key) {
  const res = readOptionalFiniteNumber(record, key);
  if (!res.ok) return res;
  if (res.value !== null && res.value < 0) return { ok: false, value: null };
  return res;
}

function readOptionalSafeInt(record, key) {
  if (!hasOwn(record, key)) return { ok: true, value: null };
  const val = record[key];
  if (val === undefined || val === null) return { ok: true, value: null };
  if (typeof val !== 'number' || !Number.isSafeInteger(val)) return { ok: false, value: null };
  return { ok: true, value: cleanZero(val) };
}

function readOptionalBoolean(record, key) {
  if (!hasOwn(record, key)) return { ok: true, value: null };
  const val = record[key];
  if (val === undefined || val === null) return { ok: true, value: null };
  if (typeof val !== 'boolean') return { ok: false, value: null };
  return { ok: true, value: val };
}

function readOptionalString(record, key) {
  if (!hasOwn(record, key)) return { ok: true, value: null };
  const val = record[key];
  if (val === undefined || val === null) return { ok: true, value: null };
  if (typeof val !== 'string') return { ok: false, value: null };
  return { ok: true, value: val };
}

function readNumericMap(raw) {
  if (raw === undefined || raw === null) return { ok: true, value: EMPTY_RECORD };
  const keys = inspectPlainRecord(raw);
  if (!keys) return { ok: false, value: EMPTY_RECORD };
  if (keys.length === 0) return { ok: true, value: EMPTY_RECORD };
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (!isMealId(key) || hasOwn(Object.prototype, key)) return { ok: false, value: EMPTY_RECORD };
    const val = raw[key];
    if (typeof val !== 'number' || !Number.isFinite(val)) return { ok: false, value: EMPTY_RECORD };
    Object.defineProperty(out, key, {
      value: cleanZero(val),
      enumerable: true,
      writable: false,
      configurable: false,
    });
  }
  return { ok: true, value: Object.freeze(out) };
}

function readStringList(raw) {
  if (raw === undefined || raw === null) return { ok: true, value: EMPTY_ARRAY };
  if (!isPlainArray(raw)) return { ok: false, value: EMPTY_ARRAY };
  if (raw.length === 0) return { ok: true, value: EMPTY_ARRAY };
  const out = new Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (!isMealId(item)) return { ok: false, value: EMPTY_ARRAY };
    out[i] = item;
  }
  return { ok: true, value: Object.freeze(out) };
}

function parseLegacy(raw) {
  if (raw === undefined || raw === null || raw === false) {
    return { ok: true, eligible: false, actorId: null, savedAtGameSec: null };
  }
  if (raw === true) {
    return { ok: true, eligible: true, actorId: null, savedAtGameSec: null };
  }
  const keys = inspectPlainRecord(raw);
  if (!keys) return fail('invalid_legacy');
  for (let i = 0; i < keys.length; i += 1) {
    if (!LEGACY_ALLOWED_KEYS.has(keys[i])) return fail('invalid_legacy');
  }
  if (!hasOwn(raw, 'eligible') || typeof raw.eligible !== 'boolean') return fail('invalid_legacy');
  if (hasOwn(raw, 'noReceipt') && raw.noReceipt !== undefined) {
    if (typeof raw.noReceipt !== 'boolean') return fail('invalid_legacy');
    if (raw.eligible && raw.noReceipt === false) return fail('invalid_legacy');
  }
  let actorId = null;
  if (hasOwn(raw, 'actorId') && raw.actorId !== undefined && raw.actorId !== null) {
    if (!isValidActorId(raw.actorId)) return fail('invalid_legacy');
    actorId = raw.actorId;
  }
  const savedAt = readOptionalNonNegativeFinite(raw, 'savedAtGameSec');
  if (!savedAt.ok) return fail('invalid_legacy');
  if (hasOwn(raw, 'source') && raw.source !== undefined && raw.source !== null) {
    if (!isMealId(raw.source)) return fail('invalid_legacy');
    if (raw.source === 'preview') return fail('preview_not_committed');
  }
  if (hasOwn(raw, 'saveVersion') && raw.saveVersion !== undefined && raw.saveVersion !== null) {
    if (!Number.isSafeInteger(raw.saveVersion) || raw.saveVersion < 0) return fail('invalid_legacy');
  }
  return { ok: true, eligible: raw.eligible, actorId, savedAtGameSec: savedAt.value };
}

function validateCoreReceipt(raw) {
  if (!validServingReceipt(raw)) return fail('invalid_receipt');
  if (!isValidActorId(raw.actorId)) return fail('invalid_receipt');
  if (raw.dishUid === raw.recipeId) return fail('asset_id_not_instance_id');
  return {
    ok: true,
    core: {
      actorId: raw.actorId,
      commandId: raw.commandId,
      dishUid: raw.dishUid,
      recipeId: raw.recipeId,
      tableId: raw.tableId,
      remaining: raw.remaining,
      revision: raw.revision,
      returnItemId: raw.returnItemId,
    },
  };
}

function parseSingleReceipt(raw) {
  const keys = inspectPlainRecord(raw);
  if (!keys) return fail('invalid_receipt');
  if (hasOwn(raw, 'preview') && raw.preview !== undefined) {
    if (typeof raw.preview !== 'boolean') return fail('invalid_receipt');
    if (raw.preview === true) return fail('preview_not_committed');
  }
  if (hasOwn(raw, 'ok')) {
    if (raw.ok !== true) return fail('unsuccessful_receipt');
    if (hasOwn(raw, 'idempotentReplay')) {
      if (raw.idempotentReplay === true) return fail('idempotent_replay');
      if (raw.idempotentReplay !== false) return fail('invalid_receipt');
    }
    if (hasOwn(raw, 'replay')) {
      if (raw.replay === true) return fail('idempotent_replay');
      if (raw.replay !== false) return fail('invalid_receipt');
    }
    if (hasOwn(raw, 'receipt')) {
      return validateCoreReceipt(raw.receipt);
    }
    const stripped = {};
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i];
      if (k === 'ok' || k === 'idempotentReplay' || k === 'replay' || k === 'preview') continue;
      stripped[k] = raw[k];
    }
    return validateCoreReceipt(stripped);
  }
  if (hasOwn(raw, 'idempotentReplay')) {
    return raw.idempotentReplay === true ? fail('idempotent_replay') : fail('invalid_receipt');
  }
  if (hasOwn(raw, 'replay')) {
    return raw.replay === true ? fail('idempotent_replay') : fail('invalid_receipt');
  }
  return validateCoreReceipt(raw);
}

function parseReceiptInput(raw) {
  if (Array.isArray(raw)) {
    if (!isPlainArray(raw) || raw.length === 0 || raw.length > MAX_BANQUET_RECEIPTS) {
      return fail('invalid_receipt');
    }
    const receipts = new Array(raw.length);
    const seenCmds = new Set();
    const seenDishes = new Set();
    let actorId = null;
    for (let i = 0; i < raw.length; i += 1) {
      const parsed = parseSingleReceipt(raw[i]);
      if (!parsed.ok) return parsed;
      const core = parsed.core;
      if (actorId === null) {
        actorId = core.actorId;
      } else if (core.actorId !== actorId) {
        return fail('actor_mismatch');
      }
      const cmdKey = JSON.stringify([core.actorId, core.commandId]);
      if (seenCmds.has(cmdKey) || seenDishes.has(core.dishUid)) {
        return fail('duplicate_receipt');
      }
      seenCmds.add(cmdKey);
      seenDishes.add(core.dishUid);
      receipts[i] = core;
    }
    return { ok: true, receipts, actorId, isArray: true };
  }
  const parsed = parseSingleReceipt(raw);
  if (!parsed.ok) return parsed;
  return { ok: true, receipts: [parsed.core], actorId: parsed.core.actorId, isArray: false };
}

function parseRawThermalRecord(raw, invalidReason) {
  const keys = inspectPlainRecord(raw);
  if (!keys || keys.length !== RAW_THERMAL_KEYS.size) return fail(invalidReason);
  for (let i = 0; i < keys.length; i += 1) {
    if (!RAW_THERMAL_KEYS.has(keys[i])) return fail(invalidReason);
  }
  const { kind, startedAtGameSec } = raw;
  if (kind !== 'warm' && kind !== 'chilled') return fail(invalidReason);
  if (!isNonNegativeFinite(startedAtGameSec)) return fail(invalidReason);
  const normalizedStart = cleanZero(startedAtGameSec);
  const durationSec = kind === 'warm' ? WARM_DURATION_SEC : CHILLED_DURATION_SEC;
  const expiresAt = normalizedStart + durationSec;
  if (!Number.isFinite(expiresAt) || expiresAt <= normalizedStart) return fail(invalidReason);
  return {
    ok: true,
    record: { kind, startedAtGameSec: normalizedStart },
    expiresAt: cleanZero(expiresAt),
  };
}

function evaluateRawThermal(parsedThermal, gameSec, ambientC, appliedAtGameSec) {
  const { record, expiresAt } = parsedThermal;
  if (appliedAtGameSec !== null && record.startedAtGameSec > appliedAtGameSec) {
    return fail('invalid_status');
  }
  if (gameSec < record.startedAtGameSec) {
    return {
      ok: true,
      kind: 'raw',
      active: false,
      expired: false,
      thermal: null,
      remainingSec: null,
      travel: false,
      actorId: null,
      worldId: null,
    };
  }
  const active = activeMealTemperature(record, gameSec);
  if (!active) {
    return {
      ok: true,
      kind: 'raw',
      active: false,
      expired: true,
      thermal: null,
      remainingSec: null,
      travel: false,
      actorId: null,
      worldId: null,
    };
  }
  const effect = mealTravelEffect(active, gameSec, ambientC);
  return {
    ok: true,
    kind: 'raw',
    active: true,
    expired: false,
    thermal: Object.freeze({ kind: active.kind, startedAtGameSec: active.startedAtGameSec }),
    remainingSec: cleanZero(Math.max(0, expiresAt - gameSec)),
    travel: effect === 'warmth' || effect === 'heat_relief' ? effect : false,
    actorId: null,
    worldId: null,
  };
}

function parseStatusInput(raw, { gameSec, authority, expectedActorId, expectedWorldId }) {
  const keys = inspectPlainRecord(raw);
  if (!keys) return fail('invalid_status');
  if (hasOwn(raw, 'ok')) return fail('invalid_status');

  const looksRaw = hasOwn(raw, 'startedAtGameSec') ||
    (hasOwn(raw, 'kind') && (raw.kind === 'warm' || raw.kind === 'chilled'));
  const looksActorStatus = hasOwn(raw, 'tags') || hasOwn(raw, 'values') ||
    hasOwn(raw, 'key') || hasOwn(raw, 'active');

  if (looksRaw && looksActorStatus) return fail('invalid_status');
  if (looksRaw) {
    if (authority === 'guest') return fail('guest_authority');
    const parsedRaw = parseRawThermalRecord(raw, 'invalid_status');
    if (!parsedRaw.ok) return parsedRaw;
    return { ok: true, shape: 'raw', rawThermal: parsedRaw, actorId: null, worldId: null };
  }
  if (!looksActorStatus) return fail('invalid_status');

  for (let i = 0; i < keys.length; i += 1) {
    if (!ACTOR_STATUS_ALLOWED_KEYS.has(keys[i])) return fail('invalid_status');
  }

  if (!hasOwn(raw, 'tags') || !hasOwn(raw, 'values')) return fail('invalid_status');
  const tagsRes = readStringList(raw.tags);
  if (!tagsRes.ok) return fail('invalid_status');
  const valuesRes = readNumericMap(raw.values);
  if (!valuesRes.ok) return fail('invalid_status');

  let statusKey = null;
  let statusActorId = null;
  let statusWorldId = null;
  if (hasOwn(raw, 'key') && raw.key !== undefined) {
    const parsedKey = parseCanonicalSubjectKey(raw.key);
    if (!parsedKey || parsedKey.kind !== 'actor') return fail('invalid_status');
    statusKey = raw.key;
    statusActorId = parsedKey.id;
    statusWorldId = parsedKey.worldId;
  } else if (authority === 'guest') {
    return fail('invalid_status');
  }

  if (hasOwn(raw, 'kind') && raw.kind !== undefined && raw.kind !== 'actor') {
    return fail('invalid_status');
  }

  if (expectedWorldId !== null && statusWorldId !== null && statusWorldId !== expectedWorldId) {
    return fail('world_mismatch');
  }
  if (expectedActorId !== null && statusActorId !== null && statusActorId !== expectedActorId) {
    return fail('actor_mismatch');
  }

  let statusGameSec = null;
  if (hasOwn(raw, 'gameSec') && raw.gameSec !== undefined) {
    if (!isNonNegativeFinite(raw.gameSec)) return fail('invalid_status');
    statusGameSec = cleanZero(raw.gameSec);
    if (statusGameSec !== gameSec) return fail('stale_status');
  }

  if (hasOwn(raw, 'active') && !isPlainArray(raw.active)) {
    return fail('invalid_status');
  }
  const hasActiveArray = hasOwn(raw, 'active');
  if (!hasActiveArray && statusKey === null) {
    return fail('invalid_status');
  }

  let hasWarmth = false;
  let hasHeatRelief = false;
  let warmthBest = null;
  let reliefBest = null;
  let sawExpiredMealThermal = false;

  if (hasActiveArray) {
    for (let i = 0; i < raw.active.length; i += 1) {
      const row = raw.active[i];
      const rowKeys = inspectPlainRecord(row);
      if (!rowKeys) return fail('invalid_status');
      for (let k = 0; k < rowKeys.length; k += 1) {
        if (!ACTIVE_ROW_ALLOWED_KEYS.has(rowKeys[k])) return fail('invalid_status');
      }
      if (!hasOwn(row, 'effectId') || !isMealId(row.effectId)) return fail('invalid_status');
      if (!hasOwn(row, 'expiresAt')) return fail('invalid_status');
      const expiresAt = row.expiresAt;
      if (expiresAt !== null && !isNonNegativeFinite(expiresAt)) return fail('invalid_status');
      if (hasOwn(row, 'stacks') && !isPositiveSafeInt(row.stacks)) return fail('invalid_status');
      if (hasOwn(row, 'unit') && row.unit !== 'gameSec' && row.unit !== 'permanent') {
        return fail('invalid_status');
      }

      if (hasOwn(row, 'targetKey') && row.targetKey !== undefined) {
        if (!isMealId(row.targetKey)) return fail('invalid_status');
        if (statusKey !== null && row.targetKey !== statusKey) return fail('invalid_status');
        const parsedTarget = parseCanonicalSubjectKey(row.targetKey);
        if (parsedTarget) {
          if (parsedTarget.kind !== 'actor') return fail('invalid_status');
          if (expectedWorldId !== null && parsedTarget.worldId !== expectedWorldId) {
            return fail('world_mismatch');
          }
          if (statusWorldId !== null && parsedTarget.worldId !== statusWorldId) {
            return fail('world_mismatch');
          }
          if (expectedActorId !== null && parsedTarget.id !== expectedActorId) {
            return fail('actor_mismatch');
          }
          if (statusActorId === null) {
            statusActorId = parsedTarget.id;
            statusWorldId = parsedTarget.worldId;
          } else if (parsedTarget.id !== statusActorId) {
            return fail('invalid_status');
          }
        }
      }

      if (hasOwn(row, 'sourceKey') && row.sourceKey !== undefined) {
        if (!isMealId(row.sourceKey)) return fail('invalid_status');
        const parsedSource = parseCanonicalSubjectKey(row.sourceKey);
        const refWorld = statusWorldId ?? expectedWorldId;
        if (parsedSource && refWorld !== null && parsedSource.worldId !== refWorld) {
          return fail('world_mismatch');
        }
      }

      let rowRemaining = null;
      if (hasOwn(row, 'remainingSec')) {
        if (row.remainingSec !== null && !isNonNegativeFinite(row.remainingSec)) {
          return fail('invalid_status');
        }
        rowRemaining = row.remainingSec === null ? null : cleanZero(row.remainingSec);
      }

      if (row.effectId !== 'actor.warmth' && row.effectId !== 'actor.heat_relief') continue;

      const normExpiry = expiresAt === null ? null : cleanZero(expiresAt);
      if (normExpiry !== null && rowRemaining !== null && statusGameSec !== null) {
        const expectedRem = Math.max(0, normExpiry - statusGameSec);
        if (rowRemaining > expectedRem + 1e-9) return fail('invalid_status');
      }

      const isExpired = (normExpiry !== null && gameSec >= normExpiry) ||
        (rowRemaining !== null && rowRemaining <= 0);
      if (isExpired) {
        sawExpiredMealThermal = true;
        continue;
      }

      const computedRem = normExpiry === null
        ? rowRemaining
        : rowRemaining === null
          ? cleanZero(normExpiry - gameSec)
          : cleanZero(Math.min(normExpiry - gameSec, rowRemaining));
      const candidate = { remainingSec: computedRem, expiresAt: normExpiry };
      if (row.effectId === 'actor.warmth') {
        hasWarmth = true;
        if (!warmthBest || (candidate.remainingSec === null && warmthBest.remainingSec !== null) ||
            (candidate.remainingSec !== null && warmthBest.remainingSec !== null &&
              candidate.remainingSec > warmthBest.remainingSec)) {
          warmthBest = candidate;
        }
      } else {
        hasHeatRelief = true;
        if (!reliefBest || (candidate.remainingSec === null && reliefBest.remainingSec !== null) ||
            (candidate.remainingSec !== null && reliefBest.remainingSec !== null &&
              candidate.remainingSec > reliefBest.remainingSec)) {
          reliefBest = candidate;
        }
      }
    }
  } else {
    hasWarmth = tagsRes.value.includes('warmth');
    hasHeatRelief = tagsRes.value.includes('heat_relief');
  }

  let travel = false;
  let thermal = null;
  let remainingSec = null;
  if (hasWarmth) {
    travel = 'warmth';
    remainingSec = warmthBest ? warmthBest.remainingSec : null;
    thermal = Object.freeze({
      kind: 'warm',
      remainingSec,
      expiresAt: warmthBest ? warmthBest.expiresAt : null,
    });
  } else if (hasHeatRelief) {
    const heatExposure = hasOwn(valuesRes.value, 'heatExposure') ? valuesRes.value.heatExposure : 0;
    travel = heatExposure > 0 ? 'heat_relief' : false;
    remainingSec = reliefBest ? reliefBest.remainingSec : null;
    thermal = Object.freeze({
      kind: 'chilled',
      remainingSec,
      expiresAt: reliefBest ? reliefBest.expiresAt : null,
    });
  }

  return {
    ok: true,
    shape: 'actor_status',
    evaluation: {
      ok: true,
      kind: 'actor_status',
      active: hasWarmth || hasHeatRelief,
      expired: !(hasWarmth || hasHeatRelief) && sawExpiredMealThermal,
      thermal,
      remainingSec,
      travel,
      actorId: statusActorId,
      worldId: statusWorldId,
    },
    actorId: statusActorId,
    worldId: statusWorldId,
  };
}

function matchBanquetCourses(receipts, courses) {
  if (!Array.isArray(courses) || courses.length !== receipts.length) return false;
  const used = new Array(courses.length).fill(false);

  function canMatch(receipt, course) {
    if (!course || typeof course !== 'object') return false;
    if (receipt.recipeId !== course.recipeId) return false;
    const expectedUid = isMealId(course.instanceId)
      ? course.instanceId
      : isMealId(course.uid)
        ? course.uid
        : null;
    if (expectedUid !== null && receipt.dishUid !== expectedUid) return false;
    return true;
  }

  function dfs(index) {
    if (index === receipts.length) return true;
    const receipt = receipts[index];
    for (let c = 0; c < courses.length; c += 1) {
      if (used[c] || !canMatch(receipt, courses[c])) continue;
      used[c] = true;
      if (dfs(index + 1)) return true;
      used[c] = false;
    }
    return false;
  }

  return dfs(0);
}

function parseActiveMealBuff(raw, { isLegacy, gameSec, legacySavedAt }) {
  const keys = inspectPlainRecord(raw);
  if (!keys) return fail('invalid_buff');

  const previewFlag = readOptionalBoolean(raw, 'preview');
  const isPreviewFlag = readOptionalBoolean(raw, 'isPreview');
  if (!previewFlag.ok || !isPreviewFlag.ok) return fail('invalid_buff');
  if (previewFlag.value === true || isPreviewFlag.value === true) {
    return fail('preview_not_committed');
  }

  const dubiousFlag = readOptionalBoolean(raw, 'isDubious');
  if (!dubiousFlag.ok || dubiousFlag.value === true) return fail('invalid_buff');

  const recipeIdRes = readOptionalString(raw, 'recipeId');
  const feastIdRes = readOptionalString(raw, 'feastId');
  if (!recipeIdRes.ok || !feastIdRes.ok) return fail('invalid_buff');
  if (recipeIdRes.value !== null && !isMealId(recipeIdRes.value)) return fail('invalid_buff');
  if (feastIdRes.value !== null && !isMealId(feastIdRes.value)) return fail('invalid_buff');
  const recipeId = recipeIdRes.value;
  const feastId = feastIdRes.value;
  if (!isLegacy && recipeId === null) return fail('invalid_buff');
  if (isLegacy && recipeId === null && feastId === null) return fail('invalid_buff');

  const actorIdRes = readOptionalString(raw, 'actorId');
  if (!actorIdRes.ok) return fail('invalid_buff');
  if (actorIdRes.value !== null && !isValidActorId(actorIdRes.value)) return fail('invalid_buff');

  const dishUidRes = readOptionalString(raw, 'dishUid');
  const instanceIdRes = readOptionalString(raw, 'instanceId');
  if (!dishUidRes.ok || !instanceIdRes.ok) return fail('invalid_buff');
  if (dishUidRes.value !== null && !isMealId(dishUidRes.value)) return fail('invalid_buff');
  if (instanceIdRes.value !== null && !isMealId(instanceIdRes.value)) return fail('invalid_buff');

  const isBanquetRes = readOptionalBoolean(raw, 'isThreeCourseBanquet');
  const isGreatRes = readOptionalBoolean(raw, 'isGreatSuccess');
  const untilLongRestRes = readOptionalBoolean(raw, 'untilLongRest');
  const isMonsterRes = readOptionalBoolean(raw, 'isMonsterCuisine');
  const isDmDishRes = readOptionalBoolean(raw, 'isDungeonMeshiDish');
  const isDmRes = readOptionalBoolean(raw, 'isDungeonMeshi');
  if (!isBanquetRes.ok || !isGreatRes.ok || !untilLongRestRes.ok ||
      !isMonsterRes.ok || !isDmDishRes.ok || !isDmRes.ok) {
    return fail('invalid_buff');
  }

  const remainingLongRestsRes = readOptionalSafeInt(raw, 'remainingLongRests');
  const remainingBattlesRes = readOptionalSafeInt(raw, 'remainingBattles');
  const durationSecRes = readOptionalNonNegativeFinite(raw, 'durationGameSeconds');
  const appliedAtRes = readOptionalNonNegativeFinite(raw, 'appliedAtGameSec');
  const expiresAtRes = readOptionalNonNegativeFinite(raw, 'expiresAtGameSec');
  const remainingSecRes = readOptionalNonNegativeFinite(raw, 'remainingGameSeconds');
  const legacyRemSecRes = readOptionalNonNegativeFinite(raw, 'remainingSeconds');
  if (!remainingLongRestsRes.ok || !remainingBattlesRes.ok || !durationSecRes.ok ||
      !appliedAtRes.ok || !expiresAtRes.ok || !remainingSecRes.ok || !legacyRemSecRes.ok) {
    return fail('invalid_buff');
  }

  let embeddedThermal = null;
  if (hasOwn(raw, 'thermalStatus') && raw.thermalStatus !== undefined && raw.thermalStatus !== null) {
    const parsedThermal = parseRawThermalRecord(raw.thermalStatus, 'invalid_buff');
    if (!parsedThermal.ok) return parsedThermal;
    embeddedThermal = parsedThermal;
  }

  // Reject any poisoned/non-plain/getter/non-finite fields anywhere inside the buff payload.
  const fullClone = cloneFrozenPlain(raw, new Set(), 0);
  if (!fullClone) return fail('invalid_buff');
  const safeBuff = fullClone.value;

  let courses = null;
  if (hasOwn(raw, 'courses') && raw.courses !== undefined && raw.courses !== null) {
    if (!isPlainArray(raw.courses)) return fail('invalid_buff');
    const safeCourses = safeBuff.courses;
    for (let i = 0; i < safeCourses.length; i += 1) {
      const c = safeCourses[i];
      if (!c || typeof c !== 'object' || Array.isArray(c) || !isMealId(c.recipeId)) {
        return fail('invalid_buff');
      }
      if (hasOwn(c, 'uid') && c.uid !== null && !isMealId(c.uid)) return fail('invalid_buff');
      if (hasOwn(c, 'instanceId') && c.instanceId !== null && !isMealId(c.instanceId)) {
        return fail('invalid_buff');
      }
    }
    courses = safeCourses;
  }

  let reactions = EMPTY_ARRAY;
  if (hasOwn(raw, 'activeCompanionReactions') &&
      raw.activeCompanionReactions !== undefined &&
      raw.activeCompanionReactions !== null) {
    if (!isPlainArray(raw.activeCompanionReactions)) return fail('invalid_buff');
    reactions = safeBuff.activeCompanionReactions;
  }

  const durationGameSeconds = durationSecRes.value;
  const appliedAtGameSec = appliedAtRes.value;
  const explicitExpiresAt = expiresAtRes.value;
  const remainingLongRests = remainingLongRestsRes.value;
  const remainingBattles = remainingBattlesRes.value;
  const untilLongRest = untilLongRestRes.value === true;

  if (appliedAtGameSec !== null && explicitExpiresAt !== null && explicitExpiresAt < appliedAtGameSec) {
    return fail('invalid_buff');
  }
  if (appliedAtGameSec !== null && gameSec < appliedAtGameSec) {
    return fail('clock_before_applied');
  }

  let effectiveExpiresAt = null;
  if (explicitExpiresAt !== null) {
    effectiveExpiresAt = explicitExpiresAt;
  } else if (appliedAtGameSec !== null && durationGameSeconds !== null) {
    const sum = appliedAtGameSec + durationGameSeconds;
    if (!Number.isFinite(sum) || (durationGameSeconds > 0 && sum <= appliedAtGameSec)) {
      return fail('invalid_buff');
    }
    effectiveExpiresAt = cleanZero(sum);
  }

  const remainingFromExpires = effectiveExpiresAt !== null
    ? cleanZero(Math.max(0, effectiveExpiresAt - gameSec))
    : null;

  const rawSavedRem = remainingSecRes.value !== null
    ? remainingSecRes.value
    : isLegacy
      ? legacyRemSecRes.value
      : null;

  if (rawSavedRem !== null && durationGameSeconds !== null && rawSavedRem > durationGameSeconds) {
    return fail('invalid_buff');
  }

  let remainingFromSaved = null;
  if (rawSavedRem !== null) {
    if (isLegacy && legacySavedAt !== null) {
      if (gameSec < legacySavedAt) return fail('clock_before_save');
      remainingFromSaved = cleanZero(Math.max(0, rawSavedRem - (gameSec - legacySavedAt)));
    } else {
      remainingFromSaved = rawSavedRem;
    }
  }

  let remainingGameSeconds = null;
  if (remainingFromExpires !== null && remainingFromSaved !== null) {
    remainingGameSeconds = cleanZero(Math.min(remainingFromExpires, remainingFromSaved));
  } else if (remainingFromExpires !== null) {
    remainingGameSeconds = remainingFromExpires;
  } else if (remainingFromSaved !== null) {
    remainingGameSeconds = remainingFromSaved;
  }

  const hasTime = remainingGameSeconds !== null || effectiveExpiresAt !== null || durationGameSeconds !== null;
  const hasLongRest = remainingLongRests !== null;
  const hasBattles = remainingBattles !== null;
  if (!hasTime && !hasLongRest && !hasBattles) {
    return fail('invalid_buff');
  }

  let expiredReason = null;
  if (remainingLongRests !== null && remainingLongRests <= 0) {
    expiredReason = 'expired_long_rest';
  } else if (!untilLongRest && remainingBattles !== null && remainingBattles <= 0) {
    expiredReason = 'expired_battles';
  } else if (effectiveExpiresAt !== null && gameSec >= effectiveExpiresAt) {
    expiredReason = 'expired_time';
  } else if (remainingGameSeconds !== null && remainingGameSeconds <= 0) {
    expiredReason = 'expired_time';
  } else if (durationGameSeconds !== null && durationGameSeconds === 0) {
    expiredReason = 'expired_time';
  }

  let effSource = null;
  for (const field of ['effects', 'buffEffects', 'combatBuff']) {
    if (!hasOwn(safeBuff, field) || safeBuff[field] === null) continue;
    if (typeof safeBuff[field] !== 'object' || Array.isArray(safeBuff[field])) {
      return fail('invalid_buff');
    }
    effSource = safeBuff[field];
    break;
  }

  let hasCombatData = false;
  if (effSource !== null) {
    const effKeys = Object.keys(effSource);
    for (let i = 0; i < effKeys.length; i += 1) {
      if (INLINE_COMBAT_KEYS.has(effKeys[i])) {
        hasCombatData = true;
        break;
      }
    }
  } else {
    const safeKeys = Object.keys(safeBuff);
    for (let i = 0; i < safeKeys.length; i += 1) {
      if (INLINE_COMBAT_KEYS.has(safeKeys[i])) {
        hasCombatData = true;
        break;
      }
    }
  }

  const eff = effSource ?? safeBuff;
  const numFields = {};
  for (let i = 0; i < NUMERIC_EFFECT_NAMES.length; i += 1) {
    const name = NUMERIC_EFFECT_NAMES[i];
    const parsedNum = readOptionalFiniteNumber(eff, name);
    if (!parsedNum.ok) return fail('invalid_buff');
    numFields[name] = parsedNum.value;
  }

  const concAdvRes = readOptionalBoolean(eff, 'concentrationAdvantage');
  const effMonsterRes = readOptionalBoolean(eff, 'isMonsterCuisine');
  const meleeDiceRes = readOptionalString(eff, 'meleeDamageDice');
  const effUtensilRes = readOptionalString(eff, 'utensilId');
  const buffUtensilRes = readOptionalString(raw, 'utensilId');
  const saveBonusesRes = readNumericMap(hasOwn(eff, 'saveBonuses') ? eff.saveBonuses : undefined);
  const skillBonusesRes = readNumericMap(hasOwn(eff, 'skillBonuses') ? eff.skillBonuses : undefined);
  const resistancesRes = readStringList(hasOwn(eff, 'resistances') ? eff.resistances : undefined);
  if (!concAdvRes.ok || !effMonsterRes.ok || !meleeDiceRes.ok ||
      !effUtensilRes.ok || !buffUtensilRes.ok ||
      !saveBonusesRes.ok || !skillBonusesRes.ok || !resistancesRes.ok) {
    return fail('invalid_buff');
  }
  if (meleeDiceRes.value !== null && !isMealId(meleeDiceRes.value)) return fail('invalid_buff');
  if (effUtensilRes.value !== null && !isMealId(effUtensilRes.value)) return fail('invalid_buff');
  if (buffUtensilRes.value !== null && !isMealId(buffUtensilRes.value)) return fail('invalid_buff');

  const dishNameRes = readOptionalString(safeBuff, 'dishName');
  const displayNameRes = readOptionalString(safeBuff, 'displayName');
  const nameZhRes = readOptionalString(safeBuff, 'nameZh');
  const nameRes = readOptionalString(safeBuff, 'name');
  const summaryZhRes = readOptionalString(safeBuff, 'buffSummaryZh');
  const summaryRes = readOptionalString(safeBuff, 'summary');
  const categoryRes = readOptionalString(safeBuff, 'category');
  const subCategoryRes = readOptionalString(safeBuff, 'subCategory');
  const iconRes = readOptionalString(safeBuff, 'icon');
  const qualityTierRes = readOptionalString(safeBuff, 'qualityTier');
  if (!dishNameRes.ok || !displayNameRes.ok || !nameZhRes.ok || !nameRes.ok ||
      !summaryZhRes.ok || !summaryRes.ok || !categoryRes.ok || !subCategoryRes.ok ||
      !iconRes.ok || !qualityTierRes.ok) {
    return fail('invalid_buff');
  }

  const displayName = firstNonEmptyString([
    dishNameRes.value,
    displayNameRes.value,
    nameZhRes.value,
    nameRes.value,
  ]) ?? DEFAULT_MEAL_NAME;

  const summary = summaryZhRes.value ?? summaryRes.value ?? '';
  const category = firstNonEmptyString([categoryRes.value]);
  const subCategory = firstNonEmptyString([subCategoryRes.value]);
  const icon = firstNonEmptyString([iconRes.value]);
  const qualityTier = firstNonEmptyString([qualityTierRes.value]);
  const utensilId = buffUtensilRes.value ?? effUtensilRes.value ?? null;
  const isGreatSuccess = isGreatRes.value === true;
  const isThreeCourseBanquet = isBanquetRes.value === true;

  let combat = null;
  if (hasCombatData) {
    const baseCritChancePct = numFields.critChancePct ?? 0;
    const companionLinkCritBonusPct = numFields.companionLinkCritBonusPct ?? 0;
    const critChancePct = baseCritChancePct + companionLinkCritBonusPct;
    const attackBonus = numFields.allAttackBonus ?? numFields.attackBonus ?? 0;
    const damageBonus = numFields.weaponDamageFlat ??
      numFields.meleeDamageFlatAvg ??
      numFields.meleeDamageBonus ??
      numFields.damageBonus ??
      0;
    const rangedAttackBonus = attackBonus + (numFields.rangedAttackBonus ?? 0);
    const spellAttackBonus = numFields.spellAttackBonus ?? numFields.allAttackBonus ?? numFields.attackBonus ?? 0;
    const spellDcBonus = numFields.spellSaveDcBonus ?? numFields.spellDcBonus ?? 0;
    const concentrationSaveBonus = concAdvRes.value === true ? 5 : (numFields.concentrationSaveBonus ?? 0);
    const saveBonuses = saveBonusesRes.value;
    const bestSubSave = Math.max(
      0,
      hasOwn(saveBonuses, 'con') ? saveBonuses.con : 0,
      hasOwn(saveBonuses, 'dex') ? saveBonuses.dex : 0,
      hasOwn(saveBonuses, 'wis') ? saveBonuses.wis : 0
    );
    const saveBonus = numFields.allSaveBonus ?? numFields.conSaveBonus ?? numFields.saveBonus ?? bestSubSave;
    const poiseBreakPct = numFields.poiseBreakPct ?? 0;
    const poiseDamageBonus = numFields.poiseDamageBonus !== null
      ? numFields.poiseDamageBonus
      : poiseBreakPct > 0
        ? Math.max(3, Math.round(poiseBreakPct * 0.25))
        : isGreatSuccess
          ? 4
          : 2;

    if (!Number.isFinite(critChancePct) || !Number.isFinite(rangedAttackBonus) ||
        !Number.isFinite(poiseDamageBonus) || !Number.isFinite(bestSubSave)) {
      return fail('invalid_buff');
    }

    const combatObj = {
      id: recipeId ?? feastId ?? 'meal_active',
      recipeId,
      name: displayName,
      utensilId,
      tempHp: numFields.tempHp ?? 0,
      attackBonus,
      damageBonus,
      rangedAttackBonus: cleanZero(rangedAttackBonus),
      critChancePct: cleanZero(critChancePct),
      baseCritChancePct,
      companionLinkCritBonusPct,
      poiseBreakPct,
      spellAttackBonus,
      spellDcBonus,
      concentrationSaveBonus,
      saveBonus,
      acBonus: numFields.acBonus ?? 0,
      moveSpeedBonus: numFields.moveSpeedMeters ?? numFields.moveSpeedBonus ?? 0,
      initiativeBonus: numFields.initiativeBonus ?? 0,
      poiseDamageBonus: cleanZero(poiseDamageBonus),
      meleeDamageDice: meleeDiceRes.value,
      postCombatRegenHp: numFields.postCombatRegenHp ?? 0,
      allAbilityCheckBonus: numFields.allAbilityCheckBonus ?? 0,
      ecologicalWeaknessDamagePct: numFields.ecologicalWeaknessDamagePct ?? 0,
      isMonsterCuisine: effMonsterRes.value === true || isMonsterRes.value === true ||
        isDmDishRes.value === true || isDmRes.value === true,
      isGreatSuccess,
      isThreeCourseBanquet,
      untilLongRest,
      remainingBattles,
      remainingLongRests,
      saveBonuses,
      skillBonuses: skillBonusesRes.value,
      resistances: resistancesRes.value,
      activeCompanionReactions: reactions,
    };
    if (numFields.durationTurns !== null) {
      combatObj.durationTurns = numFields.durationTurns;
    }
    if (numFields.anglingBonus !== null && numFields.anglingBonus !== 0) {
      combatObj.anglingBonus = numFields.anglingBonus;
    }
    combat = Object.freeze(combatObj);
  }

  return {
    ok: true,
    recipeId,
    feastId,
    actorId: actorIdRes.value,
    dishUid: dishUidRes.value,
    instanceId: instanceIdRes.value,
    displayName,
    summary,
    utensilId,
    category,
    subCategory,
    icon,
    qualityTier,
    isGreatSuccess,
    isThreeCourseBanquet,
    untilLongRest,
    remainingBattles,
    remainingLongRests,
    durationGameSeconds,
    remainingGameSeconds,
    appliedAtGameSec,
    expiresAtGameSec: effectiveExpiresAt,
    embeddedThermal,
    courses,
    saveBonuses: saveBonusesRes.value,
    skillBonuses: skillBonusesRes.value,
    activeCompanionReactions: reactions,
    combat,
    expiredReason,
  };
}

function firstNonEmptyString(values) {
  for (let i = 0; i < values.length; i += 1) {
    const v = values[i];
    if (typeof v === 'string' && v.trim().length > 0) return v.trim();
  }
  return null;
}

function reconcileReceiptsWithBuff(receiptInfo, buff) {
  const { receipts } = receiptInfo;
  if (buff.actorId !== null && buff.actorId !== receiptInfo.actorId) {
    return fail('actor_mismatch');
  }
  if (buff.isThreeCourseBanquet) {
    if (receipts.length === 1) {
      if (receipts[0].recipeId !== buff.recipeId) return fail('recipe_mismatch');
      const expectedUid = buff.instanceId ?? buff.dishUid;
      if (expectedUid !== null && receipts[0].dishUid !== expectedUid) return fail('dish_mismatch');
      return { ok: true };
    }
    if (!buff.courses) return fail('invalid_buff');
    if (!matchBanquetCourses(receipts, buff.courses)) return fail('receipt_mismatch');
    return { ok: true };
  }
  if (receipts.length !== 1) return fail('receipt_mismatch');
  const receipt = receipts[0];
  if (receipt.recipeId !== buff.recipeId) return fail('recipe_mismatch');
  const expectedUid = buff.instanceId ?? buff.dishUid;
  if (expectedUid !== null && receipt.dishUid !== expectedUid) return fail('dish_mismatch');
  return { ok: true };
}

function buildHud({ mode, buff, ownerActorId, primaryReceipt, thermalEval }) {
  return Object.freeze({
    active: true,
    source: mode,
    isLegacy: mode === 'legacy',
    actorId: ownerActorId,
    recipeId: buff.recipeId,
    feastId: buff.feastId,
    dishUid: mode === 'committed'
      ? (primaryReceipt?.dishUid ?? buff.instanceId ?? buff.dishUid ?? null)
      : (buff.instanceId ?? buff.dishUid ?? null),
    dishName: buff.displayName,
    name: buff.displayName,
    buffSummaryZh: buff.summary,
    utensilId: buff.utensilId,
    returnItemId: mode === 'committed' ? (primaryReceipt?.returnItemId ?? null) : null,
    category: buff.category,
    subCategory: buff.subCategory,
    icon: buff.icon,
    qualityTier: buff.qualityTier,
    isGreatSuccess: buff.isGreatSuccess,
    isThreeCourseBanquet: buff.isThreeCourseBanquet,
    untilLongRest: buff.untilLongRest,
    remainingBattles: buff.remainingBattles,
    remainingLongRests: buff.remainingLongRests,
    durationGameSeconds: buff.durationGameSeconds,
    remainingGameSeconds: buff.remainingGameSeconds,
    appliedAtGameSec: buff.appliedAtGameSec,
    expiresAtGameSec: buff.expiresAtGameSec,
    thermalStatus: thermalEval.thermal,
    thermalRemainingSec: thermalEval.remainingSec,
    travelEffect: thermalEval.travel,
    saveBonuses: buff.saveBonuses,
    skillBonuses: buff.skillBonuses,
    activeCompanionReactions: buff.activeCompanionReactions,
    courses: buff.courses,
  });
}

const EMPTY_THERMAL = Object.freeze({
  ok: true,
  kind: 'none',
  active: false,
  expired: false,
  thermal: null,
  remainingSec: null,
  travel: false,
  actorId: null,
  worldId: null,
});

/**
 * Projects a single, read-only meal effect view `{ source, reason, combat, travel, hud }`
 * from verified serving receipts, saved/active meal buff data, same-frame thermal status,
 * current world clock second, session authority, and explicit legacy load eligibility.
 *
 * @param {{
 *   receipt?: unknown,
 *   activeMealBuff?: unknown,
 *   status?: unknown,
 *   gameSec: number,
 *   authority: 'solo' | 'host' | 'guest',
 *   legacy?: boolean | {
 *     eligible: boolean,
 *     noReceipt?: boolean,
 *     actorId?: string | null,
 *     savedAtGameSec?: number | null,
 *     source?: string | null,
 *     saveVersion?: number | null,
 *   } | null,
 *   actorId?: string | null,
 *   worldId?: string | null,
 *   ambientC?: number | null,
 *   preview?: boolean,
 * }} input
 * @returns {Readonly<{
 *   source: 'committed' | 'legacy' | 'expired' | 'invalid' | 'none',
 *   reason: string | null,
 *   combat: Readonly<Record<string, unknown>> | null,
 *   travel: 'warmth' | 'heat_relief' | false,
 *   hud: Readonly<Record<string, unknown>> | null,
 * }>}
 */
export function projectMealEffects(input) {
  const inputKeys = inspectPlainRecord(input);
  if (!inputKeys) return invalidResult('invalid_input');
  for (let i = 0; i < inputKeys.length; i += 1) {
    if (!INPUT_ALLOWED_KEYS.has(inputKeys[i])) return invalidResult('unknown_field');
  }

  if (!hasOwn(input, 'gameSec') || !isNonNegativeFinite(input.gameSec)) {
    return invalidResult('invalid_game_sec');
  }
  const gameSec = cleanZero(input.gameSec);

  if (!hasOwn(input, 'authority') || typeof input.authority !== 'string' ||
      !VALID_AUTHORITIES.has(input.authority)) {
    return invalidResult('invalid_authority');
  }
  const authority = input.authority;

  if (hasOwn(input, 'preview') && input.preview !== undefined) {
    if (typeof input.preview !== 'boolean') return invalidResult('invalid_input');
    if (input.preview === true) return invalidResult('preview_not_committed');
  }

  let requestedActorId = null;
  if (hasOwn(input, 'actorId') && input.actorId !== undefined && input.actorId !== null) {
    if (!isValidActorId(input.actorId)) return invalidResult('invalid_actor_id');
    requestedActorId = input.actorId;
  }

  let requestedWorldId = null;
  if (hasOwn(input, 'worldId') && input.worldId !== undefined && input.worldId !== null) {
    if (!isValidWorldId(input.worldId)) return invalidResult('invalid_world_id');
    requestedWorldId = input.worldId;
  }

  let ambientC;
  if (hasOwn(input, 'ambientC') && input.ambientC !== undefined && input.ambientC !== null) {
    if (typeof input.ambientC !== 'number' || !Number.isFinite(input.ambientC)) {
      return invalidResult('invalid_ambient_c');
    }
    ambientC = cleanZero(input.ambientC);
  }

  const legacyInfo = parseLegacy(hasOwn(input, 'legacy') ? input.legacy : undefined);
  if (!legacyInfo.ok) return invalidResult(legacyInfo.reason);

  const hasReceipt = hasOwn(input, 'receipt') && input.receipt !== undefined && input.receipt !== null;
  const hasBuff = hasOwn(input, 'activeMealBuff') &&
    input.activeMealBuff !== undefined &&
    input.activeMealBuff !== null;
  const statusPresent = hasOwn(input, 'status') && input.status !== undefined;
  const hasStatus = statusPresent && input.status !== null;

  if (authority === 'guest') {
    if (legacyInfo.eligible) return invalidResult('legacy_requires_solo');
    if (hasReceipt || hasBuff) return invalidResult('guest_authority');
    if (!hasStatus) return NONE_RESULT;
    const parsedStatus = parseStatusInput(input.status, {
      gameSec,
      authority,
      expectedActorId: requestedActorId,
      expectedWorldId: requestedWorldId,
    });
    if (!parsedStatus.ok) return invalidResult(parsedStatus.reason);
    const ev = parsedStatus.evaluation;
    if (ev.active) return makeResult('committed', null, null, ev.travel, null);
    if (ev.expired) return expiredResult('expired_thermal');
    return NONE_RESULT;
  }

  // Receipt branch: a present receipt (valid or invalid) is never downgraded to legacy.
  if (hasReceipt) {
    const receiptInfo = parseReceiptInput(input.receipt);
    if (!receiptInfo.ok) return invalidResult(receiptInfo.reason);

    if (requestedActorId !== null && requestedActorId !== receiptInfo.actorId) {
      return invalidResult('actor_mismatch');
    }

    let buff = null;
    if (hasBuff) {
      buff = parseActiveMealBuff(input.activeMealBuff, {
        isLegacy: false,
        gameSec,
        legacySavedAt: null,
      });
      if (!buff.ok) return invalidResult(buff.reason);
      const match = reconcileReceiptsWithBuff(receiptInfo, buff);
      if (!match.ok) return invalidResult(match.reason);
    }

    let thermalEval = EMPTY_THERMAL;
    if (hasStatus) {
      const parsedStatus = parseStatusInput(input.status, {
        gameSec,
        authority,
        expectedActorId: receiptInfo.actorId,
        expectedWorldId: requestedWorldId,
      });
      if (!parsedStatus.ok) return invalidResult(parsedStatus.reason);
      if (parsedStatus.shape === 'raw') {
        const appliedAt = buff ? buff.appliedAtGameSec : null;
        thermalEval = evaluateRawThermal(parsedStatus.rawThermal, gameSec, ambientC, appliedAt);
        if (!thermalEval.ok) return invalidResult(thermalEval.reason);
      } else {
        thermalEval = parsedStatus.evaluation;
      }
    }

    if (buff === null) {
      if (thermalEval.active) {
        return makeResult('committed', null, null, thermalEval.travel, null);
      }
      if (thermalEval.expired) {
        return expiredResult('expired_thermal');
      }
      return NONE_RESULT;
    }

    if (buff.expiredReason !== null) {
      // Raw dish thermal lifetimes end with the buff; canonical actor-side
      // StatusEffects rows follow their own independent world-clock expiry.
      if (thermalEval.kind === 'actor_status' && thermalEval.active) {
        return makeResult('committed', null, null, thermalEval.travel, null);
      }
      return expiredResult(buff.expiredReason);
    }

    const primaryReceipt = receiptInfo.receipts.length === 1 ? receiptInfo.receipts[0] : null;
    const hud = buildHud({
      mode: 'committed',
      buff,
      ownerActorId: receiptInfo.actorId,
      primaryReceipt,
      thermalEval,
    });
    return makeResult('committed', null, buff.combat, thermalEval.travel, hud);
  }

  // No receipt: explicit legacy local save branch (solo only).
  if (legacyInfo.eligible) {
    if (authority !== 'solo') return invalidResult('legacy_requires_solo');

    if (requestedActorId !== null && legacyInfo.actorId !== null &&
        requestedActorId !== legacyInfo.actorId) {
      return invalidResult('actor_mismatch');
    }

    if (!hasBuff) {
      if (!hasStatus) return NONE_RESULT;
      const parsedStatus = parseStatusInput(input.status, {
        gameSec,
        authority,
        expectedActorId: requestedActorId ?? legacyInfo.actorId,
        expectedWorldId: requestedWorldId,
      });
      if (!parsedStatus.ok) return invalidResult(parsedStatus.reason);
      if (parsedStatus.shape === 'raw') {
        return invalidResult('missing_proof');
      }
      const ev = parsedStatus.evaluation;
      if (ev.active) return makeResult('committed', null, null, ev.travel, null);
      if (ev.expired) return expiredResult('expired_thermal');
      return NONE_RESULT;
    }

    const buff = parseActiveMealBuff(input.activeMealBuff, {
      isLegacy: true,
      gameSec,
      legacySavedAt: legacyInfo.savedAtGameSec,
    });
    if (!buff.ok) return invalidResult(buff.reason);

    const expectedActor = legacyInfo.actorId ?? buff.actorId ?? requestedActorId;
    if (legacyInfo.actorId !== null && buff.actorId !== null && legacyInfo.actorId !== buff.actorId) {
      return invalidResult('actor_mismatch');
    }
    if (requestedActorId !== null && buff.actorId !== null && requestedActorId !== buff.actorId) {
      return invalidResult('actor_mismatch');
    }

    let thermalEval = EMPTY_THERMAL;
    if (hasStatus) {
      const parsedStatus = parseStatusInput(input.status, {
        gameSec,
        authority,
        expectedActorId: expectedActor,
        expectedWorldId: requestedWorldId,
      });
      if (!parsedStatus.ok) return invalidResult(parsedStatus.reason);
      if (parsedStatus.shape === 'raw') {
        thermalEval = evaluateRawThermal(parsedStatus.rawThermal, gameSec, ambientC, buff.appliedAtGameSec);
        if (!thermalEval.ok) return invalidResult(thermalEval.reason);
      } else {
        thermalEval = parsedStatus.evaluation;
      }
    } else if (!statusPresent && buff.embeddedThermal !== null) {
      // Only when `status` is omitted (not explicitly `null`) in a verified legacy
      // solo save may the saved embedded thermal record be projected.
      thermalEval = evaluateRawThermal(buff.embeddedThermal, gameSec, ambientC, buff.appliedAtGameSec);
      if (!thermalEval.ok) return invalidResult(thermalEval.reason);
    }

    if (buff.expiredReason !== null) {
      if (thermalEval.kind === 'actor_status' && thermalEval.active) {
        return makeResult('committed', null, null, thermalEval.travel, null);
      }
      return expiredResult(buff.expiredReason);
    }

    const hud = buildHud({
      mode: 'legacy',
      buff,
      ownerActorId: expectedActor ?? null,
      primaryReceipt: null,
      thermalEval,
    });
    return makeResult('legacy', null, buff.combat, thermalEval.travel, hud);
  }

  // No receipt and no legacy eligibility: reject unverified buffs or raw dish thermal records.
  if (hasBuff) return invalidResult('missing_proof');
  if (!hasStatus) return NONE_RESULT;

  const parsedStatus = parseStatusInput(input.status, {
    gameSec,
    authority,
    expectedActorId: requestedActorId,
    expectedWorldId: requestedWorldId,
  });
  if (!parsedStatus.ok) return invalidResult(parsedStatus.reason);
  if (parsedStatus.shape === 'raw') {
    return invalidResult('missing_proof');
  }
  const ev = parsedStatus.evaluation;
  if (ev.active) return makeResult('committed', null, null, ev.travel, null);
  if (ev.expired) return expiredResult('expired_thermal');
  return NONE_RESULT;
}
