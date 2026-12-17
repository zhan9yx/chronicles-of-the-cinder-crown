/**
 * @file src/domain/world/TemporaryForm.js
 * Pure, deterministic, read-only projection for reversible temporary form and
 * stance overlays driven exclusively by authoritative `StatusEffects` rows
 * (docs/TURN21_EVOLUTION_ACTIONS_AND_SUBCLASS_PLAN.md section 3.1).
 *
 * Single budgeted named export:
 * - `projectTemporaryForm(input)` -> consumed by WP-21AF (`GrowthRuntime`) and
 *   WP-21AG (status updates / presentation projection).
 *
 * Guarantees:
 * - Zero external imports, zero mutable module state, zero clocks, zero RNG,
 *   and zero mutation of caller inputs.
 * - Own enumerable data descriptors only; never invokes getters/accessors;
 *   rejects dangerous keys, symbol keys, non-enumerable properties, non-plain
 *   objects, sparse/extra-key arrays, non-finite numbers, thenables, and
 *   async/generator functions.
 * - Reads only valid `StatusEffects` sources, start/end seconds (via optional
 *   `windows` for `startedAt` and `StatusEffects` `expiresAt` where expiry is
 *   strictly `frame.gameSec >= expiresAt`), and explicit revocations/removals.
 * - Never re-applies `StatusEffects` modifiers or effective values: in Mode A
 *   (`statuses` + `rows` + `subject`), `statuses.query` is called strictly once
 *   and its `values`/`tags` are forwarded untouched; in Mode B (`statusResult`),
 *   `statuses.query` is not called again and stale `values` are withheld (`null`,
 *   `valuesStale: true`) whenever any active entry has expired or not yet started
 *   at `frame.gameSec`.
 * - Never resets HP, writes to any permanent evolution graph, revives dead
 *   actors, or spawns a second actor.
 * - Never infers unverified conditions such as lunar/moon phase, weather, or
 *   day phase; form definitions carrying such fields are rejected.
 */

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const CONTROL_CHAR_RE = /[\u0000-\u001f\u007f]/;
const MAX_ID_LENGTH = 256;
const MAX_FORMS = 256;
const MAX_WINDOWS = 1024;
const MAX_ACTIVE_ROWS = 4096;
const MAX_JSON_DEPTH = 32;

const EMPTY_ARRAY = Object.freeze([]);
const LOOK_KEYS = ['familyId', 'rank', 'specialty', 'form', 'regional'];
const LOOK_KEY_SET = new Set(LOOK_KEYS);
const STATUS_UNITS = new Set(['gameSec', 'permanent']);

const INPUT_ALLOWED_KEYS = new Set([
  'forms',
  'frame',
  'worldId',
  'statuses',
  'rows',
  'statusResult',
  'subject',
  'targetKey',
  'member',
  'windows',
  'previous',
]);

const FORM_REQUIRED_KEYS = ['id', 'effectId'];
const FORM_ALLOWED_KEYS = new Set([
  'id',
  'effectId',
  'speciesId',
  'speciesIds',
  'familyId',
  'form',
  'stance',
  'look',
  'priority',
  'allowedSources',
  'allowedSourcePrefixes',
  'allowUntimed',
  'tags',
  'requiresAlive',
]);

const WINDOW_REQUIRED_KEYS = ['targetKey', 'effectId', 'sourceKey', 'startedAt'];
const WINDOW_ALLOWED_KEYS = new Set([...WINDOW_REQUIRED_KEYS, 'revoked']);

const ACTIVE_ENTRY_REQUIRED_KEYS = ['targetKey', 'effectId', 'sourceKey', 'stacks', 'expiresAt'];
const ACTIVE_ENTRY_ALLOWED_KEYS = new Set([...ACTIVE_ENTRY_REQUIRED_KEYS, 'unit', 'remainingSec']);

const STATUS_RESULT_ALLOWED_KEYS = new Set(['ok', 'active', 'values', 'tags', 'reason']);

const PREVIOUS_ALLOWED_KEYS = new Set([
  'ok',
  'active',
  'formId',
  'effectId',
  'sourceKey',
  'form',
  'stance',
  'look',
  'status',
  'targetKey',
  'actorId',
]);

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const normalizeZero = value => (value === 0 ? 0 : value);

function isNonEmptyString(value) {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= MAX_ID_LENGTH &&
    value.trim() === value &&
    !CONTROL_CHAR_RE.test(value)
  );
}

function isSafeId(value) {
  return isNonEmptyString(value) && !DANGEROUS_KEYS.has(value);
}

function isNonNegativeFinite(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function isPositiveSafeInt(value) {
  return Number.isSafeInteger(value) && value >= 1;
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

function isAsyncOrGeneratorFunction(fn) {
  if (typeof fn !== 'function') return false;
  const tag = Object.prototype.toString.call(fn);
  return (
    tag === '[object AsyncFunction]' ||
    tag === '[object GeneratorFunction]' ||
    tag === '[object AsyncGeneratorFunction]'
  );
}

function isSyncFunction(fn) {
  return typeof fn === 'function' && !isAsyncOrGeneratorFunction(fn);
}

function isThenable(value) {
  if (value === null || (typeof value !== 'object' && typeof value !== 'function')) {
    return false;
  }
  let cursor = value;
  while (cursor !== null) {
    const desc = Object.getOwnPropertyDescriptor(cursor, 'then');
    if (desc) {
      if (!hasOwn(desc, 'value')) return true;
      return typeof desc.value === 'function';
    }
    cursor = Object.getPrototypeOf(cursor);
  }
  return false;
}

function readOwnData(obj, key) {
  if (obj === null || (typeof obj !== 'object' && typeof obj !== 'function')) {
    return { ok: false, found: false, value: undefined };
  }
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return { ok: true, found: false, value: undefined };
  if (!hasOwn(desc, 'value')) return { ok: false, found: true, value: undefined };
  return { ok: true, found: true, value: desc.value };
}

function inspectRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return { ok: false, key: null, detail: 'must be a plain object' };
  }
  if (isThenable(value)) {
    return { ok: false, key: 'then', detail: 'thenable object is not allowed' };
  }
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) {
    return { ok: false, key: null, detail: 'must be a plain object' };
  }
  const keys = Reflect.ownKeys(value);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (typeof key !== 'string') {
      return { ok: false, key: String(key), detail: 'symbol keys are not allowed' };
    }
    if (DANGEROUS_KEYS.has(key)) {
      return { ok: false, key, detail: 'forbidden property name' };
    }
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) {
      return { ok: false, key, detail: 'accessor or non-enumerable property is not allowed' };
    }
  }
  return { ok: true, keys };
}

