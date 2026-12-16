// Pure, deterministic status effect registry, reducer and query projection.
// Definitions are compiled separately from instance rows. Expiry uses absolute
// world seconds (frame.gameSec); this module owns no loop and never advances
// combat milliseconds or rounds (keep those in EffectTiming).

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const UNITS = new Set(['gameSec', 'permanent']);
const POLICIES = new Set(['refresh', 'stack']);
const MODIFIER_OPS = new Set(['add', 'mul']);
const EDIT_OPS = new Set(['apply', 'remove']);

const DEF_KEYS = ['id', 'targets', 'unit', 'policy', 'maxStacks', 'modifiers', 'tags'];
const MOD_KEYS = ['field', 'op', 'value'];
const ROW_KEYS = ['targetKey', 'effectId', 'sourceKey', 'stacks', 'expiresAt'];
const SUBJECT_KEYS = ['key', 'kind', 'tags', 'values'];
const EDIT_REQUIRED_KEYS = ['op', 'targetKey', 'targetKind', 'effectId', 'sourceKey'];
const EDIT_ALLOWED_KEYS = new Set([...EDIT_REQUIRED_KEYS, 'durationSec']);

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const isNonEmptyString = value => typeof value === 'string' && value.length > 0 && value.trim() === value;
const isNonNegativeFinite = value => typeof value === 'number' && Number.isFinite(value) && value >= 0;
const isPositiveSafeInt = value => Number.isSafeInteger(value) && value >= 1;
const normalizeZero = value => (value === 0 ? 0 : value);
const reject = reason => Object.freeze({ ok: false, reason });
const rowTupleKey = (targetKey, effectId, sourceKey) => JSON.stringify([targetKey, effectId, sourceKey]);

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

const compareRow = (a, b) =>
  compareCodePoint(a.targetKey, b.targetKey) ||
  compareCodePoint(a.effectId, b.effectId) ||
  compareCodePoint(a.sourceKey, b.sourceKey);

function inspectRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return { ok: false, key: null, detail: 'must be a plain object' };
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
    if (!desc || !desc.enumerable) {
      return { ok: false, key, detail: 'non-enumerable property is not allowed' };
    }
    if (!hasOwn(desc, 'value')) {
      return { ok: false, key, detail: 'accessor property is not allowed' };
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

function isPureJsonValue(value, seen) {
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
      if (!isPureJsonValue(value[i], seen)) {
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
    if (!isPureJsonValue(value[rec.keys[i]], seen)) {
      seen.delete(value);
      return false;
    }
  }
  seen.delete(value);
  return true;
}

function safeDefinitionLabel(raw, index) {
  if (raw !== null && typeof raw === 'object') {
    const desc = Object.getOwnPropertyDescriptor(raw, 'id');
    if (desc && hasOwn(desc, 'value') && typeof desc.value === 'string' && desc.value.trim().length > 0) {
      return `"${desc.value.trim()}"`;
    }
  }
  return `#${index}`;
}

function defError(label, field, detail, ErrorCtor = TypeError) {
  const suffix = field ? ` field "${field}"` : '';
  return new ErrorCtor(`Status definition ${label}${suffix}: ${detail}`);
}

function checkExactKeys(keys, expected) {
  const keySet = new Set(keys);
  for (let i = 0; i < expected.length; i += 1) {
    if (!keySet.has(expected[i])) return { ok: false, key: expected[i], detail: 'missing required field' };
  }
  const expectedSet = new Set(expected);
  for (let i = 0; i < keys.length; i += 1) {
    if (!expectedSet.has(keys[i])) return { ok: false, key: keys[i], detail: 'unknown field' };
  }
  return { ok: true };
}

function compileModifier(raw, label, modIndex, maxStacks) {
  const fieldPrefix = `modifiers[${modIndex}]`;
  const rec = inspectRecord(raw);
  if (!rec.ok) {
    throw defError(label, rec.key ? `${fieldPrefix}.${rec.key}` : fieldPrefix, rec.detail);
  }
  const exact = checkExactKeys(rec.keys, MOD_KEYS);
  if (!exact.ok) {
    throw defError(label, `${fieldPrefix}.${exact.key}`, exact.detail);
  }
  const { field, op, value } = raw;
  if (!isNonEmptyString(field)) {
    throw defError(label, `${fieldPrefix}.field`, 'must be a non-empty string without surrounding whitespace');
  }
  if (DANGEROUS_KEYS.has(field)) {
    throw defError(label, `${fieldPrefix}.field`, 'forbidden property name');
  }
  if (!MODIFIER_OPS.has(op)) {
    throw defError(label, `${fieldPrefix}.op`, 'must be "add" or "mul"');
  }
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw defError(label, `${fieldPrefix}.value`, 'must be a finite number');
  }
  const normalized = normalizeZero(value);
  if (op === 'add' && !Number.isFinite(normalized * maxStacks)) {
    throw defError(label, `${fieldPrefix}.value`, 'overflows finite number at maxStacks', RangeError);
  }
  if (op === 'mul' && !Number.isFinite(normalized ** maxStacks)) {
    throw defError(label, `${fieldPrefix}.value`, 'overflows finite number at maxStacks', RangeError);
  }
  return Object.freeze({ field, op, value: normalized });
}

