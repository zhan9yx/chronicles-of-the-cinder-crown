/**
 * @file src/domain/dining/MealEffects.js
 * Separates dish temperature state (food.warm / food.chilled) from eater-side
 * thermal benefits (actor.warmth / actor.heat_relief) using the canonical
 * Turn 18 WorldContext (A) and StatusEffects (B) contracts.
 *
 * - Owns zero mutable state and zero extra clocks.
 * - Legacy/cold dishes with null or undefined thermal status project to [].
 * - Emits meal.consumed facts only from verifiable, successful, first-commit
 *   domain serving receipts on solo/host authority.
 */

import { parseIdentityId } from '../../core/IdentityIds.js';
import { compileStatuses } from '../world/StatusEffects.js';
import { worldFact } from '../world/WorldContext.js';
import { isMealId } from './MealBinding.js';
import { foodThermalEffects, mealThermalProfile } from './ThermalStatus.js';

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const AUTHORITATIVE_MODES = new Set(['solo', 'host']);
const ALL_AUTHORITIES = new Set(['solo', 'host', 'guest']);
const SUBJECT_KEYS = ['key', 'kind', 'tags', 'values'];
const STATUS_KEYS = ['kind', 'startedAtGameSec'];
const RECEIPT_KEYS = [
  'actorId',
  'commandId',
  'dishUid',
  'recipeId',
  'tableId',
  'remaining',
  'revision',
  'returnItemId',
];
const CONTEXT_KEYS = new Set(['frame', 'food', 'actor', 'actorId', 'status']);
const FACT_KEYS = ['eventId', 'type', 'actorId', 'sourceKey', 'targetKey', 'gameSec', 'payload'];
const RULE_KEYS = ['effectId', 'durationSec'];

const KIND_TO_EFFECT = Object.freeze({ warm: 'food.warm', chilled: 'food.chilled' });
const EFFECT_TO_KIND = Object.freeze({ 'food.warm': 'warm', 'food.chilled': 'chilled' });
const WARM_PROFILE = mealThermalProfile({ category: 'hearth_stew' });
const CHILLED_PROFILE = mealThermalProfile({ id: 'dm_recipe_07_chilled_slime_jelly_honey_nectar' });

const EMPTY_ROWS = Object.freeze([]);
const EMPTY_EDITS = Object.freeze([]);

const DEFAULT_CONSUMPTION_RULES = Object.freeze({
  warm: Object.freeze({ effectId: 'actor.warmth', durationSec: WARM_PROFILE.durationSec }),
  chilled: Object.freeze({ effectId: 'actor.heat_relief', durationSec: CHILLED_PROFILE.durationSec }),
});

/**
 * Canonical status effect definitions for meal temperature and eater comfort.
 * Intentionally excludes V10 combat/nutrition stat fields owned by CookingSystemV10
 * so coldExposure and heatExposure modifiers never stack with legacy meal bonuses.
 */
export const mealEffects = Object.freeze([
  ...foodThermalEffects,
  Object.freeze({
    id: 'actor.warmth',
    targets: Object.freeze(['actor']),
    unit: 'gameSec',
    policy: 'refresh',
    maxStacks: 1,
    modifiers: Object.freeze([
      Object.freeze({ field: 'coldExposure', op: 'mul', value: 0.5 }),
    ]),
    tags: Object.freeze(['warmth']),
  }),
  Object.freeze({
    id: 'actor.heat_relief',
    targets: Object.freeze(['actor']),
    unit: 'gameSec',
    policy: 'refresh',
    maxStacks: 1,
    modifiers: Object.freeze([
      Object.freeze({ field: 'heatExposure', op: 'mul', value: 0.5 }),
    ]),
    tags: Object.freeze(['heat_relief']),
  }),
]);

const compiledFoodStatuses = compileStatuses(foodThermalEffects);