function isPlainArray(value) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return false;
  const ownKeys = Reflect.ownKeys(value);
  if (ownKeys.length !== value.length + 1) return false;
  for (let i = 0; i < value.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(value, i);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return false;
  }
  return true;
}

function isPureJsonValue(value, seen, depth) {
  if (depth > MAX_JSON_DEPTH) return false;
  if (value === null) return true;
  const type = typeof value;
  if (type === 'string' || type === 'boolean') return true;
  if (type === 'number') return Number.isFinite(value);
  if (type !== 'object') return false;
  if (seen.has(value)) return false;
  seen.add(value);
  if (Array.isArray(value)) {
    if (!isPlainArray(value)) {
      seen.delete(value);
      return false;
    }
    for (let i = 0; i < value.length; i += 1) {
      if (!isPureJsonValue(value[i], seen, depth + 1)) {
        seen.delete(value);
        return false;
      }
    }
    seen.delete(value);
    return true;
  }
  const rec = inspectRecord(value);
  if (!rec.ok) {
    seen.delete(value);
    return false;
  }
  for (let i = 0; i < rec.keys.length; i += 1) {
    if (!isPureJsonValue(value[rec.keys[i]], seen, depth + 1)) {
      seen.delete(value);
      return false;
    }
  }
  seen.delete(value);
  return true;
}

function cloneFrozenJson(value) {
  if (value === null || typeof value !== 'object') {
    return typeof value === 'number' ? normalizeZero(value) : value;
  }
  if (Array.isArray(value)) {
    return Object.freeze(value.map(item => cloneFrozenJson(item)));
  }
  const out = {};
  const keys = Object.keys(value).sort(compareCodePoint);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    Object.defineProperty(out, key, {
      value: cloneFrozenJson(value[key]),
      enumerable: true,
      writable: true,
      configurable: true,
    });
  }
  return Object.freeze(out);
}

function reject(reason, path = null) {
  return path ? Object.freeze({ ok: false, reason, path }) : Object.freeze({ ok: false, reason });
}

function tupleKey(targetKey, effectId, sourceKey) {
  return JSON.stringify([targetKey, effectId, sourceKey]);
}

function checkKeys(keys, required, allowed, basePath) {
  const keySet = new Set(keys);
  for (let i = 0; i < required.length; i += 1) {
    if (!keySet.has(required[i])) {
      return reject('missing_field', `${basePath}.${required[i]}`);
    }
  }
  for (let i = 0; i < keys.length; i += 1) {
    if (!allowed.has(keys[i])) {
      return reject('unknown_field', `${basePath}.${keys[i]}`);
    }
  }
  return null;
}

function parseLookTuple(raw, path) {
  if (raw === null) return { ok: true, value: null };
  const rec = inspectRecord(raw);
  if (!rec.ok) return reject('invalid_look', rec.key ? `${path}.${rec.key}` : path);
  const keyErr = checkKeys(rec.keys, LOOK_KEYS, LOOK_KEY_SET, path);
  if (keyErr) return keyErr;
  const { familyId, rank, specialty, form, regional } = raw;
  if (!isSafeId(familyId)) return reject('invalid_look', `${path}.familyId`);
  if (!isSafeId(rank)) return reject('invalid_look', `${path}.rank`);
  if (!isSafeId(form)) return reject('invalid_look', `${path}.form`);
  if (specialty !== null && !isSafeId(specialty)) return reject('invalid_look', `${path}.specialty`);
  if (regional !== null && !isSafeId(regional)) return reject('invalid_look', `${path}.regional`);
  return { ok: true, value: Object.freeze({ familyId, rank, specialty, form, regional }) };
}

function parseUniqueStringList(raw, path, allowEmpty, safeIdOnly) {
  if (!isPlainArray(raw)) return reject('invalid_list', path);
  if (!allowEmpty && raw.length === 0) return reject('empty_list', path);
  const seen = new Set();
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (safeIdOnly ? !isSafeId(item) : !isNonEmptyString(item)) {
      return reject('invalid_list_entry', `${path}[${i}]`);
    }
    if (seen.has(item)) return reject('duplicate_list_entry', `${path}[${i}]`);
    seen.add(item);
  }
  return { ok: true, list: Object.freeze([...seen].sort(compareCodePoint)), set: seen };
}