function compileStringList(raw, label, field, allowEmpty) {
  if (!isPlainArray(raw)) {
    throw defError(label, field, 'must be a plain array of strings');
  }
  if (!allowEmpty && raw.length === 0) {
    throw defError(label, field, 'must contain at least one entry');
  }
  const seen = new Set();
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (!isNonEmptyString(item)) {
      throw defError(label, field, `entry [${i}] must be a non-empty string without surrounding whitespace`);
    }
    if (seen.has(item)) {
      throw defError(label, field, `duplicate entry "${item}"`, RangeError);
    }
    seen.add(item);
  }
  return Object.freeze([...seen].sort(compareCodePoint));
}

function compileDefinition(raw, index) {
  const label = safeDefinitionLabel(raw, index);
  const rec = inspectRecord(raw);
  if (!rec.ok) {
    throw defError(label, rec.key, rec.detail);
  }
  const exact = checkExactKeys(rec.keys, DEF_KEYS);
  if (!exact.ok) {
    throw defError(label, exact.key, exact.detail);
  }
  const { id, targets, unit, policy, maxStacks, modifiers, tags } = raw;
  if (!isNonEmptyString(id)) {
    throw defError(label, 'id', 'must be a non-empty string without surrounding whitespace');
  }
  const idLabel = `"${id}"`;
  const compiledTargets = compileStringList(targets, idLabel, 'targets', false);
  if (!UNITS.has(unit)) {
    throw defError(idLabel, 'unit', 'must be "gameSec" or "permanent"');
  }
  if (!POLICIES.has(policy)) {
    throw defError(idLabel, 'policy', 'must be "refresh" or "stack"');
  }
  if (!isPositiveSafeInt(maxStacks)) {
    throw defError(idLabel, 'maxStacks', 'must be a positive safe integer');
  }
  if (policy === 'refresh' && maxStacks !== 1) {
    throw defError(idLabel, 'maxStacks', 'must be 1 when policy is "refresh"', RangeError);
  }
  if (!isPlainArray(modifiers)) {
    throw defError(idLabel, 'modifiers', 'must be a plain array');
  }
  const compiledModifiers = new Array(modifiers.length);
  for (let i = 0; i < modifiers.length; i += 1) {
    compiledModifiers[i] = compileModifier(modifiers[i], idLabel, i, maxStacks);
  }
  const compiledTags = compileStringList(tags, idLabel, 'tags', true);
  return Object.freeze({
    id,
    targets: compiledTargets,
    targetSet: new Set(compiledTargets),
    unit,
    policy,
    maxStacks,
    modifiers: Object.freeze(compiledModifiers),
    tags: compiledTags,
  });
}

function parseFrame(frame) {
  const rec = inspectRecord(frame);
  if (!rec.ok) return null;
  if (!isPureJsonValue(frame, new Set())) return null;
  if (!hasOwn(frame, 'gameSec') || !isNonNegativeFinite(frame.gameSec)) return null;
  if (hasOwn(frame, 'paused') && typeof frame.paused !== 'boolean') return null;
  return {
    gameSec: normalizeZero(frame.gameSec),
    paused: hasOwn(frame, 'paused') ? frame.paused : false,
  };
}