function hasOwn(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

function fail(reason) {
  return Object.freeze({ ok: false, reason });
}

function isNonNegativeFinite(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function isNonNegativeSafeInt(value) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function isPositiveSafeInt(value) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 1;
}

function isValidWorldId(value) {
  if (!isMealId(value)) return false;
  const parsed = parseIdentityId(value);
  return !parsed.valid || parsed.kind === 'world';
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

function hasExactKeys(keys, expected) {
  if (keys.length !== expected.length) return false;
  const keySet = new Set(keys);
  for (let i = 0; i < expected.length; i += 1) {
    if (!keySet.has(expected[i])) return false;
  }
  return true;
}

function isPureJson(value, seen) {
  if (value === null) return true;
  const type = typeof value;
  if (type === 'string' || type === 'boolean') return true;
  if (type === 'number') return Number.isFinite(value);
  if (type !== 'object' || seen.has(value)) return false;
  seen.add(value);
  try {
    if (Array.isArray(value)) {
      if (!isPlainArray(value)) return false;
      for (let i = 0; i < value.length; i += 1) {
        if (!isPureJson(value[i], seen)) return false;
      }
      return true;
    }
    const keys = inspectPlainRecord(value);
    if (!keys) return false;
    for (let i = 0; i < keys.length; i += 1) {
      if (!isPureJson(value[keys[i]], seen)) return false;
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
  if (!isValidWorldId(worldId) || !isMealId(kind) || !isMealId(id)) return null;
  if (JSON.stringify(parts) !== raw) return null;
  return { worldId, kind, id };
}

function parseSubject(raw) {
  const keys = inspectPlainRecord(raw);
  if (!keys || !hasExactKeys(keys, SUBJECT_KEYS)) return null;
  const { key, kind, tags, values } = raw;
  const parsedKey = parseCanonicalSubjectKey(key);
  if (!parsedKey || parsedKey.kind !== kind) return null;
  if (!isPlainArray(tags)) return null;
  for (let i = 0; i < tags.length; i += 1) {
    if (!isMealId(tags[i])) return null;
  }
  const valueKeys = inspectPlainRecord(values);
  if (!valueKeys) return null;
  for (let i = 0; i < valueKeys.length; i += 1) {
    const k = valueKeys[i];
    if (!isMealId(k) || hasOwn(Object.prototype, k)) return null;
    const v = values[k];
    if (typeof v !== 'number' || !Number.isFinite(v)) return null;
  }
  return {
    subject: raw,
    worldId: parsedKey.worldId,
    kind: parsedKey.kind,
    id: parsedKey.id,
  };
}

function parseFrame(raw, requireAuthority) {
  if (!isPureJson(raw, new Set()) || raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
    return fail('invalid_frame');
  }
  if (!hasOwn(raw, 'gameSec') || !isNonNegativeFinite(raw.gameSec)) {
    return fail('invalid_frame');
  }
  if (hasOwn(raw, 'paused') && typeof raw.paused !== 'boolean') {
    return fail('invalid_frame');
  }
  let worldId = null;
  if (hasOwn(raw, 'worldId')) {
    if (!isValidWorldId(raw.worldId)) return fail('invalid_frame');
    worldId = raw.worldId;
  } else if (requireAuthority) {
    return fail('invalid_frame');
  }
  let authority = null;
  if (hasOwn(raw, 'authority')) {
    if (typeof raw.authority !== 'string' || !ALL_AUTHORITIES.has(raw.authority)) {
      return fail('invalid_frame');
    }
    authority = raw.authority;
    if (requireAuthority && !AUTHORITATIVE_MODES.has(authority)) {
      return fail('guest_authority');
    }
  } else if (requireAuthority) {
    return fail('invalid_frame');
  }
  return {
    ok: true,
    frame: raw,
    worldId,
    authority,
    gameSec: raw.gameSec === 0 ? 0 : raw.gameSec,
  };
}

function parseCoreReceipt(raw) {
  const keys = inspectPlainRecord(raw);
  if (!keys || !hasExactKeys(keys, RECEIPT_KEYS)) return null;
  const { actorId, commandId, dishUid, recipeId, tableId, remaining, revision, returnItemId } = raw;
  if (!isMealId(actorId) || !isMealId(commandId) || !isMealId(dishUid) || !isMealId(recipeId)) {
    return null;
  }
  const parsedDishId = parseIdentityId(dishUid);
  if (parsedDishId.valid && parsedDishId.kind !== 'instance') return null;
  if (tableId !== null && !isMealId(tableId)) return null;
  if (!isNonNegativeSafeInt(remaining) || !isPositiveSafeInt(revision)) return null;
  if (returnItemId !== null && !isMealId(returnItemId)) return null;
  return { actorId, commandId, dishUid, recipeId, tableId, remaining, revision, returnItemId };
}

/**
 * Validates that a value matches the exact 8-field frozen domain serving receipt
 * produced by ServingTransfer.recordServing (with tableId string or null).
 */
export function validServingReceipt(receipt) {
  return parseCoreReceipt(receipt) !== null;
}

function extractVerifiedReceipt(raw) {
  const keys = inspectPlainRecord(raw);
  if (!keys) return fail('invalid_receipt');
  if (hasOwn(raw, 'ok')) {
    if (raw.ok !== true) return fail('unsuccessful_receipt');
    if (hasOwn(raw, 'idempotentReplay')) {
      if (raw.idempotentReplay === true) return fail('idempotent_replay');
      if (raw.idempotentReplay !== false) return fail('invalid_receipt');
    }
    if (hasOwn(raw, 'receipt')) {
      const core = parseCoreReceipt(raw.receipt);
      return core ? { ok: true, core } : fail('invalid_receipt');
    }
    const stripped = {};
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i];
      if (k === 'ok' || k === 'idempotentReplay') continue;
      stripped[k] = raw[k];
    }
    const core = parseCoreReceipt(stripped);
    return core ? { ok: true, core } : fail('invalid_receipt');
  }
  if (hasOwn(raw, 'idempotentReplay')) {
    return raw.idempotentReplay === true ? fail('idempotent_replay') : fail('invalid_receipt');
  }
  const core = parseCoreReceipt(raw);
  return core ? { ok: true, core } : fail('invalid_receipt');
}

function parseConsumptionRules(rawRules) {
  if (rawRules === undefined) return { ok: true, rules: DEFAULT_CONSUMPTION_RULES };
  const keys = inspectPlainRecord(rawRules);
  if (!keys) return fail('invalid_rules');
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    const temp = keys[i];
    if (temp !== 'warm' && temp !== 'chilled') return fail('invalid_rules');
    const rule = rawRules[temp];
    if (rule === null) {
      out[temp] = null;
      continue;
    }
    const rKeys = inspectPlainRecord(rule);
    if (!rKeys || !hasExactKeys(rKeys, RULE_KEYS)) return fail('invalid_rules');
    if (!isMealId(rule.effectId)) return fail('invalid_rules');
    if (typeof rule.durationSec !== 'number' || !Number.isFinite(rule.durationSec) || rule.durationSec <= 0) {
      return fail('invalid_rules');
    }
    out[temp] = { effectId: rule.effectId, durationSec: rule.durationSec };
  }
  return { ok: true, rules: out };
}

/**
 * Projects a food item's single thermal evidence record `{ kind, startedAtGameSec }`
 * into a frozen StatusEffects (B) row array at `frame`. Returns `[]` for cold/legacy
 * dishes with `null`/`undefined` status and for expired or not-yet-active statuses.
 */
export function mealRows(foodSubject, status, frame) {
  const parsedFood = parseSubject(foodSubject);
  if (!parsedFood) return fail('invalid_subject');
  if (parsedFood.kind !== 'item') return fail('invalid_target_kind');
  const parsedFrame = parseFrame(frame, false);
  if (!parsedFrame.ok) return parsedFrame;
  if (parsedFrame.worldId !== null && parsedFrame.worldId !== parsedFood.worldId) {
    return fail('cross_world_identity');
  }
  if (status === null || status === undefined) return EMPTY_ROWS;

  const statusKeys = inspectPlainRecord(status);
  if (!statusKeys || !hasExactKeys(statusKeys, STATUS_KEYS)) return fail('invalid_status');
  const { kind, startedAtGameSec } = status;
  if (typeof kind !== 'string' || !hasOwn(KIND_TO_EFFECT, kind)) return fail('invalid_status');
  if (!isNonNegativeFinite(startedAtGameSec)) return fail('invalid_status');
  const startSec = startedAtGameSec === 0 ? 0 : startedAtGameSec;
  if (parsedFrame.gameSec < startSec) return EMPTY_ROWS;

  const durationSec = kind === 'warm' ? WARM_PROFILE.durationSec : CHILLED_PROFILE.durationSec;
  const expiresAt = startSec + durationSec;
  if (!Number.isFinite(expiresAt)) return fail('invalid_status');

  const row = Object.freeze({
    targetKey: parsedFood.subject.key,
    effectId: KIND_TO_EFFECT[kind],
    sourceKey: parsedFood.subject.key,
    stacks: 1,
    expiresAt,
  });
  const projection = compiledFoodStatuses.query(parsedFood.subject, [row], parsedFrame.frame);
  if (projection?.ok === false) return projection;
  return projection.active.length > 0 ? Object.freeze([row]) : EMPTY_ROWS;
}

/**
 * Builds an authoritative frozen `meal.consumed` worldFact (A) from a verifiable,
 * successful, first-commit domain serving receipt and context `{ frame, food, actor,
 * actorId, status? }`. Rejects failed receipts, replays, guest authority, and any
 * identity mismatch between receipt and context.
 */
export function servingFact(receipt, context) {
  const extracted = extractVerifiedReceipt(receipt);
  if (!extracted.ok) return extracted;
  const { core } = extracted;
  if (core.dishUid === core.recipeId) return fail('asset_id_not_instance_id');

  const ctxKeys = inspectPlainRecord(context);
  if (!ctxKeys) return fail('invalid_context');
  for (let i = 0; i < ctxKeys.length; i += 1) {
    if (!CONTEXT_KEYS.has(ctxKeys[i])) return fail('unknown_context_field');
  }
  if (!hasOwn(context, 'frame') || !hasOwn(context, 'food') ||
      !hasOwn(context, 'actor') || !hasOwn(context, 'actorId')) {
    return fail('invalid_context');
  }

  const parsedFrame = parseFrame(context.frame, true);
  if (!parsedFrame.ok) return parsedFrame;
  const parsedFood = parseSubject(context.food);
  if (!parsedFood || parsedFood.kind !== 'item') return fail('invalid_food_subject');
  const parsedActor = parseSubject(context.actor);
  if (!parsedActor || parsedActor.kind !== 'actor') return fail('invalid_actor_subject');

  if (parsedFood.worldId !== parsedFrame.worldId || parsedActor.worldId !== parsedFrame.worldId) {
    return fail('cross_world_identity');
  }
  if (!isMealId(context.actorId)) return fail('invalid_actor_id');
  if (context.actorId !== parsedActor.id || core.actorId !== context.actorId) {
    return fail('actor_mismatch');
  }
  if (core.dishUid !== parsedFood.id) {
    return fail('food_mismatch');
  }

  const rows = mealRows(context.food, context.status, parsedFrame.frame);
  if (!Array.isArray(rows)) return rows;
  const temperature = rows.length > 0 && hasOwn(EFFECT_TO_KIND, rows[0].effectId)
    ? EFFECT_TO_KIND[rows[0].effectId]
    : null;

  const eventId = `meal.consumed:${JSON.stringify([
    core.actorId,
    core.commandId,
    core.dishUid,
    core.revision,
  ])}`;

  return worldFact({
    eventId,
    type: 'meal.consumed',
    actorId: context.actorId,
    sourceKey: parsedFood.subject.key,
    targetKey: parsedActor.subject.key,
    gameSec: parsedFrame.gameSec,
    payload: {
      commandId: core.commandId,
      dishUid: core.dishUid,
      recipeId: core.recipeId,
      remaining: core.remaining,
      revision: core.revision,
      returnItemId: core.returnItemId,
      tableId: core.tableId,
      temperature,
    },
  });
}

/**
 * Translates a validated `meal.consumed` worldFact (A) into frozen StatusEffects (B)
 * edits targeting the eating actor, sourced from the consumed food instance.
 * Optional `rules` maps `warm` / `chilled` to `{ effectId, durationSec }` (or `null`).
 */
export function consumptionEdits(fact, rules) {
  const keys = inspectPlainRecord(fact);
  if (!keys || !hasExactKeys(keys, FACT_KEYS)) return fail('invalid_fact');
  const { eventId, type, actorId, sourceKey, targetKey, gameSec, payload } = fact;
  if (!isMealId(eventId) || !isMealId(type) || !isNonNegativeFinite(gameSec)) {
    return fail('invalid_fact');
  }
  if (type !== 'meal.consumed') return fail('unsupported_fact_type');
  if (!isMealId(actorId) || parseCanonicalSubjectKey(actorId) !== null) return fail('invalid_actor_id');
  const parsedActorId = parseIdentityId(actorId);
  if (parsedActorId.valid && parsedActorId.kind === 'world') return fail('invalid_actor_id');

  const parsedSource = parseCanonicalSubjectKey(sourceKey);
  if (!parsedSource || parsedSource.kind !== 'item') return fail('invalid_source_key');
  const parsedTarget = parseCanonicalSubjectKey(targetKey);
  if (!parsedTarget || parsedTarget.kind !== 'actor') return fail('invalid_target_key');
  if (parsedSource.worldId !== parsedTarget.worldId) return fail('cross_world_identity');
  if (parsedTarget.id !== actorId) return fail('actor_mismatch');

  const payloadKeys = inspectPlainRecord(payload);
  if (!payloadKeys || !hasOwn(payload, 'temperature')) return fail('invalid_payload');
  const { temperature } = payload;
  if (temperature !== 'warm' && temperature !== 'chilled' && temperature !== null) {
    return fail('invalid_temperature');
  }

  const parsedRules = parseConsumptionRules(rules);
  if (!parsedRules.ok) return parsedRules;
  if (temperature === null) return EMPTY_EDITS;
  const rule = hasOwn(parsedRules.rules, temperature) ? parsedRules.rules[temperature] : null;
  if (!rule) return EMPTY_EDITS;

  return Object.freeze([
    Object.freeze({
      op: 'apply',
      targetKey,
      targetKind: 'actor',
      effectId: rule.effectId,
      sourceKey,
      durationSec: rule.durationSec,
    }),
  ]);
}