function parseFormDefinition(raw, index) {
  const path = `forms[${index}]`;
  const rec = inspectRecord(raw);
  if (!rec.ok) return reject('invalid_form_definition', rec.key ? `${path}.${rec.key}` : path);
  const keyErr = checkKeys(rec.keys, FORM_REQUIRED_KEYS, FORM_ALLOWED_KEYS, path);
  if (keyErr) return keyErr;

  const { id, effectId } = raw;
  if (!isSafeId(id)) return reject('invalid_form_id', `${path}.id`);
  if (!isNonEmptyString(effectId)) return reject('invalid_effect_id', `${path}.effectId`);

  if (hasOwn(raw, 'speciesId') && hasOwn(raw, 'speciesIds')) {
    return reject('ambiguous_species_filter', path);
  }
  let speciesSet = null;
  if (hasOwn(raw, 'speciesId') && raw.speciesId !== null) {
    if (!isSafeId(raw.speciesId)) return reject('invalid_species_id', `${path}.speciesId`);
    speciesSet = new Set([raw.speciesId]);
  } else if (hasOwn(raw, 'speciesIds')) {
    const parsed = parseUniqueStringList(raw.speciesIds, `${path}.speciesIds`, false, true);
    if (!parsed.ok) return parsed;
    speciesSet = parsed.set;
  }

  let familyId = null;
  if (hasOwn(raw, 'familyId') && raw.familyId !== null) {
    if (!isSafeId(raw.familyId)) return reject('invalid_family_id', `${path}.familyId`);
    familyId = raw.familyId;
  }

  let form = null;
  if (hasOwn(raw, 'form') && raw.form !== null) {
    if (!isSafeId(raw.form)) return reject('invalid_form', `${path}.form`);
    form = raw.form;
  }

  let stance = null;
  if (hasOwn(raw, 'stance') && raw.stance !== null) {
    if (!isSafeId(raw.stance)) return reject('invalid_stance', `${path}.stance`);
    stance = raw.stance;
  }

  let look = null;
  if (hasOwn(raw, 'look') && raw.look !== null) {
    const parsedLook = parseLookTuple(raw.look, `${path}.look`);
    if (!parsedLook.ok) return parsedLook;
    look = parsedLook.value;
  }

  if (form === null && stance === null && look === null) {
    return reject('empty_form_overlay', path);
  }

  let priority = 0;
  if (hasOwn(raw, 'priority')) {
    if (typeof raw.priority !== 'number' || !Number.isFinite(raw.priority)) {
      return reject('invalid_priority', `${path}.priority`);
    }
    priority = normalizeZero(raw.priority);
  }

  let allowedSources = null;
  if (hasOwn(raw, 'allowedSources')) {
    const parsed = parseUniqueStringList(raw.allowedSources, `${path}.allowedSources`, false, false);
    if (!parsed.ok) return parsed;
    allowedSources = parsed.set;
  }

  let allowedSourcePrefixes = null;
  if (hasOwn(raw, 'allowedSourcePrefixes')) {
    const parsed = parseUniqueStringList(raw.allowedSourcePrefixes, `${path}.allowedSourcePrefixes`, false, false);
    if (!parsed.ok) return parsed;
    allowedSourcePrefixes = parsed.list;
  }

  let allowUntimed = false;
  if (hasOwn(raw, 'allowUntimed')) {
    if (typeof raw.allowUntimed !== 'boolean') return reject('invalid_allow_untimed', `${path}.allowUntimed`);
    allowUntimed = raw.allowUntimed;
  }

  let tags = EMPTY_ARRAY;
  if (hasOwn(raw, 'tags')) {
    const parsed = parseUniqueStringList(raw.tags, `${path}.tags`, true, true);
    if (!parsed.ok) return parsed;
    tags = parsed.list;
  }

  let requiresAlive = true;
  if (hasOwn(raw, 'requiresAlive')) {
    if (typeof raw.requiresAlive !== 'boolean') return reject('invalid_requires_alive', `${path}.requiresAlive`);
    requiresAlive = raw.requiresAlive;
  }

  return {
    ok: true,
    def: Object.freeze({
      id,
      effectId,
      speciesSet,
      familyId,
      form,
      stance,
      look,
      priority,
      allowedSources,
      allowedSourcePrefixes,
      allowUntimed,
      tags,
      requiresAlive,
    }),
  };
}

function parseForms(rawForms) {
  if (!isPlainArray(rawForms) || rawForms.length > MAX_FORMS) {
    return reject('invalid_forms', 'forms');
  }
  const byId = new Set();
  const byEffect = new Map();
  for (let i = 0; i < rawForms.length; i += 1) {
    const parsed = parseFormDefinition(rawForms[i], i);
    if (!parsed.ok) return parsed;
    const def = parsed.def;
    if (byId.has(def.id)) {
      return reject('duplicate_form_id', `forms[${i}].id`);
    }
    byId.add(def.id);
    const bucket = byEffect.get(def.effectId);
    if (bucket) bucket.push(def);
    else byEffect.set(def.effectId, [def]);
  }
  return { ok: true, byEffect };
}

function parseFrame(rawFrame) {
  const rec = inspectRecord(rawFrame);
  if (!rec.ok || !isPureJsonValue(rawFrame, new Set(), 0)) {
    return reject('invalid_frame', 'frame');
  }
  if (!hasOwn(rawFrame, 'gameSec') || !isNonNegativeFinite(rawFrame.gameSec)) {
    return reject('invalid_frame', 'frame.gameSec');
  }
  if (hasOwn(rawFrame, 'paused') && typeof rawFrame.paused !== 'boolean') {
    return reject('invalid_frame', 'frame.paused');
  }
  let worldId = null;
  if (hasOwn(rawFrame, 'worldId')) {
    if (!isNonEmptyString(rawFrame.worldId)) return reject('invalid_frame', 'frame.worldId');
    worldId = rawFrame.worldId;
  }
  return {
    ok: true,
    gameSec: normalizeZero(rawFrame.gameSec),
    paused: hasOwn(rawFrame, 'paused') ? rawFrame.paused : false,
    worldId,
  };
}