function parseSubject(subject) {
  const rec = inspectRecord(subject);
  if (!rec.ok) return null;
  if (!checkExactKeys(rec.keys, SUBJECT_KEYS).ok) return null;
  const { key, kind, tags, values } = subject;
  if (!isNonEmptyString(key) || !isNonEmptyString(kind)) return null;
  if (!isPlainArray(tags)) return null;
  const tagSet = new Set();
  for (let i = 0; i < tags.length; i += 1) {
    if (!isNonEmptyString(tags[i])) return null;
    tagSet.add(tags[i]);
  }
  const valRec = inspectRecord(values);
  if (!valRec.ok) return null;
  const baseValues = new Map();
  for (let i = 0; i < valRec.keys.length; i += 1) {
    const field = valRec.keys[i];
    const num = values[field];
    if (!isNonEmptyString(field) || typeof num !== 'number' || !Number.isFinite(num)) return null;
    baseValues.set(field, normalizeZero(num));
  }
  return { key, kind, tagSet, baseValues };
}

function makeRow(targetKey, effectId, sourceKey, stacks, expiresAt) {
  return Object.freeze({ targetKey, effectId, sourceKey, stacks, expiresAt });
}

function makeChange(operation, row) {
  return Object.freeze({
    operation,
    targetKey: row.targetKey,
    effectId: row.effectId,
    sourceKey: row.sourceKey,
    stacks: row.stacks,
    expiresAt: row.expiresAt,
  });
}

/**
 * Compile an array of trusted status effect definitions into pure runtime helpers.
 * Duplicate or conflicting definition IDs and invalid pure-data shapes throw with
 * the offending definition ID and field name.
 *
 * Runtime rejection convention (matching Plan section 4):
 * - validate(rows) -> frozen normalized row array, or { ok: false, reason }
 * - reduce(rows, edits, frame) -> { ok: true, rows, changes }, or { ok: false, reason }
 * - query(subject, rows, frame) -> { values, tags, active }, or { ok: false, reason }
 *
 * Pause & expiry:
 * - Expiry is strictly frame.gameSec >= row.expiresAt (permanent rows use null).
 * - Pause is preserved because WorldClock holds gameSec fixed while paused; advancing
 *   simMs or calling tick() during pause does not expire rows. Callers (such as
 *   WorldSystems.advance) own gating whether edits run while paused or as guest.
 *
 * Stack policy:
 * - Same (targetKey, effectId, sourceKey) occupies at most one row; different sources
 *   stay independent. stack caps at maxStacks; for gameSec, expiresAt takes
 *   Math.max(existing.expiresAt, gameSec + durationSec) (never shortening, including
 *   at the cap). Omit durationSec for permanent effects and remove edits.
 */