function parseWindows(rawWindows) {
  const map = new Map();
  if (rawWindows === undefined) return { ok: true, map };
  if (!isPlainArray(rawWindows) || rawWindows.length > MAX_WINDOWS) {
    return reject('invalid_windows', 'windows');
  }
  for (let i = 0; i < rawWindows.length; i += 1) {
    const path = `windows[${i}]`;
    const entry = rawWindows[i];
    const rec = inspectRecord(entry);
    if (!rec.ok) return reject('invalid_window', rec.key ? `${path}.${rec.key}` : path);
    const keyErr = checkKeys(rec.keys, WINDOW_REQUIRED_KEYS, WINDOW_ALLOWED_KEYS, path);
    if (keyErr) return keyErr;
    const { targetKey, effectId, sourceKey, startedAt } = entry;
    if (!isNonEmptyString(targetKey) || !isNonEmptyString(effectId) || !isNonEmptyString(sourceKey)) {
      return reject('invalid_window', path);
    }
    if (!isNonNegativeFinite(startedAt)) return reject('invalid_window', `${path}.startedAt`);
    let revoked = false;
    if (hasOwn(entry, 'revoked')) {
      if (typeof entry.revoked !== 'boolean') return reject('invalid_window', `${path}.revoked`);
      revoked = entry.revoked;
    }
    const key = tupleKey(targetKey, effectId, sourceKey);
    if (map.has(key)) return reject('duplicate_window', path);
    map.set(key, { startedAt: normalizeZero(startedAt), revoked });
  }
  return { ok: true, map };
}

function parseMember(rawMember) {
  const defaults = {
    actorId: null,
    speciesId: null,
    familyId: null,
    baseForm: null,
    baseStance: null,
    baseLook: null,
    alive: true,
    targetKey: null,
  };
  if (rawMember === undefined || rawMember === null) return { ok: true, member: defaults };
  const rec = inspectRecord(rawMember);
  if (!rec.ok || !isPureJsonValue(rawMember, new Set(), 0)) {
    return reject('invalid_member', rec.key ? `member.${rec.key}` : 'member');
  }
  const out = { ...defaults };
  if (hasOwn(rawMember, 'actorId') && rawMember.actorId !== null) {
    if (!isNonEmptyString(rawMember.actorId)) return reject('invalid_member', 'member.actorId');
    out.actorId = rawMember.actorId;
  }
  if (hasOwn(rawMember, 'speciesId') && rawMember.speciesId !== null) {
    if (!isSafeId(rawMember.speciesId)) return reject('invalid_member', 'member.speciesId');
    out.speciesId = rawMember.speciesId;
  }
  if (hasOwn(rawMember, 'familyId') && rawMember.familyId !== null) {
    if (!isSafeId(rawMember.familyId)) return reject('invalid_member', 'member.familyId');
    out.familyId = rawMember.familyId;
  }
  if (hasOwn(rawMember, 'form') && rawMember.form !== null) {
    if (!isSafeId(rawMember.form)) return reject('invalid_member', 'member.form');
    out.baseForm = rawMember.form;
  }
  if (hasOwn(rawMember, 'stance') && rawMember.stance !== null) {
    if (!isSafeId(rawMember.stance)) return reject('invalid_member', 'member.stance');
    out.baseStance = rawMember.stance;
  }
  if (hasOwn(rawMember, 'look') && rawMember.look !== null) {
    const parsedLook = parseLookTuple(rawMember.look, 'member.look');
    if (!parsedLook.ok) return parsedLook;
    out.baseLook = parsedLook.value;
  }
  if (hasOwn(rawMember, 'alive')) {
    if (typeof rawMember.alive !== 'boolean') return reject('invalid_member', 'member.alive');
    out.alive = rawMember.alive;
  }
  if (hasOwn(rawMember, 'targetKey') && rawMember.targetKey !== null) {
    if (!isNonEmptyString(rawMember.targetKey)) return reject('invalid_member', 'member.targetKey');
    out.targetKey = rawMember.targetKey;
  }
  return { ok: true, member: out };
}

function parsePrevious(rawPrev) {
  if (rawPrev === undefined || rawPrev === null) return { ok: true, previous: null };
  const rec = inspectRecord(rawPrev);
  if (!rec.ok || !isPureJsonValue(rawPrev, new Set(), 0)) {
    return reject('invalid_previous', rec.key ? `previous.${rec.key}` : 'previous');
  }
  if (hasOwn(rawPrev, 'ok') && rawPrev.ok !== true) return { ok: true, previous: null };
  if (!hasOwn(rawPrev, 'active') || typeof rawPrev.active !== 'boolean') {
    return reject('invalid_previous', 'previous.active');
  }
  if (!rawPrev.active) return { ok: true, previous: { active: false, formId: null, effectId: null, sourceKey: null } };
  const formId = hasOwn(rawPrev, 'formId') && isSafeId(rawPrev.formId) ? rawPrev.formId : null;
  let effectId = hasOwn(rawPrev, 'effectId') && isNonEmptyString(rawPrev.effectId) ? rawPrev.effectId : null;
  let sourceKey = hasOwn(rawPrev, 'sourceKey') && isNonEmptyString(rawPrev.sourceKey) ? rawPrev.sourceKey : null;
  if ((!effectId || !sourceKey) && hasOwn(rawPrev, 'status') && rawPrev.status !== null) {
    const sRec = inspectRecord(rawPrev.status);
    if (sRec.ok) {
      if (!effectId && hasOwn(rawPrev.status, 'effectId') && isNonEmptyString(rawPrev.status.effectId)) {
        effectId = rawPrev.status.effectId;
      }
      if (!sourceKey && hasOwn(rawPrev.status, 'sourceKey') && isNonEmptyString(rawPrev.status.sourceKey)) {
        sourceKey = rawPrev.status.sourceKey;
      }
    }
  }
  return { ok: true, previous: { active: true, formId, effectId, sourceKey } };
}

function parseActiveRow(raw, path) {
  const rec = inspectRecord(raw);
  if (!rec.ok) return reject('invalid_status_row', rec.key ? `${path}.${rec.key}` : path);
  const keyErr = checkKeys(rec.keys, ACTIVE_ENTRY_REQUIRED_KEYS, ACTIVE_ENTRY_ALLOWED_KEYS, path);
  if (keyErr) return keyErr;
  const { targetKey, effectId, sourceKey, stacks, expiresAt } = raw;
  if (!isNonEmptyString(targetKey) || !isNonEmptyString(effectId) || !isNonEmptyString(sourceKey)) {
    return reject('invalid_status_row', path);
  }
  if (!isPositiveSafeInt(stacks)) return reject('invalid_status_row', `${path}.stacks`);
  let normExpiry = null;
  if (expiresAt !== null) {
    if (!isNonNegativeFinite(expiresAt)) return reject('invalid_status_row', `${path}.expiresAt`);
    normExpiry = normalizeZero(expiresAt);
  }
  let unit = normExpiry === null ? 'permanent' : 'gameSec';
  if (hasOwn(raw, 'unit')) {
    if (!STATUS_UNITS.has(raw.unit)) return reject('invalid_status_row', `${path}.unit`);
    if (raw.unit === 'permanent' && normExpiry !== null) return reject('invalid_status_row', `${path}.expiresAt`);
    if (raw.unit === 'gameSec' && normExpiry === null) return reject('invalid_status_row', `${path}.expiresAt`);
    unit = raw.unit;
  }
  if (hasOwn(raw, 'remainingSec') && raw.remainingSec !== null && typeof raw.remainingSec !== 'number') {
    return reject('invalid_status_row', `${path}.remainingSec`);
  }
  if (typeof raw.remainingSec === 'number' && !Number.isFinite(raw.remainingSec)) {
    return reject('invalid_status_row', `${path}.remainingSec`);
  }
  return {
    ok: true,
    row: { targetKey, effectId, sourceKey, stacks, expiresAt: normExpiry, unit },
  };
}

function validateValuesRecord(rawValues) {
  if (rawValues === undefined) return { ok: true, values: null };
  const rec = inspectRecord(rawValues);
  if (!rec.ok) return reject('invalid_status_values', 'statusResult.values');
  const out = {};
  const keys = rec.keys.slice().sort(compareCodePoint);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    const num = rawValues[key];
    if (!isNonEmptyString(key) || typeof num !== 'number' || !Number.isFinite(num)) {
      return reject('invalid_status_values', `statusResult.values.${key}`);
    }
    Object.defineProperty(out, key, {
      value: normalizeZero(num),
      enumerable: true,
      writable: true,
      configurable: true,
    });
  }
  return { ok: true, values: Object.freeze(out) };
}

function validateTagsList(rawTags) {
  if (rawTags === undefined) return { ok: true, tags: EMPTY_ARRAY };
  if (!isPlainArray(rawTags)) return reject('invalid_status_tags', 'statusResult.tags');
  const seen = new Set();
  for (let i = 0; i < rawTags.length; i += 1) {
    if (!isNonEmptyString(rawTags[i])) return reject('invalid_status_tags', `statusResult.tags[${i}]`);
    seen.add(rawTags[i]);
  }
  return { ok: true, tags: Object.freeze([...seen].sort(compareCodePoint)) };
}