export function compileStatuses(definitions) {
  if (!isPlainArray(definitions)) {
    throw new TypeError('Status definitions: must be a plain array');
  }
  const defs = new Map();
  for (let i = 0; i < definitions.length; i += 1) {
    const compiled = compileDefinition(definitions[i], i);
    if (defs.has(compiled.id)) {
      throw defError(`"${compiled.id}"`, 'id', 'duplicate effect definition', RangeError);
    }
    defs.set(compiled.id, compiled);
  }

  function parseRows(rows) {
    if (!isPlainArray(rows)) return reject('invalid_rows');
    const seen = new Set();
    const out = new Array(rows.length);
    for (let i = 0; i < rows.length; i += 1) {
      const raw = rows[i];
      const rec = inspectRecord(raw);
      if (!rec.ok || !checkExactKeys(rec.keys, ROW_KEYS).ok) return reject('invalid_row');
      const { targetKey, effectId, sourceKey, stacks, expiresAt } = raw;
      if (!isNonEmptyString(targetKey) || !isNonEmptyString(effectId)) return reject('invalid_row');
      if (!isNonEmptyString(sourceKey)) return reject('invalid_source');
      const def = defs.get(effectId);
      if (!def) return reject('unknown_effect');
      if (!isPositiveSafeInt(stacks) || stacks > def.maxStacks) return reject('invalid_row');
      let normalizedExpiry;
      if (def.unit === 'permanent') {
        if (expiresAt !== null) return reject('invalid_row');
        normalizedExpiry = null;
      } else {
        if (!isNonNegativeFinite(expiresAt)) return reject('invalid_row');
        normalizedExpiry = normalizeZero(expiresAt);
      }
      const tupleKey = rowTupleKey(targetKey, effectId, sourceKey);
      if (seen.has(tupleKey)) return reject('duplicate_row');
      seen.add(tupleKey);
      out[i] = makeRow(targetKey, effectId, sourceKey, stacks, normalizedExpiry);
    }
    out.sort(compareRow);
    return { ok: true, rows: out };
  }

  function validate(rows) {
    const parsed = parseRows(rows);
    if (!parsed.ok) return parsed;
    return Object.freeze(parsed.rows);
  }

  function reduce(rows, edits, frame) {
    const parsedFrame = parseFrame(frame);
    if (!parsedFrame) return reject('invalid_frame');
    const parsedRows = parseRows(rows);
    if (!parsedRows.ok) return parsedRows;
    if (!isPlainArray(edits)) return reject('invalid_edits');

    const { gameSec } = parsedFrame;
    const normalizedEdits = new Array(edits.length);
    for (let i = 0; i < edits.length; i += 1) {
      const raw = edits[i];
      const rec = inspectRecord(raw);
      if (!rec.ok) return reject('invalid_edit');
      for (let k = 0; k < rec.keys.length; k += 1) {
        if (!EDIT_ALLOWED_KEYS.has(rec.keys[k])) return reject('invalid_edit');
      }
      for (let k = 0; k < EDIT_REQUIRED_KEYS.length; k += 1) {
        if (!hasOwn(raw, EDIT_REQUIRED_KEYS[k])) return reject('invalid_edit');
      }
      const { op, targetKey, targetKind, effectId, sourceKey } = raw;
      if (!EDIT_OPS.has(op)) return reject('unknown_op');
      if (!isNonEmptyString(targetKey) || !isNonEmptyString(targetKind) || !isNonEmptyString(effectId)) {
        return reject('invalid_edit');
      }
      if (!isNonEmptyString(sourceKey)) return reject('invalid_source');
      const def = defs.get(effectId);
      if (!def) return reject('unknown_effect');

      const hasDuration = hasOwn(raw, 'durationSec');
      let candidateExpiry = null;
      if (op === 'apply') {
        if (!def.targetSet.has(targetKind)) return reject('invalid_target_kind');
        if (def.unit === 'gameSec') {
          if (!hasDuration || typeof raw.durationSec !== 'number' || !Number.isFinite(raw.durationSec) ||
              raw.durationSec <= 0) {
            return reject('invalid_duration');
          }
          candidateExpiry = gameSec + raw.durationSec;
          if (!Number.isFinite(candidateExpiry) || candidateExpiry <= gameSec) {
            return reject('invalid_duration');
          }
        } else if (hasDuration) {
          return reject('invalid_duration');
        }
      } else if (hasDuration) {
        return reject('invalid_duration');
      }
      normalizedEdits[i] = { op, targetKey, effectId, sourceKey, def, candidateExpiry };
    }

    const activeMap = new Map();
    const changes = [];
    for (let i = 0; i < parsedRows.rows.length; i += 1) {
      const row = parsedRows.rows[i];
      if (row.expiresAt !== null && gameSec >= row.expiresAt) {
        changes.push(makeChange('expired', row));
        continue;
      }
      activeMap.set(rowTupleKey(row.targetKey, row.effectId, row.sourceKey), row);
    }

    for (let i = 0; i < normalizedEdits.length; i += 1) {
      const edit = normalizedEdits[i];
      const tupleKey = rowTupleKey(edit.targetKey, edit.effectId, edit.sourceKey);
      const current = activeMap.get(tupleKey);
      if (edit.op === 'remove') {
        if (!current) continue;
        activeMap.delete(tupleKey);
        changes.push(makeChange('removed', current));
        continue;
      }
      if (!current) {
        const added = makeRow(edit.targetKey, edit.effectId, edit.sourceKey, 1, edit.candidateExpiry);
        activeMap.set(tupleKey, added);
        changes.push(makeChange('added', added));
        continue;
      }
      const nextStacks = edit.def.policy === 'stack'
        ? Math.min(edit.def.maxStacks, current.stacks + 1)
        : 1;
      const nextExpiry = edit.def.unit === 'gameSec'
        ? Math.max(current.expiresAt, edit.candidateExpiry)
        : null;
      if (nextStacks === current.stacks && nextExpiry === current.expiresAt) continue;
      const updated = makeRow(edit.targetKey, edit.effectId, edit.sourceKey, nextStacks, nextExpiry);
      activeMap.set(tupleKey, updated);
      changes.push(makeChange(nextStacks > current.stacks ? 'stacked' : 'refreshed', updated));
    }

    const nextRows = [...activeMap.values()].sort(compareRow);
    return Object.freeze({
      ok: true,
      rows: Object.freeze(nextRows),
      changes: Object.freeze(changes),
    });
  }

  function query(subject, rows, frame) {
    const parsedSubject = parseSubject(subject);
    if (!parsedSubject) return reject('invalid_subject');
    const parsedFrame = parseFrame(frame);
    if (!parsedFrame) return reject('invalid_frame');
    const parsedRows = parseRows(rows);
    if (!parsedRows.ok) return parsedRows;

    const { gameSec } = parsedFrame;
    const base = new Map(parsedSubject.baseValues);
    const add = new Map();
    const mul = new Map();
    const tagSet = new Set(parsedSubject.tagSet);
    const active = [];

    for (let i = 0; i < parsedRows.rows.length; i += 1) {
      const row = parsedRows.rows[i];
      if (row.targetKey !== parsedSubject.key) continue;
      const def = defs.get(row.effectId);
      if (!def.targetSet.has(parsedSubject.kind)) return reject('invalid_target_kind');
      if (row.expiresAt !== null && gameSec >= row.expiresAt) continue;

      const stacks = row.stacks;
      for (let m = 0; m < def.modifiers.length; m += 1) {
        const mod = def.modifiers[m];
        if (!base.has(mod.field)) base.set(mod.field, 0);
        if (mod.op === 'add') {
          const nextAdd = (add.get(mod.field) ?? 0) + mod.value * stacks;
          if (!Number.isFinite(nextAdd)) return reject('numeric_overflow');
          add.set(mod.field, nextAdd);
        } else {
          const nextMul = (mul.get(mod.field) ?? 1) * (mod.value ** stacks);
          if (!Number.isFinite(nextMul)) return reject('numeric_overflow');
          mul.set(mod.field, nextMul);
        }
      }
      for (let t = 0; t < def.tags.length; t += 1) {
        tagSet.add(def.tags[t]);
      }
      active.push(Object.freeze({
        targetKey: row.targetKey,
        effectId: row.effectId,
        sourceKey: row.sourceKey,
        stacks,
        expiresAt: row.expiresAt,
        unit: def.unit,
        remainingSec: row.expiresAt === null ? null : normalizeZero(row.expiresAt - gameSec),
      }));
    }

    const sortedFields = [...base.keys()].sort(compareCodePoint);
    const values = {};
    for (let i = 0; i < sortedFields.length; i += 1) {
      const field = sortedFields[i];
      const summed = base.get(field) + (add.get(field) ?? 0);
      const computed = summed * (mul.get(field) ?? 1);
      if (!Number.isFinite(summed) || !Number.isFinite(computed)) return reject('numeric_overflow');
      Object.defineProperty(values, field, {
        value: normalizeZero(computed),
        enumerable: true,
        writable: true,
        configurable: true,
      });
    }

    return Object.freeze({
      values: Object.freeze(values),
      tags: Object.freeze([...tagSet].sort(compareCodePoint)),
      active: Object.freeze(active),
    });
  }

  return Object.freeze({ reduce, query, validate });
}