function readStatusesModeA(input, subject, frame, targetKey) {
  const { statuses, rows } = input;
  if (statuses === null || typeof statuses !== 'object' || isThenable(statuses)) {
    return reject('missing_statuses_port', 'statuses');
  }
  if (!isPlainArray(rows) || rows.length > MAX_ACTIVE_ROWS) {
    return reject('invalid_rows', 'rows');
  }
  const validateProp = readOwnData(statuses, 'validate');
  const queryProp = readOwnData(statuses, 'query');
  if (!validateProp.ok || !queryProp.ok) return reject('invalid_statuses_port', 'statuses');

  const validateFn = validateProp.found ? validateProp.value : statuses.validate;
  const queryFn = queryProp.found ? queryProp.value : statuses.query;

  if (validateFn !== undefined && isAsyncOrGeneratorFunction(validateFn)) {
    return reject('async_statuses_not_supported', 'statuses.validate');
  }
  if (queryFn !== undefined && isAsyncOrGeneratorFunction(queryFn)) {
    return reject('async_statuses_not_supported', 'statuses.query');
  }

  let rawRowsForInspection = rows;
  if (isSyncFunction(validateFn)) {
    let validated;
    try {
      validated = validateFn.call(statuses, rows);
    } catch {
      return reject('statuses_validate_threw', 'statuses.validate');
    }
    if (isThenable(validated)) return reject('async_statuses_not_supported', 'statuses.validate');
    if (validated && typeof validated === 'object' && !Array.isArray(validated)) {
      const okProp = readOwnData(validated, 'ok');
      if (okProp.ok && okProp.found && okProp.value === false) {
        const reasonProp = readOwnData(validated, 'reason');
        const reason = reasonProp.ok && isNonEmptyString(reasonProp.value) ? reasonProp.value : 'invalid_rows';
        return reject(reason, 'rows');
      }
      return reject('invalid_statuses_result', 'statuses.validate');
    }
    if (!isPlainArray(validated)) return reject('invalid_statuses_result', 'statuses.validate');
    rawRowsForInspection = validated;
  }

  const parsedRows = [];
  const seenTuples = new Set();
  for (let i = 0; i < rawRowsForInspection.length; i += 1) {
    const parsed = parseActiveRow(rawRowsForInspection[i], `rows[${i}]`);
    if (!parsed.ok) return parsed;
    const tk = tupleKey(parsed.row.targetKey, parsed.row.effectId, parsed.row.sourceKey);
    if (seenTuples.has(tk)) return reject('duplicate_row', `rows[${i}]`);
    seenTuples.add(tk);
    if (parsed.row.targetKey === targetKey) {
      parsedRows.push(parsed.row);
    }
  }

  if (subject !== undefined) {
    if (!isSyncFunction(queryFn)) return reject('missing_statuses_query', 'statuses.query');
    let queried;
    try {
      queried = queryFn.call(statuses, subject, rows, frame);
    } catch {
      return reject('statuses_query_threw', 'statuses.query');
    }
    if (isThenable(queried)) return reject('async_statuses_not_supported', 'statuses.query');
    const qRec = inspectRecord(queried);
    if (!qRec.ok) return reject('invalid_statuses_result', 'statuses.query');
    if (hasOwn(queried, 'ok') && queried.ok === false) {
      const reason = isNonEmptyString(queried.reason) ? queried.reason : 'status_query_rejected';
      return reject(reason, 'statuses.query');
    }
    const vals = validateValuesRecord(hasOwn(queried, 'values') ? queried.values : undefined);
    if (!vals.ok) return vals;
    const tags = validateTagsList(hasOwn(queried, 'tags') ? queried.tags : undefined);
    if (!tags.ok) return tags;
    if (hasOwn(queried, 'active') && !isPlainArray(queried.active)) {
      return reject('invalid_statuses_result', 'statuses.query');
    }
    const unitByTuple = new Map();
    if (hasOwn(queried, 'active')) {
      for (let i = 0; i < queried.active.length; i += 1) {
        const parsed = parseActiveRow(queried.active[i], `active[${i}]`);
        if (!parsed.ok) return parsed;
        if (parsed.row.targetKey === targetKey) {
          const tk = tupleKey(parsed.row.targetKey, parsed.row.effectId, parsed.row.sourceKey);
          unitByTuple.set(tk, parsed.row.unit);
        }
      }
    }
    if (!isSyncFunction(validateFn) && parsedRows.length === 0 && hasOwn(queried, 'active')) {
      for (let i = 0; i < queried.active.length; i += 1) {
        const parsed = parseActiveRow(queried.active[i], `active[${i}]`);
        if (parsed.row.targetKey === targetKey) parsedRows.push(parsed.row);
      }
    } else {
      for (let i = 0; i < parsedRows.length; i += 1) {
        const tk = tupleKey(parsedRows[i].targetKey, parsedRows[i].effectId, parsedRows[i].sourceKey);
        if (unitByTuple.has(tk)) parsedRows[i].unit = unitByTuple.get(tk);
      }
    }
    return { ok: true, rows: parsedRows, values: vals.values, tags: tags.tags, fromResult: false };
  }

  if (!isSyncFunction(validateFn)) {
    return reject('missing_statuses_validate', 'statuses.validate');
  }
  return { ok: true, rows: parsedRows, values: null, tags: EMPTY_ARRAY, fromResult: false };
}

function readStatusesModeB(rawResult, targetKey) {
  const rec = inspectRecord(rawResult);
  if (!rec.ok) return reject('invalid_status_result', rec.key ? `statusResult.${rec.key}` : 'statusResult');
  for (let i = 0; i < rec.keys.length; i += 1) {
    if (!STATUS_RESULT_ALLOWED_KEYS.has(rec.keys[i])) {
      return reject('unknown_field', `statusResult.${rec.keys[i]}`);
    }
  }
  if (hasOwn(rawResult, 'ok')) {
    if (rawResult.ok === false) {
      const reason = isNonEmptyString(rawResult.reason) ? rawResult.reason : 'status_query_rejected';
      return reject(reason, 'statusResult');
    }
    if (rawResult.ok !== true) return reject('invalid_status_result', 'statusResult.ok');
  }
  if (!hasOwn(rawResult, 'active') || !isPlainArray(rawResult.active) || rawResult.active.length > MAX_ACTIVE_ROWS) {
    return reject('invalid_status_result', 'statusResult.active');
  }
  const parsedRows = [];
  const seenTuples = new Set();
  for (let i = 0; i < rawResult.active.length; i += 1) {
    const parsed = parseActiveRow(rawResult.active[i], `statusResult.active[${i}]`);
    if (!parsed.ok) return parsed;
    const tk = tupleKey(parsed.row.targetKey, parsed.row.effectId, parsed.row.sourceKey);
    if (seenTuples.has(tk)) return reject('duplicate_row', `statusResult.active[${i}]`);
    seenTuples.add(tk);
    if (parsed.row.targetKey === targetKey) parsedRows.push(parsed.row);
  }
  const vals = validateValuesRecord(hasOwn(rawResult, 'values') ? rawResult.values : undefined);
  if (!vals.ok) return vals;
  const tags = validateTagsList(hasOwn(rawResult, 'tags') ? rawResult.tags : undefined);
  if (!tags.ok) return tags;
  return { ok: true, rows: parsedRows, values: vals.values, tags: tags.tags, fromResult: true };
}

function isSourceAllowed(def, sourceKey) {
  if (def.allowedSources === null && def.allowedSourcePrefixes === null) return true;
  if (def.allowedSources !== null && def.allowedSources.has(sourceKey)) return true;
  if (def.allowedSourcePrefixes !== null) {
    for (let i = 0; i < def.allowedSourcePrefixes.length; i += 1) {
      if (sourceKey.startsWith(def.allowedSourcePrefixes[i])) return true;
    }
  }
  return false;
}

function compareCandidate(a, b) {
  return (
    (b.def.priority - a.def.priority) ||
    compareCodePoint(a.def.id, b.def.id) ||
    compareCodePoint(a.row.effectId, b.row.effectId) ||
    compareCodePoint(a.row.sourceKey, b.row.sourceKey)
  );
}

function makeIgnored(row, formId, reason) {
  return Object.freeze({
    formId,
    effectId: row.effectId,
    sourceKey: row.sourceKey,
    reason,
  });
}

function resolveRevertReason(previous, ignored) {
  if (!previous || !previous.active) return null;
  if (previous.formId !== null || previous.effectId !== null) {
    for (let i = 0; i < ignored.length; i += 1) {
      const item = ignored[i];
      const sameForm = previous.formId === null || item.formId === previous.formId;
      const sameEffect = previous.effectId === null || item.effectId === previous.effectId;
      const sameSource = previous.sourceKey === null || item.sourceKey === previous.sourceKey;
      if (sameForm && sameEffect && sameSource) return item.reason;
    }
  }
  if (ignored.length === 1) return ignored[0].reason;
  return 'removed';
}

/**
 * Compute a deterministic, read-only temporary form/stance projection from
 * authoritative `StatusEffects` state at `frame.gameSec`.
 *
 * @param {object} input
 * @param {Array<object>} input.forms Pure-data temporary form definitions mapped to `effectId`.
 * @param {object} input.frame Authoritative world frame containing `{ gameSec, paused?, worldId? }`.
 * @param {string} [input.worldId] Optional expected world ID checked against `frame.worldId`.
 * @param {object} [input.statuses] Compiled `StatusEffects` bundle (Mode A, paired with `rows`).
 * @param {Array<object>} [input.rows] Raw `StatusEffects` rows (Mode A).
 * @param {object} [input.statusResult] Pre-computed `statuses.query` result (Mode B; no re-query).
 * @param {object} [input.subject] `StatusEffects` subject `{ key, kind, tags, values }`.
 * @param {string} [input.targetKey] Target key when `subject` is omitted.
 * @param {object} [input.member] Optional actor snapshot `{ actorId, speciesId, familyId, form, stance, look, alive }`.
 * @param {Array<object>} [input.windows] Optional `{ targetKey, effectId, sourceKey, startedAt, revoked? }` spans.
 * @param {object} [input.previous] Optional previous projection used to classify `transition` and `revertReason`.
 * @returns {Readonly<object>}
 */
export function projectTemporaryForm(input) {
  const inRec = inspectRecord(input);
  if (!inRec.ok) return reject('invalid_input', inRec.key ? inRec.key : 'input');
  for (let i = 0; i < inRec.keys.length; i += 1) {
    if (!INPUT_ALLOWED_KEYS.has(inRec.keys[i])) {
      return reject('unknown_field', inRec.keys[i]);
    }
  }
  if (!hasOwn(input, 'forms')) return reject('missing_field', 'forms');
  if (!hasOwn(input, 'frame')) return reject('missing_field', 'frame');

  const parsedForms = parseForms(input.forms);
  if (!parsedForms.ok) return parsedForms;

  const parsedFrame = parseFrame(input.frame);
  if (!parsedFrame.ok) return parsedFrame;

  if (hasOwn(input, 'worldId') && input.worldId !== undefined) {
    if (!isNonEmptyString(input.worldId)) return reject('invalid_world_id', 'worldId');
    if (parsedFrame.worldId !== null && parsedFrame.worldId !== input.worldId) {
      return reject('world_mismatch', 'worldId');
    }
  }

  const parsedMember = parseMember(hasOwn(input, 'member') ? input.member : undefined);
  if (!parsedMember.ok) return parsedMember;
  const member = parsedMember.member;

  const parsedWindows = parseWindows(hasOwn(input, 'windows') ? input.windows : undefined);
  if (!parsedWindows.ok) return parsedWindows;

  const parsedPrev = parsePrevious(hasOwn(input, 'previous') ? input.previous : undefined);
  if (!parsedPrev.ok) return parsedPrev;
  const previous = parsedPrev.previous;

  const hasSubject = hasOwn(input, 'subject') && input.subject !== undefined;
  let subjectKey = null;
  if (hasSubject) {
    const sRec = inspectRecord(input.subject);
    if (!sRec.ok || !hasOwn(input.subject, 'key') || !isNonEmptyString(input.subject.key)) {
      return reject('invalid_subject', 'subject');
    }
    subjectKey = input.subject.key;
  }

  let explicitTargetKey = null;
  if (hasOwn(input, 'targetKey') && input.targetKey !== undefined) {
    if (!isNonEmptyString(input.targetKey)) return reject('invalid_target_key', 'targetKey');
    explicitTargetKey = input.targetKey;
  }
  if (subjectKey !== null && explicitTargetKey !== null && subjectKey !== explicitTargetKey) {
    return reject('target_key_mismatch', 'targetKey');
  }
  if (subjectKey !== null && member.targetKey !== null && subjectKey !== member.targetKey) {
    return reject('target_key_mismatch', 'member.targetKey');
  }
  const targetKey = subjectKey ?? explicitTargetKey ?? member.targetKey;
  if (targetKey === null) {
    return reject('missing_target_key', 'targetKey');
  }

  const hasModeA = (hasOwn(input, 'statuses') && input.statuses !== undefined) ||
    (hasOwn(input, 'rows') && input.rows !== undefined);
  const hasModeB = hasOwn(input, 'statusResult') && input.statusResult !== undefined;
  if (hasModeA && hasModeB) return reject('ambiguous_status_source', 'statusResult');
  if (!hasModeA && !hasModeB) return reject('missing_status_source', 'rows');

  const source = hasModeA
    ? readStatusesModeA(input, hasSubject ? input.subject : undefined, input.frame, targetKey)
    : readStatusesModeB(input.statusResult, targetKey);
  if (!source.ok) return source;

  const gameSec = parsedFrame.gameSec;
  const matched = [];
  const ignored = [];
  let valuesStale = false;

  for (let i = 0; i < source.rows.length; i += 1) {
    const row = source.rows[i];
    const tk = tupleKey(row.targetKey, row.effectId, row.sourceKey);
    const win = parsedWindows.map.get(tk) ?? null;
    if (win !== null && row.expiresAt !== null && win.startedAt > row.expiresAt) {
      return reject('invalid_window', 'windows');
    }
    const isExpired = row.expiresAt !== null && gameSec >= row.expiresAt;
    const isBeforeStart = win !== null && gameSec < win.startedAt;
    const isRevoked = win !== null && win.revoked === true;
    if (source.fromResult && (isExpired || isBeforeStart || isRevoked)) {
      valuesStale = true;
    } else if (!source.fromResult && source.values !== null && (isBeforeStart || isRevoked)) {
      valuesStale = true;
    }

    const defs = parsedForms.byEffect.get(row.effectId);
    if (!defs) continue;

    for (let d = 0; d < defs.length; d += 1) {
      const def = defs[d];
      if (isRevoked) {
        ignored.push(makeIgnored(row, def.id, 'source_revoked'));
        continue;
      }
      if (isExpired) {
        ignored.push(makeIgnored(row, def.id, 'expired'));
        continue;
      }
      if (isBeforeStart) {
        ignored.push(makeIgnored(row, def.id, 'before_start'));
        continue;
      }
      if (row.expiresAt === null && !def.allowUntimed) {
        ignored.push(makeIgnored(row, def.id, 'untimed_disallowed'));
        continue;
      }
      if (!isSourceAllowed(def, row.sourceKey)) {
        ignored.push(makeIgnored(row, def.id, 'source_disallowed'));
        continue;
      }
      if (def.requiresAlive && !member.alive) {
        ignored.push(makeIgnored(row, def.id, 'actor_dead'));
        continue;
      }
      if (def.speciesSet !== null && (member.speciesId === null || !def.speciesSet.has(member.speciesId))) {
        ignored.push(makeIgnored(row, def.id, 'species_mismatch'));
        continue;
      }
      if (def.familyId !== null && member.familyId !== def.familyId) {
        ignored.push(makeIgnored(row, def.id, 'family_mismatch'));
        continue;
      }
      matched.push({
        def,
        row,
        unit: row.unit,
        startedAt: win !== null ? win.startedAt : null,
      });
    }
  }

  matched.sort(compareCandidate);
  ignored.sort((a, b) =>
    compareCodePoint(a.formId, b.formId) ||
    compareCodePoint(a.effectId, b.effectId) ||
    compareCodePoint(a.sourceKey, b.sourceKey) ||
    compareCodePoint(a.reason, b.reason),
  );

  const winner = matched.length > 0 ? matched[0] : null;
  let transition = 'none';
  let revertReason = null;
  if (winner !== null) {
    if (!previous || !previous.active) {
      transition = 'entered';
    } else if (
      previous.formId === winner.def.id &&
      (previous.effectId === null || previous.effectId === winner.row.effectId) &&
      (previous.sourceKey === null || previous.sourceKey === winner.row.sourceKey)
    ) {
      transition = 'retained';
    } else {
      transition = 'switched';
    }
  } else if (previous && previous.active) {
    transition = 'reverted';
    revertReason = resolveRevertReason(previous, ignored);
  }

  const candidateSummaries = matched.map(item => Object.freeze({
    formId: item.def.id,
    effectId: item.row.effectId,
    sourceKey: item.row.sourceKey,
    priority: item.def.priority,
    startedAt: item.startedAt,
    expiresAt: item.row.expiresAt,
    remainingSec: item.row.expiresAt === null ? null : normalizeZero(item.row.expiresAt - gameSec),
  }));

  const statusSummary = winner === null ? null : Object.freeze({
    targetKey: winner.row.targetKey,
    effectId: winner.row.effectId,
    sourceKey: winner.row.sourceKey,
    stacks: winner.row.stacks,
    unit: winner.unit,
    startedAt: winner.startedAt,
    expiresAt: winner.row.expiresAt,
    remainingSec: winner.row.expiresAt === null ? null : normalizeZero(winner.row.expiresAt - gameSec),
  });

  const forwardedValues = valuesStale ? null : (source.values === null ? null : cloneFrozenJson(source.values));

  return Object.freeze({
    ok: true,
    kind: 'temporary_form',
    permanent: false,
    targetKey,
    actorId: member.actorId,
    speciesId: member.speciesId,
    familyId: member.familyId,
    gameSec,
    paused: parsedFrame.paused,
    active: winner !== null,
    formId: winner ? winner.def.id : null,
    form: winner && winner.def.form !== null ? winner.def.form : member.baseForm,
    baseForm: member.baseForm,
    stance: winner && winner.def.stance !== null ? winner.def.stance : member.baseStance,
    baseStance: member.baseStance,
    look: winner && winner.def.look !== null ? winner.def.look : member.baseLook,
    baseLook: member.baseLook,
    overlayTags: winner ? winner.def.tags : EMPTY_ARRAY,
    status: statusSummary,
    transition,
    reverted: transition === 'reverted',
    revertReason,
    values: forwardedValues,
    valuesReapplied: false,
    ...(valuesStale ? { valuesStale: true } : {}),
    tags: valuesStale ? EMPTY_ARRAY : source.tags,
    candidates: Object.freeze(candidateSummaries),
    ignored: Object.freeze(ignored),
  });
}
