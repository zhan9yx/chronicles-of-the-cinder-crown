/**
 * @file scripts/engineering/lib/detail-regression.mjs
 * Turn 23 (WP-23AX / A17) generic, read-only, deterministic pre-intake detail
 * regression checker (`docs/TURN23_WORLD_MODEL_PLAN.md` sections 1 and 8).
 *
 * Guarantees:
 * - Pure in-memory comparison with zero file I/O, zero asset imports, and zero
 *   mutation of caller inputs. Every returned payload is deeply frozen.
 * - Reads strictly own enumerable data properties only. Rejects getters and
 *   setters without invoking them, non-enumerable properties, symbol keys,
 *   dangerous keys (`__proto__`, `constructor`, `prototype`), non-plain
 *   objects, sparse arrays, extra own properties on arrays, circular
 *   references, non-finite numbers, undefined/function/bigint/symbol values,
 *   excessive depth/size, implicit numeric/boolean coercions, and unknown
 *   schema versions or fields.
 * - Pairs records strictly by `(id, lod, measureVersion, scale)`. Incomplete
 *   records, missing measured truth (`null`, `estimated`, `unknown`,
 *   `measured: false`, or error records), mismatched IDs/LODs/versions/scales,
 *   duplicates, unmatched baseline/candidate entries, voxel coarsening, bounds
 *   drift/shift beyond tolerance, and proven relief/paint detail loss are
 *   always blocked.
 * - Intercepts vertex or distinct-color decreases under matching conditions
 *   with exact absolute and relative drop evidence. When there are zero hard
 *   blockers and verifiable per-record `equivalenceEvidence` covers every
 *   decreased metric, reports `verdict: 'review_required'` (`ok: false`,
 *   `eligibleForReview: true`) instead of auto-passing.
 * - Forbids global exemptions/waivers at every layer (options, envelope,
 *   record, and equivalence evidence).
 */

export const DETAIL_REGRESSION_SCHEMA_VERSION = 1;

const MAX_DEPTH = 24;
const MAX_NODES = 200000;
const MAX_ARRAY_LENGTH = 10000;
const MAX_OBJECT_KEYS = 128;
const MAX_STRING_LENGTH = 4096;
const MAX_EVIDENCE_TOKENS = 64;
const MAX_CONDITION_KEYS = 32;
const MAX_RECORD_ISSUES = 64;
const MAX_NEAR_MATCHES = 100;

const MAX_LOD = 8;
const MAX_VOXEL_SIZE_METERS = 16;
const MAX_SCALE_FACTOR = 1024;
const MAX_COUNT_VALUE = 100000000;

const VOXEL_SIZE_EPS = 1e-6;
const SCALE_EPS = 1e-9;
const BOUNDS_SIZE_CONSISTENCY_EPS = 1e-4;
const MAX_BOUNDS_DRIFT_RATIO = 0.08;
const SMALL_BOUNDS_AXIS_METERS = 0.05;

const CANONICAL_ID_RE = /^[a-zA-Z0-9][a-zA-Z0-9_.:-]{0,127}$/;
const FILENAME_SUFFIX_RE = /\.(?:m?js|cjs|json|tsx?|jsx|png|webp|glb|gltf)$/i;
const CANONICAL_TOKEN_RE = /^[a-zA-Z0-9][a-zA-Z0-9_.:/-]{0,63}$/;
const STRICT_NUMERIC_STR_RE = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;
const SHA256_HEX_RE = /^[0-9a-f]{64}$/;
const URL_SCHEME_RE = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;
const CONTROL_CHAR_RE = /[\u0000-\u001f\u007f]/;
const ARRAY_INDEX_RE = /^(?:0|[1-9]\d*)$/;

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const FORBIDDEN_EXEMPTION_KEYS = new Set([
  'waive',
  'waived',
  'waiver',
  'waivers',
  'waiveAll',
  'exempt',
  'exempted',
  'exemption',
  'exemptions',
  'global',
  'globalExemption',
  'globalWaiver',
  'allowRegression',
  'allowAllRegressions',
  'allowCoarsening',
  'allowDetailLoss',
  'ignoreRegression',
  'ignoreRegressions',
  'ignoreVertexDrop',
  'ignoreColorDrop',
  'skip',
  'skipChecks',
  'skipVoxelCheck',
  'skipDetailCheck',
  'skipBoundsCheck',
  'bypass',
  'forcePass',
  'disableGate',
  'minVertexRetentionRatio',
  'minColorRetentionRatio',
  'maxBoundsDriftRatio',
  'scope',
]);

const ALLOWED_ENVELOPE_KEYS = new Set([
  'schemaVersion',
  'version',
  'records',
  'rows',
  'packId',
  'source',
  'reportId',
  'commit',
  'capturedAtUtc',
  'generatedAtUtc',
]);

const ALLOWED_RECORD_KEYS = new Set([
  'schemaVersion',
  'id',
  'entryId',
  'lod',
  'lodLevel',
  'measureVersion',
  'scale',
  'voxelSizeMeters',
  'bounds',
  'vertices',
  'vertexCount',
  'distinctColors',
  'relief',
  'hasRelief',
  'hasArchitecturalRelief',
  'paint',
  'hasPaint',
  'status',
  'measured',
  'error',
  'packId',
  'category',
  'buildHash',
  'digest',
  'inputDigest',
  'source',
  'capturedAtUtc',
  'conditions',
  'equivalenceEvidence',
]);

const ALLOWED_METRIC_WRAPPER_KEYS = new Set([
  'value',
  'status',
  'unit',
  'source',
  'note',
  'reason',
  'basis',
]);

const ALLOWED_SCALE_OBJECT_KEYS = new Set([
  'units',
  'factor',
  'referenceMeters',
]);

const ALLOWED_BOUNDS_KEYS = new Set(['min', 'max', 'size']);
const ALLOWED_VEC3_KEYS = new Set(['x', 'y', 'z']);

const ALLOWED_RELIEF_KEYS = new Set([
  'present',
  'status',
  'methods',
  'calls',
  'count',
  'source',
]);

const ALLOWED_PAINT_KEYS = new Set([
  'present',
  'status',
  'presets',
  'count',
  'source',
]);

const ALLOWED_EQUIVALENCE_KEYS = new Set([
  'id',
  'lod',
  'measureVersion',
  'scale',
  'equivalentFineness',
  'metrics',
  'kind',
  'artifactRef',
  'artifactSha256',
  'beforeDigest',
  'afterDigest',
  'summary',
]);

const ALLOWED_EQUIVALENCE_KINDS = new Set([
  'render_diff',
  'surface_parity',
  'silhouette_audit',
  'mesher_dedup_proof',
  'independent_review_bundle',
]);

const ALLOWED_EQUIVALENCE_METRICS = new Set([
  'vertices',
  'distinctColors',
]);

const LENGTH_UNITS = new Set(['m', 'meter', 'meters']);
const VERTEX_UNITS = new Set(['vertices', 'vertex', 'count']);
const COLOR_UNITS = new Set(['colors', 'color', 'distinct_colors', 'count']);

function hasOwn(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

function compareStrings(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

function cleanZero(n) {
  return Object.is(n, -0) || n === 0 ? 0 : n;
}

function round3(n) {
  return cleanZero(Number(n.toFixed(3)));
}

function round6(n) {
  return cleanZero(Number(n.toFixed(6)));
}

function round9(n) {
  return cleanZero(Number(n.toFixed(9)));
}

function isPlainObject(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isTrimmedNonEmpty(value, maxLen = 256) {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= maxLen &&
    value === value.trim() &&
    !CONTROL_CHAR_RE.test(value)
  );
}

function isCanonicalToken(value, maxLen = 64) {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= maxLen &&
    CANONICAL_TOKEN_RE.test(value) &&
    !value.includes('..') &&
    !DANGEROUS_KEYS.has(value)
  );
}

function isCanonicalEntryId(value) {
  if (typeof value !== 'string') return false;
  if (!CANONICAL_ID_RE.test(value)) return false;
  if (value.includes('..')) return false;
  if (FILENAME_SUFFIX_RE.test(value)) return false;
  if (DANGEROUS_KEYS.has(value)) return false;
  return true;
}

function isSha256Hex(value) {
  return typeof value === 'string' && SHA256_HEX_RE.test(value);
}

function isSafeRelativeArtifactRef(value) {
  if (!isTrimmedNonEmpty(value, 512)) return false;
  if (value.startsWith('/') || value.includes('\\')) return false;
  if (URL_SCHEME_RE.test(value)) return false;
  if (value.includes('?') || value.includes('#')) return false;
  const segments = value.split('/');
  for (let i = 0; i < segments.length; i += 1) {
    const seg = segments[i];
    if (seg === '' || seg === '.' || seg === '..') return false;
  }
  return true;
}

function deepFreeze(value, seen = new Set()) {
  if (value === null || typeof value !== 'object' || seen.has(value)) return value;
  seen.add(value);
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      deepFreeze(value[i], seen);
    }
  } else {
    const keys = Object.keys(value);
    for (let i = 0; i < keys.length; i += 1) {
      deepFreeze(value[keys[i]], seen);
    }
  }
  return Object.freeze(value);
}

function canonicalJson(value) {
  if (value === null || typeof value === 'boolean' || typeof value === 'string') {
    return JSON.stringify(value);
  }
  if (typeof value === 'number') {
    return JSON.stringify(cleanZero(value));
  }
  if (Array.isArray(value)) {
    const items = [];
    for (let i = 0; i < value.length; i += 1) {
      items.push(canonicalJson(value[i]));
    }
    return `[${items.join(',')}]`;
  }
  const keys = Object.keys(value).sort(compareStrings);
  const parts = [];
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    parts.push(`${JSON.stringify(k)}:${canonicalJson(value[k])}`);
  }
  return `{${parts.join(',')}}`;
}

function inspectPureData(value, side, pathStr, depth, stack, state) {
  if (depth > MAX_DEPTH) {
    return { ok: false, reason: 'max_depth_exceeded', side, path: pathStr };
  }
  state.nodes += 1;
  if (state.nodes > MAX_NODES) {
    return { ok: false, reason: 'max_nodes_exceeded', side, path: pathStr };
  }
  if (value === null || typeof value === 'boolean') return { ok: true };
  if (typeof value === 'string') {
    if (value.length > MAX_STRING_LENGTH) {
      return { ok: false, reason: 'string_too_long', side, path: pathStr, maxLength: MAX_STRING_LENGTH };
    }
    return { ok: true };
  }
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      return { ok: false, reason: 'non_finite_number', side, path: pathStr };
    }
    return { ok: true };
  }
  if (
    value === undefined ||
    typeof value === 'function' ||
    typeof value === 'symbol' ||
    typeof value === 'bigint'
  ) {
    return { ok: false, reason: 'invalid_value_type', side, path: pathStr, actualType: typeof value };
  }
  if (stack.has(value)) {
    return { ok: false, reason: 'circular_reference', side, path: pathStr };
  }
  if (Array.isArray(value)) {
    if (value.length > MAX_ARRAY_LENGTH) {
      return { ok: false, reason: 'array_too_long', side, path: pathStr, maxLength: MAX_ARRAY_LENGTH };
    }
    const ownKeys = Reflect.ownKeys(value);
    for (let i = 0; i < ownKeys.length; i += 1) {
      const k = ownKeys[i];
      if (typeof k === 'symbol') {
        return { ok: false, reason: 'symbol_key_forbidden', side, path: pathStr };
      }
      if (k === 'length') continue;
      if (DANGEROUS_KEYS.has(k)) {
        return { ok: false, reason: 'dangerous_key', side, path: `${pathStr}.${k}`, key: k };
      }
      if (!ARRAY_INDEX_RE.test(k) || Number(k) >= value.length) {
        return { ok: false, reason: 'invalid_array_property', side, path: `${pathStr}.${k}`, key: k };
      }
    }
    stack.add(value);
    for (let i = 0; i < value.length; i += 1) {
      const idxKey = String(i);
      const desc = Object.getOwnPropertyDescriptor(value, idxKey);
      if (!desc) {
        stack.delete(value);
        return { ok: false, reason: 'sparse_array', side, path: `${pathStr}[${i}]` };
      }
      if (typeof desc.get === 'function' || typeof desc.set === 'function' || !hasOwn(desc, 'value')) {
        stack.delete(value);
        return { ok: false, reason: 'accessor_forbidden', side, path: `${pathStr}[${i}]` };
      }
      if (!desc.enumerable) {
        stack.delete(value);
        return { ok: false, reason: 'non_enumerable_property', side, path: `${pathStr}[${i}]` };
      }
      const sub = inspectPureData(desc.value, side, `${pathStr}[${i}]`, depth + 1, stack, state);
      if (!sub.ok) {
        stack.delete(value);
        return sub;
      }
    }
    stack.delete(value);
    return { ok: true };
  }
  if (!isPlainObject(value)) {
    const tag = Object.prototype.toString.call(value);
    return { ok: false, reason: 'non_plain_object', side, path: pathStr, objectTag: tag };
  }
  const ownKeys = Reflect.ownKeys(value);
  if (ownKeys.length > MAX_OBJECT_KEYS) {
    return { ok: false, reason: 'object_too_many_keys', side, path: pathStr, maxKeys: MAX_OBJECT_KEYS };
  }
  stack.add(value);
  for (let i = 0; i < ownKeys.length; i += 1) {
    const k = ownKeys[i];
    if (typeof k === 'symbol') {
      stack.delete(value);
      return { ok: false, reason: 'symbol_key_forbidden', side, path: pathStr };
    }
    const keyPath = `${pathStr}.${k}`;
    if (DANGEROUS_KEYS.has(k)) {
      stack.delete(value);
      return { ok: false, reason: 'dangerous_key', side, path: keyPath, key: k };
    }
    const desc = Object.getOwnPropertyDescriptor(value, k);
    if (!desc) {
      stack.delete(value);
      return { ok: false, reason: 'invalid_property_descriptor', side, path: keyPath, key: k };
    }
    if (typeof desc.get === 'function' || typeof desc.set === 'function' || !hasOwn(desc, 'value')) {
      stack.delete(value);
      return { ok: false, reason: 'accessor_forbidden', side, path: keyPath, key: k };
    }
    if (!desc.enumerable) {
      stack.delete(value);
      return { ok: false, reason: 'non_enumerable_property', side, path: keyPath, key: k };
    }
    const sub = inspectPureData(desc.value, side, keyPath, depth + 1, stack, state);
    if (!sub.ok) {
      stack.delete(value);
      return sub;
    }
  }
  stack.delete(value);
  return { ok: true };
}

function pushIssue(issues, code, field, detail) {
  if (issues.length >= MAX_RECORD_ISSUES) return;
  issues.push(Object.assign({ code, field }, detail || {}));
}

function checkAllowedKeys(obj, allowed, prefix, issues) {
  const keys = Object.keys(obj).sort(compareStrings);
  let hasForbidden = false;
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    const field = prefix ? `${prefix}.${k}` : k;
    if (FORBIDDEN_EXEMPTION_KEYS.has(k)) {
      pushIssue(issues, 'global_exemption_forbidden', field, { key: k });
      hasForbidden = true;
      continue;
    }
    if (!allowed.has(k)) {
      pushIssue(issues, 'unknown_field', field, { key: k });
    }
  }
  return hasForbidden;
}

function readAliasField(obj, names, canonicalName, issues, prefix) {
  const field = prefix ? `${prefix}.${canonicalName}` : canonicalName;
  const present = [];
  for (let i = 0; i < names.length; i += 1) {
    const name = names[i];
    if (hasOwn(obj, name)) {
      present.push({ name, value: obj[name] });
    }
  }
  if (present.length === 0) return { found: false, value: null, conflict: false };
  if (present.length > 1) {
    const first = canonicalJson(present[0].value);
    for (let i = 1; i < present.length; i += 1) {
      if (canonicalJson(present[i].value) !== first) {
        pushIssue(issues, 'conflicting_field_aliases', field, {
          fields: present.map((p) => p.name),
        });
        return { found: true, value: null, conflict: true };
      }
    }
  }
  return { found: true, value: present[0].value, conflict: false };
}

function unwrapObservedMetric(raw, field, allowedUnits, issues) {
  if (raw === null) {
    pushIssue(issues, 'missing_measured_truth', field, { reason: 'null_value' });
    return { ok: false, value: null };
  }
  if (!isPlainObject(raw)) {
    return { ok: true, value: raw };
  }
  checkAllowedKeys(raw, ALLOWED_METRIC_WRAPPER_KEYS, field, issues);
  if (!hasOwn(raw, 'status') || typeof raw.status !== 'string') {
    pushIssue(issues, 'invalid_metric_status', `${field}.status`);
    return { ok: false, value: null };
  }
  if (raw.status === 'estimated') {
    pushIssue(issues, 'missing_measured_truth', field, { status: 'estimated' });
    return { ok: false, value: null };
  }
  if (raw.status === 'unknown') {
    pushIssue(issues, 'missing_measured_truth', field, { status: 'unknown' });
    return { ok: false, value: null };
  }
  if (raw.status !== 'observed') {
    pushIssue(issues, 'invalid_metric_status', `${field}.status`, { status: raw.status });
    return { ok: false, value: null };
  }
  if (hasOwn(raw, 'unit')) {
    if (typeof raw.unit !== 'string' || (allowedUnits && !allowedUnits.has(raw.unit))) {
      pushIssue(issues, 'invalid_metric_unit', `${field}.unit`, { unit: raw.unit });
      return { ok: false, value: null };
    }
  }
  if (!hasOwn(raw, 'value') || raw.value === null) {
    pushIssue(issues, 'missing_measured_truth', `${field}.value`, { reason: 'null_or_missing_observed_value' });
    return { ok: false, value: null };
  }
  return { ok: true, value: raw.value };
}

function parsePositiveNumber(raw, field, maxVal, issues) {
  if (typeof raw === 'string' && STRICT_NUMERIC_STR_RE.test(raw.trim())) {
    pushIssue(issues, 'implicit_numeric_string', field, { actualType: 'string' });
    return null;
  }
  if (typeof raw !== 'number' || !Number.isFinite(raw)) {
    pushIssue(issues, 'invalid_field_type', field, { expected: 'positive_number', actualType: typeof raw });
    return null;
  }
  if (raw <= 0 || raw > maxVal) {
    pushIssue(issues, 'invalid_field_value', field, { value: cleanZero(raw), minExclusive: 0, max: maxVal });
    return null;
  }
  return cleanZero(raw);
}

function parsePositiveSafeInt(raw, field, maxVal, issues) {
  if (typeof raw === 'string' && STRICT_NUMERIC_STR_RE.test(raw.trim())) {
    pushIssue(issues, 'implicit_numeric_string', field, { actualType: 'string' });
    return null;
  }
  if (typeof raw !== 'number' || !Number.isSafeInteger(raw)) {
    pushIssue(issues, 'invalid_field_type', field, { expected: 'positive_safe_integer', actualType: typeof raw });
    return null;
  }
  if (raw <= 0 || raw > maxVal) {
    pushIssue(issues, 'invalid_field_value', field, { value: raw, min: 1, max: maxVal });
    return null;
  }
  return raw;
}

function parseNonNegSafeInt(raw, field, maxVal, issues) {
  if (typeof raw === 'string' && STRICT_NUMERIC_STR_RE.test(raw.trim())) {
    pushIssue(issues, 'implicit_numeric_string', field, { actualType: 'string' });
    return null;
  }
  if (typeof raw !== 'number' || !Number.isSafeInteger(raw)) {
    pushIssue(issues, 'invalid_field_type', field, { expected: 'non_negative_safe_integer', actualType: typeof raw });
    return null;
  }
  if (raw < 0 || raw > maxVal) {
    pushIssue(issues, 'invalid_field_value', field, { value: cleanZero(raw), min: 0, max: maxVal });
    return null;
  }
  return cleanZero(raw);
}

function parseMeasureVersion(raw, field, issues) {
  if (raw === null) {
    pushIssue(issues, 'missing_measured_truth', field);
    return null;
  }
  if (typeof raw === 'number') {
    if (!Number.isSafeInteger(raw) || raw < 1) {
      pushIssue(issues, 'invalid_field_value', field, { expected: 'positive_safe_integer' });
      return null;
    }
    return raw;
  }
  if (typeof raw === 'string') {
    if (STRICT_NUMERIC_STR_RE.test(raw.trim())) {
      pushIssue(issues, 'implicit_numeric_string', field);
      return null;
    }
    if (!isCanonicalToken(raw, 64)) {
      pushIssue(issues, 'invalid_field_value', field, { expected: 'canonical_version_token' });
      return null;
    }
    return raw;
  }
  pushIssue(issues, 'invalid_field_type', field, {
    expected: 'positive_safe_integer_or_canonical_string',
    actualType: typeof raw,
  });
  return null;
}

function parseScale(raw, field, issues) {
  if (raw === null) {
    pushIssue(issues, 'missing_measured_truth', field);
    return null;
  }
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw) || raw <= 0 || raw > MAX_SCALE_FACTOR) {
      pushIssue(issues, 'invalid_field_value', field, { expected: 'positive_scale_number', max: MAX_SCALE_FACTOR });
      return null;
    }
    return { kind: 'number', value: cleanZero(raw) };
  }
  if (typeof raw === 'string') {
    if (STRICT_NUMERIC_STR_RE.test(raw.trim())) {
      pushIssue(issues, 'implicit_numeric_string', field);
      return null;
    }
    if (!isCanonicalToken(raw, 64)) {
      pushIssue(issues, 'invalid_field_value', field, { expected: 'canonical_scale_token' });
      return null;
    }
    return { kind: 'string', value: raw };
  }
  if (isPlainObject(raw)) {
    checkAllowedKeys(raw, ALLOWED_SCALE_OBJECT_KEYS, field, issues);
    if (!hasOwn(raw, 'units')) {
      pushIssue(issues, 'missing_required_field', `${field}.units`);
      return null;
    }
    if (!hasOwn(raw, 'factor')) {
      pushIssue(issues, 'missing_required_field', `${field}.factor`);
      return null;
    }
    if (!isCanonicalToken(raw.units, 32) || STRICT_NUMERIC_STR_RE.test(raw.units)) {
      pushIssue(issues, 'invalid_field_value', `${field}.units`);
      return null;
    }
    const factor = parsePositiveNumber(raw.factor, `${field}.factor`, MAX_SCALE_FACTOR, issues);
    if (factor === null) return null;
    let referenceMeters = null;
    if (hasOwn(raw, 'referenceMeters')) {
      referenceMeters = parsePositiveNumber(raw.referenceMeters, `${field}.referenceMeters`, MAX_SCALE_FACTOR, issues);
      if (referenceMeters === null) return null;
    }
    return {
      kind: 'object',
      units: raw.units,
      factor,
      referenceMeters,
    };
  }
  pushIssue(issues, 'invalid_field_type', field, {
    expected: 'number_string_or_scale_object',
    actualType: typeof raw,
  });
  return null;
}

function publicScaleValue(scale) {
  if (!scale) return null;
  if (scale.kind === 'number' || scale.kind === 'string') return scale.value;
  const out = { units: scale.units, factor: scale.factor };
  if (scale.referenceMeters !== null) out.referenceMeters = scale.referenceMeters;
  return out;
}

function canonicalScaleKey(scale) {
  if (scale.kind === 'number') {
    return { kind: 'number', value: round9(scale.value) };
  }
  if (scale.kind === 'string') {
    return { kind: 'string', value: scale.value };
  }
  return {
    kind: 'object',
    units: scale.units,
    factor: round9(scale.factor),
    referenceMeters: scale.referenceMeters === null ? null : round9(scale.referenceMeters),
  };
}

function scalesEqual(a, b) {
  if (!a || !b || a.kind !== b.kind) return false;
  if (a.kind === 'number') return Math.abs(a.value - b.value) <= SCALE_EPS;
  if (a.kind === 'string') return a.value === b.value;
  if (a.units !== b.units) return false;
  if (Math.abs(a.factor - b.factor) > SCALE_EPS) return false;
  if (a.referenceMeters === null && b.referenceMeters === null) return true;
  if (a.referenceMeters === null || b.referenceMeters === null) return false;
  return Math.abs(a.referenceMeters - b.referenceMeters) <= SCALE_EPS;
}

function parseVec3(raw, field, issues) {
  if (!isPlainObject(raw)) {
    pushIssue(issues, 'invalid_field_type', field, { expected: 'vec3_object' });
    return null;
  }
  checkAllowedKeys(raw, ALLOWED_VEC3_KEYS, field, issues);
  const out = {};
  let valid = true;
  for (const axis of ['x', 'y', 'z']) {
    if (!hasOwn(raw, axis)) {
      pushIssue(issues, 'missing_required_field', `${field}.${axis}`);
      valid = false;
      continue;
    }
    const v = raw[axis];
    if (typeof v === 'string' && STRICT_NUMERIC_STR_RE.test(v.trim())) {
      pushIssue(issues, 'implicit_numeric_string', `${field}.${axis}`);
      valid = false;
      continue;
    }
    if (typeof v !== 'number' || !Number.isFinite(v)) {
      pushIssue(issues, 'invalid_field_type', `${field}.${axis}`, { expected: 'finite_number' });
      valid = false;
      continue;
    }
    out[axis] = cleanZero(v);
  }
  return valid ? out : null;
}

function parseBounds(raw, field, issues) {
  if (raw === null) {
    pushIssue(issues, 'missing_measured_truth', field);
    return null;
  }
  if (!isPlainObject(raw)) {
    pushIssue(issues, 'invalid_field_type', field, { expected: 'bounds_object' });
    return null;
  }
  let target = raw;
  if (hasOwn(raw, 'status') || (hasOwn(raw, 'value') && !hasOwn(raw, 'min') && !hasOwn(raw, 'max'))) {
    const unwrapped = unwrapObservedMetric(raw, field, LENGTH_UNITS, issues);
    if (!unwrapped.ok) return null;
    if (!isPlainObject(unwrapped.value)) {
      pushIssue(issues, 'invalid_field_type', `${field}.value`, { expected: 'bounds_object' });
      return null;
    }
    target = unwrapped.value;
  }
  checkAllowedKeys(target, ALLOWED_BOUNDS_KEYS, field, issues);
  if (!hasOwn(target, 'min')) {
    pushIssue(issues, 'missing_required_field', `${field}.min`);
  }
  if (!hasOwn(target, 'max')) {
    pushIssue(issues, 'missing_required_field', `${field}.max`);
  }
  const min = hasOwn(target, 'min') ? parseVec3(target.min, `${field}.min`, issues) : null;
  const max = hasOwn(target, 'max') ? parseVec3(target.max, `${field}.max`, issues) : null;
  if (!min || !max) return null;

  const size = {};
  let valid = true;
  for (const axis of ['x', 'y', 'z']) {
    if (max[axis] < min[axis]) {
      pushIssue(issues, 'invalid_bounds_inverted', `${field}.${axis}`, {
        min: min[axis],
        max: max[axis],
      });
      valid = false;
      continue;
    }
    const len = max[axis] - min[axis];
    if (len <= 0) {
      pushIssue(issues, 'invalid_bounds_degenerate', `${field}.${axis}`, {
        min: min[axis],
        max: max[axis],
      });
      valid = false;
      continue;
    }
    size[axis] = cleanZero(len);
  }
  if (!valid) return null;

  if (hasOwn(target, 'size')) {
    const declared = parseVec3(target.size, `${field}.size`, issues);
    if (!declared) return null;
    for (const axis of ['x', 'y', 'z']) {
      if (Math.abs(declared[axis] - size[axis]) > BOUNDS_SIZE_CONSISTENCY_EPS) {
        pushIssue(issues, 'inconsistent_bounds_size', `${field}.size.${axis}`, {
          declared: declared[axis],
          computed: round6(size[axis]),
        });
        valid = false;
      }
    }
    if (!valid) return null;
  }

  return { min, max, size };
}

function parseTokenList(raw, field, issues, allowedSet = null) {
  if (!Array.isArray(raw)) {
    pushIssue(issues, 'invalid_field_type', field, { expected: 'string_array' });
    return null;
  }
  if (raw.length > MAX_EVIDENCE_TOKENS) {
    pushIssue(issues, 'array_too_long', field, { maxLength: MAX_EVIDENCE_TOKENS });
    return null;
  }
  const seen = new Set();
  const out = [];
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (!isCanonicalToken(item, 64)) {
      pushIssue(issues, 'invalid_field_value', `${field}[${i}]`, { expected: 'canonical_token' });
      return null;
    }
    if (allowedSet && !allowedSet.has(item)) {
      pushIssue(issues, 'invalid_field_value', `${field}[${i}]`, { value: item });
      return null;
    }
    if (seen.has(item)) {
      pushIssue(issues, 'duplicate_evidence_token', `${field}[${i}]`, { token: item });
      return null;
    }
    seen.add(item);
    out.push(item);
  }
  out.sort(compareStrings);
  return out;
}

function parseDetailEvidence(raw, field, kind, issues) {
  if (raw === null) {
    pushIssue(issues, 'missing_measured_truth', field);
    return null;
  }
  if (typeof raw === 'boolean') {
    return {
      present: raw,
      tokens: [],
      count: null,
      source: null,
    };
  }
  if (!isPlainObject(raw)) {
    pushIssue(issues, 'invalid_field_type', field, { expected: 'boolean_or_evidence_object', actualType: typeof raw });
    return null;
  }
  const allowed = kind === 'relief' ? ALLOWED_RELIEF_KEYS : ALLOWED_PAINT_KEYS;
  checkAllowedKeys(raw, allowed, field, issues);

  if (hasOwn(raw, 'status')) {
    if (typeof raw.status !== 'string') {
      pushIssue(issues, 'invalid_metric_status', `${field}.status`);
      return null;
    }
    if (raw.status === 'estimated' || raw.status === 'unknown') {
      pushIssue(issues, 'missing_measured_truth', field, { status: raw.status });
      return null;
    }
    if (raw.status !== 'observed') {
      pushIssue(issues, 'invalid_metric_status', `${field}.status`, { status: raw.status });
      return null;
    }
  }

  if (!hasOwn(raw, 'present')) {
    pushIssue(issues, 'missing_required_field', `${field}.present`);
    return null;
  }
  if (raw.present === null) {
    pushIssue(issues, 'missing_measured_truth', `${field}.present`);
    return null;
  }
  if (typeof raw.present !== 'boolean') {
    pushIssue(issues, 'invalid_field_type', `${field}.present`, { expected: 'boolean', actualType: typeof raw.present });
    return null;
  }

  const tokenField = kind === 'relief' ? 'methods' : 'presets';
  let tokens = [];
  let hasExplicitTokens = false;
  if (kind === 'relief') {
    const alias = readAliasField(raw, ['methods', 'calls'], 'methods', issues, field);
    if (alias.conflict) return null;
    if (alias.found) {
      hasExplicitTokens = true;
      const parsed = parseTokenList(alias.value, `${field}.methods`, issues);
      if (!parsed) return null;
      tokens = parsed;
    }
  } else if (hasOwn(raw, 'presets')) {
    hasExplicitTokens = true;
    const parsed = parseTokenList(raw.presets, `${field}.presets`, issues);
    if (!parsed) return null;
    tokens = parsed;
  }

  let count = null;
  if (hasOwn(raw, 'count')) {
    count = parseNonNegSafeInt(raw.count, `${field}.count`, MAX_COUNT_VALUE, issues);
    if (count === null) return null;
  }

  let source = null;
  if (hasOwn(raw, 'source')) {
    if (!isTrimmedNonEmpty(raw.source, 256)) {
      pushIssue(issues, 'invalid_field_value', `${field}.source`);
      return null;
    }
    source = raw.source;
  }

  if (!raw.present && (tokens.length > 0 || (count !== null && count > 0))) {
    pushIssue(issues, 'contradictory_detail_evidence', field, {
      present: false,
      tokenField,
      tokenCount: tokens.length,
      count,
    });
    return null;
  }
  if (raw.present && count !== null && count === 0) {
    pushIssue(issues, 'contradictory_detail_evidence', field, {
      present: true,
      count: 0,
    });
    return null;
  }
  if (raw.present && hasExplicitTokens && tokens.length === 0) {
    pushIssue(issues, 'contradictory_detail_evidence', field, {
      present: true,
      tokenField,
      tokenCount: 0,
    });
    return null;
  }

  return {
    present: raw.present,
    tokens,
    count,
    source,
  };
}

function parseConditions(raw, field, issues) {
  if (!isPlainObject(raw)) {
    pushIssue(issues, 'invalid_field_type', field, { expected: 'plain_object' });
    return null;
  }
  const keys = Object.keys(raw).sort(compareStrings);
  if (keys.length > MAX_CONDITION_KEYS) {
    pushIssue(issues, 'object_too_many_keys', field, { maxKeys: MAX_CONDITION_KEYS });
    return null;
  }
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (FORBIDDEN_EXEMPTION_KEYS.has(k)) {
      pushIssue(issues, 'global_exemption_forbidden', `${field}.${k}`, { key: k });
      return null;
    }
    if (!isCanonicalToken(k, 64)) {
      pushIssue(issues, 'invalid_field_value', `${field}.${k}`, { expected: 'canonical_condition_key' });
      return null;
    }
    const v = raw[k];
    if (typeof v === 'string') {
      if (!isTrimmedNonEmpty(v, 256)) {
        pushIssue(issues, 'invalid_field_value', `${field}.${k}`);
        return null;
      }
      out[k] = v;
    } else if (typeof v === 'number' && Number.isFinite(v)) {
      out[k] = cleanZero(v);
    } else if (typeof v === 'boolean') {
      out[k] = v;
    } else {
      pushIssue(issues, 'invalid_field_type', `${field}.${k}`, { expected: 'string_number_or_boolean' });
      return null;
    }
  }
  return out;
}

function parseEquivalenceEvidence(raw, field, issues) {
  if (!isPlainObject(raw)) {
    pushIssue(issues, 'invalid_equivalence_evidence', field, { expected: 'plain_object' });
    return null;
  }
  checkAllowedKeys(raw, ALLOWED_EQUIVALENCE_KEYS, field, issues);

  if (hasOwn(raw, 'id') && raw.id === '*') {
    pushIssue(issues, 'global_exemption_forbidden', `${field}.id`, { value: '*' });
    return null;
  }

  const required = [
    'id',
    'lod',
    'measureVersion',
    'scale',
    'equivalentFineness',
    'metrics',
    'kind',
    'artifactRef',
    'artifactSha256',
    'beforeDigest',
    'afterDigest',
    'summary',
  ];
  let missing = false;
  for (let i = 0; i < required.length; i += 1) {
    if (!hasOwn(raw, required[i])) {
      pushIssue(issues, 'invalid_equivalence_evidence', `${field}.${required[i]}`, { reason: 'missing_field' });
      missing = true;
    }
  }
  if (missing) return null;

  if (!isCanonicalEntryId(raw.id)) {
    pushIssue(issues, 'invalid_equivalence_evidence', `${field}.id`, { reason: 'invalid_entry_id' });
    return null;
  }
  const lod = parseNonNegSafeInt(raw.lod, `${field}.lod`, MAX_LOD, issues);
  const measureVersion = parseMeasureVersion(raw.measureVersion, `${field}.measureVersion`, issues);
  const scale = parseScale(raw.scale, `${field}.scale`, issues);
  if (lod === null || measureVersion === null || scale === null) return null;

  if (raw.equivalentFineness !== true) {
    pushIssue(issues, 'invalid_equivalence_evidence', `${field}.equivalentFineness`, {
      reason: 'must_be_true',
      value: raw.equivalentFineness,
    });
    return null;
  }

  const metrics = parseTokenList(raw.metrics, `${field}.metrics`, issues, ALLOWED_EQUIVALENCE_METRICS);
  if (!metrics || metrics.length === 0) {
    pushIssue(issues, 'invalid_equivalence_evidence', `${field}.metrics`, { reason: 'non_empty_metrics_required' });
    return null;
  }

  if (typeof raw.kind !== 'string' || !ALLOWED_EQUIVALENCE_KINDS.has(raw.kind)) {
    pushIssue(issues, 'invalid_equivalence_evidence', `${field}.kind`, { value: raw.kind });
    return null;
  }

  if (!isSafeRelativeArtifactRef(raw.artifactRef)) {
    pushIssue(issues, 'invalid_equivalence_evidence', `${field}.artifactRef`, { reason: 'unsafe_or_invalid_path' });
    return null;
  }

  if (!isSha256Hex(raw.artifactSha256)) {
    pushIssue(issues, 'invalid_equivalence_evidence', `${field}.artifactSha256`, { reason: 'expected_sha256_hex' });
    return null;
  }
  if (!isSha256Hex(raw.beforeDigest)) {
    pushIssue(issues, 'invalid_equivalence_evidence', `${field}.beforeDigest`, { reason: 'expected_sha256_hex' });
    return null;
  }
  if (!isSha256Hex(raw.afterDigest)) {
    pushIssue(issues, 'invalid_equivalence_evidence', `${field}.afterDigest`, { reason: 'expected_sha256_hex' });
    return null;
  }
  if (!isTrimmedNonEmpty(raw.summary, 512) || raw.summary.length < 8) {
    pushIssue(issues, 'invalid_equivalence_evidence', `${field}.summary`, { reason: 'expected_8_to_512_chars' });
    return null;
  }

  return {
    id: raw.id,
    lod,
    measureVersion,
    scale,
    equivalentFineness: true,
    metrics,
    kind: raw.kind,
    artifactRef: raw.artifactRef,
    artifactSha256: raw.artifactSha256,
    beforeDigest: raw.beforeDigest,
    afterDigest: raw.afterDigest,
    summary: raw.summary,
  };
}

function buildPairKey(id, lod, measureVersion, scale) {
  return canonicalJson({
    id,
    lod,
    measureVersion,
    scale: canonicalScaleKey(scale),
  });
}

function publicKeyOf(rec) {
  return {
    id: rec.id,
    lod: rec.lod,
    measureVersion: rec.measureVersion,
    scale: publicScaleValue(rec.scale),
  };
}

function publicDetailOf(ev, kind) {
  const tokenKey = kind === 'relief' ? 'methods' : 'presets';
  const out = {
    present: ev.present,
    [tokenKey]: ev.tokens.slice(),
  };
  if (ev.count !== null) out.count = ev.count;
  if (ev.source !== null) out.source = ev.source;
  return out;
}

function publicEquivalenceOf(ev) {
  if (!ev) return null;
  return {
    id: ev.id,
    lod: ev.lod,
    measureVersion: ev.measureVersion,
    scale: publicScaleValue(ev.scale),
    equivalentFineness: ev.equivalentFineness,
    metrics: ev.metrics.slice(),
    kind: ev.kind,
    artifactRef: ev.artifactRef,
    artifactSha256: ev.artifactSha256,
    beforeDigest: ev.beforeDigest,
    afterDigest: ev.afterDigest,
    summary: ev.summary,
  };
}

function parseRecord(raw, side, index, pathPrefix) {
  const issues = [];
  if (!isPlainObject(raw)) {
    pushIssue(issues, 'non_plain_object', pathPrefix || side, { expected: 'record_object' });
    return { ok: false, side, index, issues };
  }

  checkAllowedKeys(raw, ALLOWED_RECORD_KEYS, '', issues);

  if (hasOwn(raw, 'schemaVersion')) {
    if (raw.schemaVersion !== DETAIL_REGRESSION_SCHEMA_VERSION) {
      pushIssue(issues, 'unknown_schema_version', 'schemaVersion', {
        expected: DETAIL_REGRESSION_SCHEMA_VERSION,
        actual: raw.schemaVersion,
      });
    }
  }

  if (hasOwn(raw, 'status')) {
    if (typeof raw.status !== 'string') {
      pushIssue(issues, 'invalid_metric_status', 'status');
    } else if (raw.status === 'estimated' || raw.status === 'unknown') {
      pushIssue(issues, 'missing_measured_truth', 'status', { status: raw.status });
    } else if (raw.status !== 'observed') {
      pushIssue(issues, 'invalid_metric_status', 'status', { status: raw.status });
    }
  }

  if (hasOwn(raw, 'measured')) {
    if (typeof raw.measured !== 'boolean') {
      pushIssue(issues, 'invalid_field_type', 'measured', { expected: 'boolean' });
    } else if (raw.measured !== true) {
      pushIssue(issues, 'missing_measured_truth', 'measured', { measured: false });
    }
  }

  if (hasOwn(raw, 'error') && raw.error !== null) {
    pushIssue(issues, 'measurement_error_record', 'error', {
      error: typeof raw.error === 'string' ? raw.error.slice(0, 256) : 'non_null_error',
    });
  }

  const idAlias = readAliasField(raw, ['id', 'entryId'], 'id', issues, '');
  let id = null;
  if (!idAlias.found) {
    pushIssue(issues, 'missing_required_field', 'id');
  } else if (!idAlias.conflict) {
    if (idAlias.value === null) {
      pushIssue(issues, 'missing_measured_truth', 'id');
    } else if (!isCanonicalEntryId(idAlias.value)) {
      pushIssue(issues, 'invalid_entry_id', 'id', {
        value: typeof idAlias.value === 'string' ? idAlias.value.slice(0, 128) : typeof idAlias.value,
      });
    } else {
      id = idAlias.value;
    }
  }

  const lodAlias = readAliasField(raw, ['lod', 'lodLevel'], 'lod', issues, '');
  let lod = null;
  if (!lodAlias.found) {
    pushIssue(issues, 'missing_required_field', 'lod');
  } else if (!lodAlias.conflict) {
    if (lodAlias.value === null) {
      pushIssue(issues, 'missing_measured_truth', 'lod');
    } else {
      lod = parseNonNegSafeInt(lodAlias.value, 'lod', MAX_LOD, issues);
    }
  }

  let measureVersion = null;
  if (!hasOwn(raw, 'measureVersion')) {
    pushIssue(issues, 'missing_required_field', 'measureVersion');
  } else {
    measureVersion = parseMeasureVersion(raw.measureVersion, 'measureVersion', issues);
  }

  let scale = null;
  if (!hasOwn(raw, 'scale')) {
    pushIssue(issues, 'missing_required_field', 'scale');
  } else {
    scale = parseScale(raw.scale, 'scale', issues);
  }

  let voxelSizeMeters = null;
  if (!hasOwn(raw, 'voxelSizeMeters')) {
    pushIssue(issues, 'missing_required_field', 'voxelSizeMeters');
  } else {
    const unwrapped = unwrapObservedMetric(raw.voxelSizeMeters, 'voxelSizeMeters', LENGTH_UNITS, issues);
    if (unwrapped.ok) {
      voxelSizeMeters = parsePositiveNumber(unwrapped.value, 'voxelSizeMeters', MAX_VOXEL_SIZE_METERS, issues);
    }
  }

  let bounds = null;
  if (!hasOwn(raw, 'bounds')) {
    pushIssue(issues, 'missing_required_field', 'bounds');
  } else {
    bounds = parseBounds(raw.bounds, 'bounds', issues);
  }

  const vertAlias = readAliasField(raw, ['vertices', 'vertexCount'], 'vertices', issues, '');
  let vertices = null;
  if (!vertAlias.found) {
    pushIssue(issues, 'missing_required_field', 'vertices');
  } else if (!vertAlias.conflict) {
    const unwrapped = unwrapObservedMetric(vertAlias.value, 'vertices', VERTEX_UNITS, issues);
    if (unwrapped.ok) {
      vertices = parsePositiveSafeInt(unwrapped.value, 'vertices', MAX_COUNT_VALUE, issues);
    }
  }

  let distinctColors = null;
  if (!hasOwn(raw, 'distinctColors')) {
    pushIssue(issues, 'missing_required_field', 'distinctColors');
  } else {
    const unwrapped = unwrapObservedMetric(raw.distinctColors, 'distinctColors', COLOR_UNITS, issues);
    if (unwrapped.ok) {
      distinctColors = parsePositiveSafeInt(unwrapped.value, 'distinctColors', MAX_COUNT_VALUE, issues);
    }
  }

  const reliefAlias = readAliasField(
    raw,
    ['relief', 'hasRelief', 'hasArchitecturalRelief'],
    'relief',
    issues,
    ''
  );
  let relief = null;
  if (!reliefAlias.found) {
    pushIssue(issues, 'missing_required_field', 'relief');
  } else if (!reliefAlias.conflict) {
    relief = parseDetailEvidence(reliefAlias.value, 'relief', 'relief', issues);
  }

  const paintAlias = readAliasField(raw, ['paint', 'hasPaint'], 'paint', issues, '');
  let paint = null;
  if (!paintAlias.found) {
    pushIssue(issues, 'missing_required_field', 'paint');
  } else if (!paintAlias.conflict) {
    paint = parseDetailEvidence(paintAlias.value, 'paint', 'paint', issues);
  }

  let packId = null;
  if (hasOwn(raw, 'packId')) {
    if (!isCanonicalEntryId(raw.packId)) {
      pushIssue(issues, 'invalid_field_value', 'packId');
    } else {
      packId = raw.packId;
    }
  }

  let category = null;
  if (hasOwn(raw, 'category')) {
    if (!isCanonicalToken(raw.category, 64)) {
      pushIssue(issues, 'invalid_field_value', 'category');
    } else {
      category = raw.category;
    }
  }

  let buildHash = null;
  if (hasOwn(raw, 'buildHash')) {
    if (!isSha256Hex(raw.buildHash)) {
      pushIssue(issues, 'invalid_field_value', 'buildHash', { expected: 'sha256_hex' });
    } else {
      buildHash = raw.buildHash;
    }
  }

  let digest = null;
  if (hasOwn(raw, 'digest')) {
    if (!isSha256Hex(raw.digest)) {
      pushIssue(issues, 'invalid_field_value', 'digest', { expected: 'sha256_hex' });
    } else {
      digest = raw.digest;
    }
  }

  let inputDigest = null;
  if (hasOwn(raw, 'inputDigest')) {
    if (!isSha256Hex(raw.inputDigest)) {
      pushIssue(issues, 'invalid_field_value', 'inputDigest', { expected: 'sha256_hex' });
    } else {
      inputDigest = raw.inputDigest;
    }
  }

  let source = null;
  if (hasOwn(raw, 'source')) {
    if (!isTrimmedNonEmpty(raw.source, 256)) {
      pushIssue(issues, 'invalid_field_value', 'source');
    } else {
      source = raw.source;
    }
  }

  let capturedAtUtc = null;
  if (hasOwn(raw, 'capturedAtUtc')) {
    if (!isTrimmedNonEmpty(raw.capturedAtUtc, 64)) {
      pushIssue(issues, 'invalid_field_value', 'capturedAtUtc');
    } else {
      capturedAtUtc = raw.capturedAtUtc;
    }
  }

  let conditions = null;
  if (hasOwn(raw, 'conditions')) {
    conditions = parseConditions(raw.conditions, 'conditions', issues);
  }

  let equivalenceEvidence = null;
  if (hasOwn(raw, 'equivalenceEvidence')) {
    if (side === 'before') {
      pushIssue(issues, 'unexpected_before_evidence', 'equivalenceEvidence');
    } else {
      equivalenceEvidence = parseEquivalenceEvidence(raw.equivalenceEvidence, 'equivalenceEvidence', issues);
    }
  }

  if (issues.length > 0) {
    issues.sort((a, b) => compareStrings(a.field, b.field) || compareStrings(a.code, b.code));
    return {
      ok: false,
      side,
      index,
      id: id ?? null,
      issues,
    };
  }

  const pairKey = buildPairKey(id, lod, measureVersion, scale);
  return {
    ok: true,
    record: {
      side,
      index,
      pairKey,
      id,
      lod,
      measureVersion,
      scale,
      voxelSizeMeters,
      bounds,
      vertices,
      distinctColors,
      relief,
      paint,
      packId,
      category,
      buildHash,
      digest,
      inputDigest,
      primaryDigest: buildHash ?? digest ?? inputDigest ?? null,
      source,
      capturedAtUtc,
      conditions,
      equivalenceEvidence,
    },
  };
}

function classifyInput(raw, side) {
  if (Array.isArray(raw)) {
    return { ok: true, mode: 'collection', items: raw, listField: '' };
  }
  if (!isPlainObject(raw)) {
    return { ok: false, reason: 'invalid_input_type', side, expected: 'record_or_collection' };
  }
  const hasRecords = hasOwn(raw, 'records');
  const hasRows = hasOwn(raw, 'rows');
  if (hasRecords || hasRows) {
    const issues = [];
    checkAllowedKeys(raw, ALLOWED_ENVELOPE_KEYS, '', issues);
    if (hasRecords && hasRows) {
      return { ok: false, reason: 'conflicting_collection_fields', side, fields: ['records', 'rows'] };
    }
    const hasSchemaVersion = hasOwn(raw, 'schemaVersion');
    const hasVersion = hasOwn(raw, 'version');
    if (hasSchemaVersion && hasVersion && raw.schemaVersion !== raw.version) {
      return {
        ok: false,
        reason: 'conflicting_schema_version',
        side,
        schemaVersion: raw.schemaVersion,
        version: raw.version,
      };
    }
    if (hasSchemaVersion && raw.schemaVersion !== DETAIL_REGRESSION_SCHEMA_VERSION) {
      return {
        ok: false,
        reason: 'unknown_schema_version',
        side,
        expected: DETAIL_REGRESSION_SCHEMA_VERSION,
        actual: raw.schemaVersion,
      };
    }
    if (hasVersion && raw.version !== DETAIL_REGRESSION_SCHEMA_VERSION) {
      return {
        ok: false,
        reason: 'unknown_schema_version',
        side,
        expected: DETAIL_REGRESSION_SCHEMA_VERSION,
        actual: raw.version,
      };
    }
    if (hasOwn(raw, 'packId') && !isCanonicalEntryId(raw.packId)) {
      pushIssue(issues, 'invalid_field_value', 'packId');
    }
    for (const metaKey of ['source', 'reportId', 'commit', 'capturedAtUtc', 'generatedAtUtc']) {
      if (hasOwn(raw, metaKey) && !isTrimmedNonEmpty(raw[metaKey], 256)) {
        pushIssue(issues, 'invalid_field_value', metaKey);
      }
    }
    if (issues.length > 0) {
      const hasExemption = issues.find((i) => i.code === 'global_exemption_forbidden');
      return {
        ok: false,
        reason: hasExemption ? 'global_exemption_forbidden' : issues[0].code,
        side,
        field: (hasExemption || issues[0]).field,
        issues,
      };
    }
    const listField = hasRecords ? 'records' : 'rows';
    const items = raw[listField];
    if (!Array.isArray(items)) {
      return { ok: false, reason: 'invalid_field_type', side, field: listField, expected: 'array' };
    }
    return { ok: true, mode: 'collection', items, listField };
  }
  return { ok: true, mode: 'single', items: [raw], listField: '' };
}

function buildPairingMismatches(before, after) {
  const mismatches = [];
  if (before.id !== after.id) {
    mismatches.push({ code: 'id_mismatch', field: 'id', before: before.id, after: after.id });
  }
  if (before.lod !== after.lod) {
    mismatches.push({ code: 'lod_mismatch', field: 'lod', before: before.lod, after: after.lod });
  }
  if (
    typeof before.measureVersion !== typeof after.measureVersion ||
    before.measureVersion !== after.measureVersion
  ) {
    mismatches.push({
      code: 'measure_version_mismatch',
      field: 'measureVersion',
      before: before.measureVersion,
      after: after.measureVersion,
    });
  }
  if (!scalesEqual(before.scale, after.scale)) {
    mismatches.push({
      code: 'scale_mismatch',
      field: 'scale',
      before: publicScaleValue(before.scale),
      after: publicScaleValue(after.scale),
    });
  }
  return mismatches;
}

function buildComparabilityMismatches(before, after) {
  const mismatches = [];
  if (before.packId !== null && after.packId !== null && before.packId !== after.packId) {
    mismatches.push({ code: 'pack_id_mismatch', field: 'packId', before: before.packId, after: after.packId });
  }
  if (before.category !== null && after.category !== null && before.category !== after.category) {
    mismatches.push({ code: 'category_mismatch', field: 'category', before: before.category, after: after.category });
  }
  if (canonicalJson(before.conditions) !== canonicalJson(after.conditions)) {
    mismatches.push({
      code: 'condition_mismatch',
      field: 'conditions',
      before: before.conditions,
      after: after.conditions,
    });
  }
  return mismatches;
}

function computeCountEvidence(beforeVal, afterVal) {
  const delta = afterVal - beforeVal;
  const drop = beforeVal > afterVal ? beforeVal - afterVal : 0;
  const ratio = round6(afterVal / beforeVal);
  const dropRatio = beforeVal > afterVal ? round6(drop / beforeVal) : 0;
  const deltaPct = round3((delta / beforeVal) * 100);
  const dropPct = beforeVal > afterVal ? round3((drop / beforeVal) * 100) : 0;
  return {
    before: beforeVal,
    after: afterVal,
    delta,
    drop,
    ratio,
    dropRatio,
    deltaPct,
    dropPct,
  };
}

function evaluatePair(before, after) {
  const key = publicKeyOf(before);
  const comparabilityMismatches = buildComparabilityMismatches(before, after);
  if (comparabilityMismatches.length > 0) {
    return {
      ok: false,
      comparable: false,
      verdict: 'blocked',
      eligibleForReview: false,
      reason: 'comparability_mismatch',
      key,
      beforeIndex: before.index,
      afterIndex: after.index,
      mismatches: comparabilityMismatches,
      blockingFindings: comparabilityMismatches.map((m) => ({
        code: m.code,
        severity: 'block',
        field: m.field,
        before: m.before,
        after: m.after,
      })),
      reviewFindings: [],
      evidence: null,
      equivalenceEvidence: null,
    };
  }

  const hardBlockers = [];
  const decreases = [];

  // 1. Voxel size
  const vsDelta = round9(after.voxelSizeMeters - before.voxelSizeMeters);
  const vsRatio = round6(after.voxelSizeMeters / before.voxelSizeMeters);
  const vsDeltaPct = round3(((after.voxelSizeMeters - before.voxelSizeMeters) / before.voxelSizeMeters) * 100);
  const vsDirection =
    after.voxelSizeMeters > before.voxelSizeMeters + VOXEL_SIZE_EPS
      ? 'coarsened'
      : after.voxelSizeMeters < before.voxelSizeMeters - VOXEL_SIZE_EPS
        ? 'finer'
        : 'same';
  const voxelEvidence = {
    before: before.voxelSizeMeters,
    after: after.voxelSizeMeters,
    delta: vsDelta,
    ratio: vsRatio,
    deltaPct: vsDeltaPct,
    direction: vsDirection,
    epsilon: VOXEL_SIZE_EPS,
  };
  if (vsDirection === 'coarsened') {
    hardBlockers.push({
      code: 'voxel_coarsened',
      severity: 'block',
      field: 'voxelSizeMeters',
      ...voxelEvidence,
    });
  }

  // 2. Bounds (size drift and corner shift)
  const sizeDelta = {};
  const sizeDriftRatio = {};
  const minShift = {};
  const maxShift = {};
  let maxSizeDriftRatio = 0;
  let maxCornerDelta = 0;
  for (const axis of ['x', 'y', 'z']) {
    const baseLen = before.bounds.size[axis];
    const candLen = after.bounds.size[axis];
    const diff = candLen - baseLen;
    const absDiff = Math.abs(diff);
    const ratio = absDiff / baseLen;
    const allowedAbs =
      baseLen > SMALL_BOUNDS_AXIS_METERS
        ? baseLen * MAX_BOUNDS_DRIFT_RATIO
        : Math.max(baseLen * MAX_BOUNDS_DRIFT_RATIO, before.voxelSizeMeters + VOXEL_SIZE_EPS);
    const dMin = Math.abs(after.bounds.min[axis] - before.bounds.min[axis]);
    const dMax = Math.abs(after.bounds.max[axis] - before.bounds.max[axis]);
    const axisCorner = Math.max(dMin, dMax);

    sizeDelta[axis] = round6(diff);
    sizeDriftRatio[axis] = round6(ratio);
    minShift[axis] = round6(dMin);
    maxShift[axis] = round6(dMax);
    if (ratio > maxSizeDriftRatio) maxSizeDriftRatio = ratio;
    if (axisCorner > maxCornerDelta) maxCornerDelta = axisCorner;

    if (absDiff > allowedAbs + 1e-9) {
      hardBlockers.push({
        code: 'bounds_drift_exceeded',
        severity: 'block',
        field: `bounds.size.${axis}`,
        axis,
        before: round6(baseLen),
        after: round6(candLen),
        delta: round6(diff),
        driftRatio: round6(ratio),
        driftPct: round3(ratio * 100),
        maxAllowedAbs: round6(allowedAbs),
        maxAllowedRatio: MAX_BOUNDS_DRIFT_RATIO,
      });
    } else if (axisCorner > allowedAbs + 1e-9) {
      hardBlockers.push({
        code: 'bounds_shift_exceeded',
        severity: 'block',
        field: `bounds.${axis}`,
        axis,
        beforeMin: before.bounds.min[axis],
        beforeMax: before.bounds.max[axis],
        afterMin: after.bounds.min[axis],
        afterMax: after.bounds.max[axis],
        minShift: round6(dMin),
        maxShift: round6(dMax),
        maxAllowedAbs: round6(allowedAbs),
      });
    }
  }
  const boundsEvidence = {
    before: before.bounds,
    after: after.bounds,
    sizeDelta,
    sizeDriftRatio,
    minShift,
    maxShift,
    maxSizeDriftRatio: round6(maxSizeDriftRatio),
    maxCornerDelta: round6(maxCornerDelta),
    maxAllowedRatio: MAX_BOUNDS_DRIFT_RATIO,
  };

  // 3. Relief evidence
  const afterReliefSet = new Set(after.relief.tokens);
  const lostReliefMethods = before.relief.tokens.filter((t) => !afterReliefSet.has(t));
  const reliefEvidence = {
    before: publicDetailOf(before.relief, 'relief'),
    after: publicDetailOf(after.relief, 'relief'),
    lostMethods: lostReliefMethods,
  };
  if (before.relief.present && !after.relief.present) {
    hardBlockers.push({
      code: 'relief_lost',
      severity: 'block',
      field: 'relief',
      ...reliefEvidence,
    });
  } else if (before.relief.present && after.relief.present && lostReliefMethods.length > 0) {
    hardBlockers.push({
      code: 'relief_methods_lost',
      severity: 'block',
      field: 'relief.methods',
      ...reliefEvidence,
    });
  }

  // 4. Paint evidence
  const afterPaintSet = new Set(after.paint.tokens);
  const lostPaintPresets = before.paint.tokens.filter((t) => !afterPaintSet.has(t));
  const paintEvidence = {
    before: publicDetailOf(before.paint, 'paint'),
    after: publicDetailOf(after.paint, 'paint'),
    lostPresets: lostPaintPresets,
  };
  if (before.paint.present && !after.paint.present) {
    hardBlockers.push({
      code: 'paint_lost',
      severity: 'block',
      field: 'paint',
      ...paintEvidence,
    });
  } else if (before.paint.present && after.paint.present && lostPaintPresets.length > 0) {
    hardBlockers.push({
      code: 'paint_presets_lost',
      severity: 'block',
      field: 'paint.presets',
      ...paintEvidence,
    });
  }

  // 5. Vertices and distinctColors
  const verticesEvidence = computeCountEvidence(before.vertices, after.vertices);
  const colorsEvidence = computeCountEvidence(before.distinctColors, after.distinctColors);
  const decreasedMetricNames = [];
  if (after.vertices < before.vertices) {
    decreasedMetricNames.push('vertices');
    decreases.push({
      code: 'vertices_decreased',
      severity: 'block',
      field: 'vertices',
      ...verticesEvidence,
    });
  }
  if (after.distinctColors < before.distinctColors) {
    decreasedMetricNames.push('distinctColors');
    decreases.push({
      code: 'distinct_colors_decreased',
      severity: 'block',
      field: 'distinctColors',
      ...colorsEvidence,
    });
  }

  // 6. Optional per-record equivalenceEvidence (never overrides hard blockers)
  const ev = after.equivalenceEvidence;
  let validEquivalenceForDrops = false;
  if (ev !== null) {
    const evMismatches = [];
    if (ev.id !== after.id) evMismatches.push('id');
    if (ev.lod !== after.lod) evMismatches.push('lod');
    if (typeof ev.measureVersion !== typeof after.measureVersion || ev.measureVersion !== after.measureVersion) {
      evMismatches.push('measureVersion');
    }
    if (!scalesEqual(ev.scale, after.scale)) evMismatches.push('scale');
    if (evMismatches.length > 0) {
      hardBlockers.push({
        code: 'equivalence_evidence_key_mismatch',
        severity: 'block',
        field: 'equivalenceEvidence',
        mismatchedFields: evMismatches,
      });
    }
    if (before.primaryDigest !== null && ev.beforeDigest !== before.primaryDigest) {
      hardBlockers.push({
        code: 'equivalence_evidence_digest_mismatch',
        severity: 'block',
        field: 'equivalenceEvidence.beforeDigest',
        expected: before.primaryDigest,
        actual: ev.beforeDigest,
      });
    }
    if (after.primaryDigest !== null && ev.afterDigest !== after.primaryDigest) {
      hardBlockers.push({
        code: 'equivalence_evidence_digest_mismatch',
        severity: 'block',
        field: 'equivalenceEvidence.afterDigest',
        expected: after.primaryDigest,
        actual: ev.afterDigest,
      });
    }
    if (decreasedMetricNames.length > 0) {
      const covered = new Set(ev.metrics);
      const uncovered = decreasedMetricNames.filter((m) => !covered.has(m));
      if (uncovered.length > 0) {
        hardBlockers.push({
          code: 'equivalence_evidence_incomplete_metrics',
          severity: 'block',
          field: 'equivalenceEvidence.metrics',
          uncoveredMetrics: uncovered,
        });
      } else if (hardBlockers.length === 0) {
        validEquivalenceForDrops = true;
      }
    }
  }

  let verdict = 'pass';
  let ok = true;
  let eligibleForReview = false;
  let reason = null;
  let blockingFindings = [];
  let reviewFindings = [];

  if (hardBlockers.length === 0 && decreases.length === 0) {
    verdict = 'pass';
    ok = true;
  } else if (hardBlockers.length === 0 && decreases.length > 0 && validEquivalenceForDrops) {
    verdict = 'review_required';
    ok = false;
    eligibleForReview = true;
    reason = 'review_required';
    reviewFindings = decreases.map((d) => Object.assign({}, d, { severity: 'review_required' }));
  } else {
    verdict = 'blocked';
    ok = false;
    eligibleForReview = false;
    reason = 'detail_regression_blocked';
    blockingFindings = [...hardBlockers, ...decreases];
  }

  return {
    ok,
    comparable: true,
    verdict,
    eligibleForReview,
    reason,
    key,
    beforeIndex: before.index,
    afterIndex: after.index,
    mismatches: [],
    blockingFindings,
    reviewFindings,
    evidence: {
      voxelSizeMeters: voxelEvidence,
      bounds: boundsEvidence,
      vertices: verticesEvidence,
      distinctColors: colorsEvidence,
      relief: reliefEvidence,
      paint: paintEvidence,
    },
    equivalenceEvidence: ev ? publicEquivalenceOf(ev) : null,
  };
}

function makeEmptySummary(overrides = {}) {
  return Object.assign(
    {
      beforeCount: 0,
      afterCount: 0,
      pairedCount: 0,
      passCount: 0,
      reviewRequiredCount: 0,
      blockedCount: 0,
      unmatchedBeforeCount: 0,
      unmatchedAfterCount: 0,
      duplicateBeforeCount: 0,
      duplicateAfterCount: 0,
      invalidBeforeCount: 0,
      invalidAfterCount: 0,
      blockingFindingCount: 0,
      reviewFindingCount: 0,
    },
    overrides
  );
}

function makeEnvelopeFailure(reason, extra = {}) {
  return deepFreeze(
    Object.assign(
      {
        ok: false,
        schemaVersion: DETAIL_REGRESSION_SCHEMA_VERSION,
        mode: null,
        verdict: 'blocked',
        comparable: false,
        eligibleForReview: false,
        reason,
        blockingReasons: [reason],
        reviewReasons: [],
        mismatches: [],
        invalidBefore: [],
        invalidAfter: [],
        duplicatesBefore: [],
        duplicatesAfter: [],
        unmatchedBefore: [],
        unmatchedAfter: [],
        nearMatches: [],
        results: [],
        summary: makeEmptySummary(),
      },
      extra
    )
  );
}

function indexSide(records) {
  const byKey = new Map();
  const duplicates = [];
  const dupGroups = new Map();
  const duplicateKeys = new Set();
  for (let i = 0; i < records.length; i += 1) {
    const rec = records[i];
    if (!byKey.has(rec.pairKey)) {
      byKey.set(rec.pairKey, rec);
    } else {
      duplicateKeys.add(rec.pairKey);
      let group = dupGroups.get(rec.pairKey);
      if (!group) {
        group = {
          code: 'duplicate_record',
          side: rec.side,
          key: publicKeyOf(rec),
          indices: [byKey.get(rec.pairKey).index],
        };
        dupGroups.set(rec.pairKey, group);
        duplicates.push(group);
      }
      group.indices.push(rec.index);
    }
  }
  duplicates.sort((a, b) => compareStrings(canonicalJson(a.key), canonicalJson(b.key)));
  return { byKey, duplicates, duplicateKeys };
}

function findNearMatches(unmatchedBefore, unmatchedAfter) {
  const afterById = new Map();
  for (let i = 0; i < unmatchedAfter.length; i += 1) {
    const rec = unmatchedAfter[i];
    let list = afterById.get(rec.id);
    if (!list) {
      list = [];
      afterById.set(rec.id, list);
    }
    list.push(rec);
  }
  const near = [];
  for (let i = 0; i < unmatchedBefore.length && near.length < MAX_NEAR_MATCHES; i += 1) {
    const b = unmatchedBefore[i];
    const candidates = afterById.get(b.id);
    if (!candidates) continue;
    for (let j = 0; j < candidates.length && near.length < MAX_NEAR_MATCHES; j += 1) {
      const a = candidates[j];
      near.push({
        id: b.id,
        beforeIndex: b.index,
        afterIndex: a.index,
        beforeKey: publicKeyOf(b),
        afterKey: publicKeyOf(a),
        mismatches: buildPairingMismatches(b, a),
      });
    }
  }
  near.sort((x, y) => compareStrings(x.id, y.id) || x.beforeIndex - y.beforeIndex || x.afterIndex - y.afterIndex);
  return near;
}

/**
 * Compare baseline (`before`) and candidate (`after`) independent measured
 * detail records (either one single record pair or two record collections /
 * report envelopes).
 */
export function compareDetail(before, after, options) {
  if (options !== undefined) {
    const optPure = inspectPureData(options, 'options', 'options', 0, new Set(), { nodes: 0 });
    if (!optPure.ok) {
      return makeEnvelopeFailure(optPure.reason, { inputError: optPure });
    }
    if (!isPlainObject(options)) {
      return makeEnvelopeFailure('invalid_options', {
        inputError: { side: 'options', path: 'options', expected: 'empty_plain_object' },
      });
    }
    const optKeys = Object.keys(options).sort(compareStrings);
    for (let i = 0; i < optKeys.length; i += 1) {
      const k = optKeys[i];
      if (FORBIDDEN_EXEMPTION_KEYS.has(k)) {
        return makeEnvelopeFailure('global_exemption_forbidden', {
          inputError: { side: 'options', path: `options.${k}`, key: k },
        });
      }
      return makeEnvelopeFailure('unknown_option', {
        inputError: { side: 'options', path: `options.${k}`, key: k },
      });
    }
  }

  const beforePure = inspectPureData(before, 'before', 'before', 0, new Set(), { nodes: 0 });
  if (!beforePure.ok) {
    return makeEnvelopeFailure(beforePure.reason, { inputError: beforePure });
  }
  const afterPure = inspectPureData(after, 'after', 'after', 0, new Set(), { nodes: 0 });
  if (!afterPure.ok) {
    return makeEnvelopeFailure(afterPure.reason, { inputError: afterPure });
  }

  const beforeClass = classifyInput(before, 'before');
  if (!beforeClass.ok) {
    return makeEnvelopeFailure(beforeClass.reason, { inputError: beforeClass });
  }
  const afterClass = classifyInput(after, 'after');
  if (!afterClass.ok) {
    return makeEnvelopeFailure(afterClass.reason, { inputError: afterClass });
  }
  if (beforeClass.mode !== afterClass.mode) {
    return makeEnvelopeFailure('input_shape_mismatch', {
      inputError: { beforeMode: beforeClass.mode, afterMode: afterClass.mode },
    });
  }

  if (beforeClass.mode === 'collection' && (beforeClass.items.length === 0 || afterClass.items.length === 0)) {
    return makeEnvelopeFailure('empty_records', {
      inputError: { beforeCount: beforeClass.items.length, afterCount: afterClass.items.length },
      summary: makeEmptySummary({
        beforeCount: beforeClass.items.length,
        afterCount: afterClass.items.length,
      }),
    });
  }

  const validBefore = [];
  const invalidBefore = [];
  for (let i = 0; i < beforeClass.items.length; i += 1) {
    const p = parseRecord(beforeClass.items[i], 'before', i, beforeClass.listField);
    if (p.ok) validBefore.push(p.record);
    else invalidBefore.push(p);
  }

  const validAfter = [];
  const invalidAfter = [];
  for (let i = 0; i < afterClass.items.length; i += 1) {
    const p = parseRecord(afterClass.items[i], 'after', i, afterClass.listField);
    if (p.ok) validAfter.push(p.record);
    else invalidAfter.push(p);
  }

  if (beforeClass.mode === 'single') {
    if (invalidBefore.length > 0 || invalidAfter.length > 0) {
      const codes = new Set();
      for (const inv of [...invalidBefore, ...invalidAfter]) {
        for (const iss of inv.issues) codes.add(iss.code);
      }
      const sortedCodes = Array.from(codes).sort(compareStrings);
      const primary = sortedCodes.includes('global_exemption_forbidden')
        ? 'global_exemption_forbidden'
        : sortedCodes.length === 1
          ? sortedCodes[0]
          : 'invalid_record';
      return deepFreeze({
        ok: false,
        schemaVersion: DETAIL_REGRESSION_SCHEMA_VERSION,
        mode: 'single',
        verdict: 'blocked',
        comparable: false,
        eligibleForReview: false,
        reason: primary,
        blockingReasons: sortedCodes,
        reviewReasons: [],
        mismatches: [],
        invalidBefore,
        invalidAfter,
        duplicatesBefore: [],
        duplicatesAfter: [],
        unmatchedBefore: [],
        unmatchedAfter: [],
        nearMatches: [],
        results: [],
        summary: makeEmptySummary({
          beforeCount: 1,
          afterCount: 1,
          blockedCount: 1,
          invalidBeforeCount: invalidBefore.length,
          invalidAfterCount: invalidAfter.length,
          blockingFindingCount:
            (invalidBefore[0]?.issues.length || 0) + (invalidAfter[0]?.issues.length || 0),
        }),
      });
    }

    const bRec = validBefore[0];
    const aRec = validAfter[0];
    const pairMismatches = buildPairingMismatches(bRec, aRec);
    if (pairMismatches.length > 0) {
      const codes = pairMismatches.map((m) => m.code).sort(compareStrings);
      return deepFreeze({
        ok: false,
        schemaVersion: DETAIL_REGRESSION_SCHEMA_VERSION,
        mode: 'single',
        verdict: 'blocked',
        comparable: false,
        eligibleForReview: false,
        reason: 'pairing_mismatch',
        blockingReasons: codes,
        reviewReasons: [],
        mismatches: pairMismatches,
        invalidBefore: [],
        invalidAfter: [],
        duplicatesBefore: [],
        duplicatesAfter: [],
        unmatchedBefore: [{ index: 0, key: publicKeyOf(bRec) }],
        unmatchedAfter: [{ index: 0, key: publicKeyOf(aRec) }],
        nearMatches:
          bRec.id === aRec.id
            ? [
                {
                  id: bRec.id,
                  beforeIndex: 0,
                  afterIndex: 0,
                  beforeKey: publicKeyOf(bRec),
                  afterKey: publicKeyOf(aRec),
                  mismatches: pairMismatches,
                },
              ]
            : [],
        results: [],
        summary: makeEmptySummary({
          beforeCount: 1,
          afterCount: 1,
          blockedCount: 1,
          unmatchedBeforeCount: 1,
          unmatchedAfterCount: 1,
          blockingFindingCount: pairMismatches.length,
        }),
      });
    }

    const pairResult = evaluatePair(bRec, aRec);
    const blockingReasons = Array.from(new Set(pairResult.blockingFindings.map((f) => f.code))).sort(compareStrings);
    const reviewReasons = Array.from(new Set(pairResult.reviewFindings.map((f) => f.code))).sort(compareStrings);
    return deepFreeze({
      ok: pairResult.ok,
      schemaVersion: DETAIL_REGRESSION_SCHEMA_VERSION,
      mode: 'single',
      verdict: pairResult.verdict,
      comparable: pairResult.comparable,
      eligibleForReview: pairResult.eligibleForReview,
      reason: pairResult.reason,
      blockingReasons,
      reviewReasons,
      mismatches: pairResult.mismatches,
      invalidBefore: [],
      invalidAfter: [],
      duplicatesBefore: [],
      duplicatesAfter: [],
      unmatchedBefore: [],
      unmatchedAfter: [],
      nearMatches: [],
      results: [pairResult],
      summary: makeEmptySummary({
        beforeCount: 1,
        afterCount: 1,
        pairedCount: 1,
        passCount: pairResult.verdict === 'pass' ? 1 : 0,
        reviewRequiredCount: pairResult.verdict === 'review_required' ? 1 : 0,
        blockedCount: pairResult.verdict === 'blocked' ? 1 : 0,
        blockingFindingCount: pairResult.blockingFindings.length,
        reviewFindingCount: pairResult.reviewFindings.length,
      }),
    });
  }

  // Collection mode
  const beforeIdx = indexSide(validBefore);
  const afterIdx = indexSide(validAfter);

  const dupKeySet = new Set([...beforeIdx.duplicateKeys, ...afterIdx.duplicateKeys]);

  const unmatchedBeforeRecs = [];
  const unmatchedAfterRecs = [];
  const matchedPairs = [];

  for (const [key, bRec] of beforeIdx.byKey.entries()) {
    if (dupKeySet.has(key)) continue;
    const aRec = afterIdx.byKey.get(key);
    if (!aRec) {
      unmatchedBeforeRecs.push(bRec);
    } else {
      matchedPairs.push([bRec, aRec]);
    }
  }
  for (const [key, aRec] of afterIdx.byKey.entries()) {
    if (dupKeySet.has(key)) continue;
    if (!beforeIdx.byKey.has(key)) {
      unmatchedAfterRecs.push(aRec);
    }
  }

  matchedPairs.sort(
    (x, y) =>
      compareStrings(x[0].id, y[0].id) ||
      x[0].lod - y[0].lod ||
      compareStrings(x[0].pairKey, y[0].pairKey)
  );
  unmatchedBeforeRecs.sort(
    (a, b) => compareStrings(a.id, b.id) || a.lod - b.lod || compareStrings(a.pairKey, b.pairKey)
  );
  unmatchedAfterRecs.sort(
    (a, b) => compareStrings(a.id, b.id) || a.lod - b.lod || compareStrings(a.pairKey, b.pairKey)
  );

  const results = [];
  const blockingCodeSet = new Set();
  const reviewCodeSet = new Set();
  let passCount = 0;
  let reviewRequiredCount = 0;
  let blockedCount = 0;
  let blockingFindingCount = 0;
  let reviewFindingCount = 0;

  for (let i = 0; i < matchedPairs.length; i += 1) {
    const [bRec, aRec] = matchedPairs[i];
    const r = evaluatePair(bRec, aRec);
    results.push(r);
    if (r.verdict === 'pass') passCount += 1;
    else if (r.verdict === 'review_required') reviewRequiredCount += 1;
    else blockedCount += 1;
    for (const f of r.blockingFindings) blockingCodeSet.add(f.code);
    for (const f of r.reviewFindings) reviewCodeSet.add(f.code);
    blockingFindingCount += r.blockingFindings.length;
    reviewFindingCount += r.reviewFindings.length;
  }

  for (const inv of [...invalidBefore, ...invalidAfter]) {
    for (const iss of inv.issues) blockingCodeSet.add(iss.code);
    blockingFindingCount += inv.issues.length;
  }
  if (beforeIdx.duplicates.length > 0 || afterIdx.duplicates.length > 0) {
    blockingCodeSet.add('duplicate_record');
    blockingFindingCount += beforeIdx.duplicates.length + afterIdx.duplicates.length;
  }
  if (unmatchedBeforeRecs.length > 0) {
    blockingCodeSet.add('unmatched_before');
    blockingFindingCount += unmatchedBeforeRecs.length;
  }
  if (unmatchedAfterRecs.length > 0) {
    blockingCodeSet.add('unmatched_after');
    blockingFindingCount += unmatchedAfterRecs.length;
  }

  const nearMatches = findNearMatches(unmatchedBeforeRecs, unmatchedAfterRecs);
  const hasStructuralBlock =
    invalidBefore.length > 0 ||
    invalidAfter.length > 0 ||
    beforeIdx.duplicates.length > 0 ||
    afterIdx.duplicates.length > 0 ||
    unmatchedBeforeRecs.length > 0 ||
    unmatchedAfterRecs.length > 0;

  let verdict = 'pass';
  let ok = true;
  let reason = null;
  if (hasStructuralBlock || blockedCount > 0) {
    verdict = 'blocked';
    ok = false;
    if (blockingCodeSet.has('global_exemption_forbidden')) reason = 'global_exemption_forbidden';
    else if (invalidBefore.length > 0 || invalidAfter.length > 0) reason = 'invalid_record';
    else if (beforeIdx.duplicates.length > 0 || afterIdx.duplicates.length > 0) reason = 'duplicate_record';
    else if (unmatchedBeforeRecs.length > 0 || unmatchedAfterRecs.length > 0) reason = 'unmatched_records';
    else if (blockedCount > 0 && results.every((r) => r.comparable === false)) reason = 'comparability_mismatch';
    else reason = 'detail_regression_blocked';
  } else if (reviewRequiredCount > 0) {
    verdict = 'review_required';
    ok = false;
    reason = 'review_required';
  }

  return deepFreeze({
    ok,
    schemaVersion: DETAIL_REGRESSION_SCHEMA_VERSION,
    mode: 'collection',
    verdict,
    comparable: !hasStructuralBlock && results.every((r) => r.comparable),
    eligibleForReview: verdict === 'review_required',
    reason,
    blockingReasons: Array.from(blockingCodeSet).sort(compareStrings),
    reviewReasons: Array.from(reviewCodeSet).sort(compareStrings),
    mismatches: [],
    invalidBefore,
    invalidAfter,
    duplicatesBefore: beforeIdx.duplicates,
    duplicatesAfter: afterIdx.duplicates,
    unmatchedBefore: unmatchedBeforeRecs.map((r) => ({ index: r.index, key: publicKeyOf(r) })),
    unmatchedAfter: unmatchedAfterRecs.map((r) => ({ index: r.index, key: publicKeyOf(r) })),
    nearMatches,
    results,
    summary: makeEmptySummary({
      beforeCount: beforeClass.items.length,
      afterCount: afterClass.items.length,
      pairedCount: matchedPairs.length,
      passCount,
      reviewRequiredCount,
      blockedCount,
      unmatchedBeforeCount: unmatchedBeforeRecs.length,
      unmatchedAfterCount: unmatchedAfterRecs.length,
      duplicateBeforeCount: beforeIdx.duplicates.length,
      duplicateAfterCount: afterIdx.duplicates.length,
      invalidBeforeCount: invalidBefore.length,
      invalidAfterCount: invalidAfter.length,
      blockingFindingCount,
      reviewFindingCount,
    }),
  });
}

function makeSelfCheckBase(overrides = {}) {
  return Object.assign(
    {
      schemaVersion: 1,
      id: 'c3_guild_hall_fixture',
      lod: 0,
      measureVersion: 1,
      scale: 1,
      voxelSizeMeters: 0.0625,
      bounds: {
        min: { x: -5, y: 0, z: -4 },
        max: { x: 5, y: 8, z: 4 },
      },
      vertices: 100000,
      distinctColors: 2000,
      relief: { present: true, methods: ['wallFrame', 'archRing'] },
      paint: { present: true, presets: ['ashlar', 'timber'] },
      buildHash: '1'.repeat(64),
    },
    overrides
  );
}

/**
 * Run deterministic in-memory synthetic fixture checks covering pass,
 * review-required, regression blocking, pairing mismatch, missing truth,
 * duplicate/unmatched collection, global exemption, and unsafe-input rejection.
 */
export function runDetailRegressionSelfCheck() {
  const checks = [];
  const record = (id, passed, detail) => {
    checks.push({ id, ok: Boolean(passed), detail });
  };

  // 1. Normal incremental improvement passes.
  const base = makeSelfCheckBase();
  const inc = makeSelfCheckBase({
    vertices: 108500,
    distinctColors: 2180,
    bounds: { min: { x: -5.2, y: 0, z: -4 }, max: { x: 5.2, y: 8.4, z: 4 } },
    relief: { present: true, methods: ['wallFrame', 'archRing', 'steppedPier'] },
    paint: { present: true, presets: ['ashlar', 'timber', 'tile'] },
    buildHash: '2'.repeat(64),
  });
  const rInc = compareDetail(base, inc);
  record('pass_normal_increment', rInc.ok && rInc.verdict === 'pass', `verdict=${rInc.verdict}`);

  // 2. Reference exemplar: 0.0625 -> 0.1, -71% vertices, lost relief & paint.
  const coarse = makeSelfCheckBase({
    voxelSizeMeters: 0.1,
    vertices: 29000,
    distinctColors: 140,
    relief: false,
    paint: false,
    buildHash: '3'.repeat(64),
  });
  const rCoarse = compareDetail(base, coarse);
  const coarseCodes = rCoarse.blockingReasons;
  const vEv = rCoarse.results[0]?.evidence?.vertices;
  record(
    'block_exemplar_coarse_00625_to_01_and_loss',
    !rCoarse.ok &&
      rCoarse.verdict === 'blocked' &&
      coarseCodes.includes('voxel_coarsened') &&
      coarseCodes.includes('vertices_decreased') &&
      coarseCodes.includes('distinct_colors_decreased') &&
      coarseCodes.includes('relief_lost') &&
      coarseCodes.includes('paint_lost') &&
      vEv?.drop === 71000 &&
      vEv?.dropPct === 71,
    `codes=${coarseCodes.join(',')}`
  );

  // 3. Vertex drop of 71% at same voxel size without equivalence evidence is blocked.
  const dropOnly = makeSelfCheckBase({ vertices: 29000, buildHash: '4'.repeat(64) });
  const rDrop = compareDetail(base, dropOnly);
  record(
    'block_vertices_drop_71_without_evidence',
    !rDrop.ok &&
      rDrop.verdict === 'blocked' &&
      !rDrop.eligibleForReview &&
      rDrop.blockingReasons.includes('vertices_decreased') &&
      rDrop.results[0]?.evidence?.vertices?.drop === 71000 &&
      rDrop.results[0]?.evidence?.vertices?.dropPct === 71,
    `verdict=${rDrop.verdict} drop=${rDrop.results[0]?.evidence?.vertices?.drop}`
  );

  // 4. Vertex drop with valid verifiable equivalence evidence -> review_required (still ok: false).
  const dropWithEv = makeSelfCheckBase({
    vertices: 29000,
    buildHash: '4'.repeat(64),
    equivalenceEvidence: {
      id: base.id,
      lod: 0,
      measureVersion: 1,
      scale: 1,
      equivalentFineness: true,
      metrics: ['vertices'],
      kind: 'mesher_dedup_proof',
      artifactRef: 'evidence/c3_guild_hall_fixture_lod0.json',
      artifactSha256: 'a'.repeat(64),
      beforeDigest: '1'.repeat(64),
      afterDigest: '4'.repeat(64),
      summary: 'Deduplicated concealed internal faces with verified surface parity.',
    },
  });
  const rRev = compareDetail(base, dropWithEv);
  record(
    'review_required_with_equivalence_evidence',
    !rRev.ok && rRev.verdict === 'review_required' && rRev.eligibleForReview === true,
    `verdict=${rRev.verdict} eligible=${rRev.eligibleForReview}`
  );

  // 5. Equivalence evidence cannot bypass voxel coarsening or detail loss.
  const coarseWithEv = makeSelfCheckBase({
    voxelSizeMeters: 0.1,
    vertices: 29000,
    buildHash: '5'.repeat(64),
    equivalenceEvidence: {
      id: base.id,
      lod: 0,
      measureVersion: 1,
      scale: 1,
      equivalentFineness: true,
      metrics: ['vertices'],
      kind: 'render_diff',
      artifactRef: 'evidence/coarse_attempt.json',
      artifactSha256: 'b'.repeat(64),
      beforeDigest: '1'.repeat(64),
      afterDigest: '5'.repeat(64),
      summary: 'Attempted parity evidence despite coarser voxel grid.',
    },
  });
  const rCoarseEv = compareDetail(base, coarseWithEv);
  record(
    'block_evidence_cannot_override_coarsening',
    !rCoarseEv.ok && rCoarseEv.verdict === 'blocked' && rCoarseEv.eligibleForReview === false,
    `verdict=${rCoarseEv.verdict} eligible=${rCoarseEv.eligibleForReview}`
  );

  // 6. Pairing key mismatches: id, lod, measureVersion, scale.
  const rId = compareDetail(base, makeSelfCheckBase({ id: 'c3_other_hall' }));
  const rLod = compareDetail(base, makeSelfCheckBase({ lod: 1 }));
  const rVer = compareDetail(base, makeSelfCheckBase({ measureVersion: 2 }));
  const rScale = compareDetail(base, makeSelfCheckBase({ scale: 1.5 }));
  record(
    'block_pairing_mismatches',
    rId.blockingReasons.includes('id_mismatch') &&
      rLod.blockingReasons.includes('lod_mismatch') &&
      rVer.blockingReasons.includes('measure_version_mismatch') &&
      rScale.blockingReasons.includes('scale_mismatch'),
    `id=${rId.blockingReasons} lod=${rLod.blockingReasons} ver=${rVer.blockingReasons} scale=${rScale.blockingReasons}`
  );

  // 7. Missing required field and estimated truth rejected.
  const missingColors = makeSelfCheckBase();
  delete missingColors.distinctColors;
  const rMissing = compareDetail(base, missingColors);
  const estTruth = makeSelfCheckBase({
    vertices: { value: 100000, status: 'estimated', unit: 'vertices' },
  });
  const rEst = compareDetail(base, estTruth);
  record(
    'block_missing_and_estimated_truth',
    !rMissing.ok &&
      rMissing.blockingReasons.includes('missing_required_field') &&
      !rEst.ok &&
      rEst.blockingReasons.includes('missing_measured_truth'),
    `missing=${rMissing.blockingReasons} est=${rEst.blockingReasons}`
  );

  // 8. Collection duplicate and unmatched entry rejection.
  const b2 = makeSelfCheckBase({ id: 'c3_missing_annex' });
  const aExtra = makeSelfCheckBase({ id: 'c3_unexpected_annex' });
  const rDup = compareDetail([base, base], [base]);
  const rUnmatched = compareDetail([base, b2], [inc, aExtra]);
  record(
    'block_duplicate_and_unmatched_collection',
    !rDup.ok &&
      rDup.reason === 'duplicate_record' &&
      !rUnmatched.ok &&
      rUnmatched.reason === 'unmatched_records' &&
      rUnmatched.unmatchedBefore.length === 1 &&
      rUnmatched.unmatchedAfter.length === 1,
    `dup=${rDup.reason} unmatched=${rUnmatched.reason}`
  );

  // 9. Bounds drift > 8% blocked.
  const drifted = makeSelfCheckBase({
    bounds: { min: { x: -7, y: 0, z: -4 }, max: { x: 7, y: 8, z: 4 } },
  });
  const rDrift = compareDetail(base, drifted);
  record(
    'block_bounds_drift',
    !rDrift.ok && rDrift.blockingReasons.includes('bounds_drift_exceeded'),
    `codes=${rDrift.blockingReasons.join(',')}`
  );

  // 10. Global exemption rejected.
  const rExempt = compareDetail(base, dropOnly, { allowRegression: true });
  record(
    'block_global_exemption',
    !rExempt.ok && rExempt.reason === 'global_exemption_forbidden',
    `reason=${rExempt.reason}`
  );

  // 11. Getter (not invoked) and dangerous key rejected.
  let getterCalled = false;
  const withGetter = makeSelfCheckBase();
  Object.defineProperty(withGetter, 'vertices', {
    enumerable: true,
    get() {
      getterCalled = true;
      return 100000;
    },
  });
  const rGetter = compareDetail(base, withGetter);
  const withProto = JSON.parse('{"__proto__":{"polluted":true}}');
  const rProto = compareDetail(base, withProto);
  record(
    'block_getter_and_dangerous_key',
    !rGetter.ok &&
      rGetter.reason === 'accessor_forbidden' &&
      !getterCalled &&
      !rProto.ok &&
      rProto.reason === 'dangerous_key',
    `getter=${rGetter.reason}(called=${getterCalled}) proto=${rProto.reason}`
  );

  // 12. Circular reference and sparse array rejected.
  const cyclic = makeSelfCheckBase();
  cyclic.conditions = {};
  cyclic.conditions.self = cyclic.conditions;
  const rCycle = compareDetail(base, cyclic);
  const sparse = [base];
  sparse.length = 2;
  const rSparse = compareDetail(sparse, [base]);
  record(
    'block_cycle_and_sparse_array',
    !rCycle.ok &&
      rCycle.reason === 'circular_reference' &&
      !rSparse.ok &&
      rSparse.reason === 'sparse_array',
    `cycle=${rCycle.reason} sparse=${rSparse.reason}`
  );

  const passed = checks.filter((c) => c.ok).length;
  return deepFreeze({
    ok: passed === checks.length,
    schemaVersion: DETAIL_REGRESSION_SCHEMA_VERSION,
    selfCheck: true,
    checks,
    summary: {
      passed,
      total: checks.length,
    },
  });
}

function formatKey(key) {
  return `${key.id} (lod=${key.lod}, measureVersion=${JSON.stringify(key.measureVersion)}, scale=${JSON.stringify(key.scale)})`;
}

function formatFinding(f) {
  if (f.code === 'voxel_coarsened') {
    return `${f.code}: ${f.before}m -> ${f.after}m (${f.delta >= 0 ? '+' : ''}${f.delta}m, ${f.deltaPct >= 0 ? '+' : ''}${f.deltaPct}%)`;
  }
  if (f.code === 'vertices_decreased' || f.code === 'distinct_colors_decreased') {
    return `${f.code}: ${f.before} -> ${f.after} (drop=${f.drop}, -${f.dropPct}%, ratio=${f.ratio})`;
  }
  if (f.code === 'bounds_drift_exceeded') {
    return `${f.code}: axis=${f.axis} ${f.before}m -> ${f.after}m (drift=${f.driftPct}%, max=${round3(f.maxAllowedRatio * 100)}%)`;
  }
  if (f.code === 'bounds_shift_exceeded') {
    return `${f.code}: axis=${f.axis} minShift=${f.minShift}m maxShift=${f.maxShift}m (max=${f.maxAllowedAbs}m)`;
  }
  if (f.code === 'relief_methods_lost') {
    return `${f.code}: lost=${f.lostMethods.join(',')}`;
  }
  if (f.code === 'paint_presets_lost') {
    return `${f.code}: lost=${f.lostPresets.join(',')}`;
  }
  if (f.code === 'relief_lost' || f.code === 'paint_lost') {
    return `${f.code}: present=true -> false`;
  }
  if (f.before !== undefined && f.after !== undefined) {
    return `${f.code} (${f.field}): ${JSON.stringify(f.before)} != ${JSON.stringify(f.after)}`;
  }
  return `${f.code}${f.field ? ` (${f.field})` : ''}`;
}

/**
 * Format a comparison report, self-check report, or error payload as concise
 * deterministic plain text.
 */
export function formatDetailRegressionReport(payload) {
  if (!payload || typeof payload !== 'object') return 'Error: invalid_report_payload';
  const lines = [];

  if (payload.selfCheck === true && Array.isArray(payload.checks)) {
    lines.push(`Detail Regression Self-Check: ok=${payload.ok} (schema=${payload.schemaVersion})`);
    for (let i = 0; i < payload.checks.length; i += 1) {
      const c = payload.checks[i];
      lines.push(`  [${c.ok ? 'PASS' : 'FAIL'}] ${c.id}: ${c.detail}`);
    }
    lines.push(`Summary: ${payload.summary.passed}/${payload.summary.total} passed`);
    return lines.join('\n');
  }

  if (payload.summary && Array.isArray(payload.results)) {
    const s = payload.summary;
    lines.push(
      `Detail Regression: ok=${payload.ok} verdict=${payload.verdict} mode=${payload.mode ?? 'unknown'}${payload.reason ? ` reason=${payload.reason}` : ''}`
    );
    lines.push(
      `  counts: before=${s.beforeCount} after=${s.afterCount} paired=${s.pairedCount} pass=${s.passCount} review=${s.reviewRequiredCount} blocked=${s.blockedCount}`
    );
    if (payload.inputError) {
      lines.push(`  inputError: ${JSON.stringify(payload.inputError)}`);
    }
    if (Array.isArray(payload.mismatches) && payload.mismatches.length > 0) {
      for (const m of payload.mismatches) {
        lines.push(`  [MISMATCH] ${m.code} (${m.field}): ${JSON.stringify(m.before)} != ${JSON.stringify(m.after)}`);
      }
    }
    for (const inv of [...(payload.invalidBefore || []), ...(payload.invalidAfter || [])]) {
      const summary = inv.issues.map((i) => `${i.code}@${i.field}`).join(', ');
      lines.push(`  [INVALID] ${inv.side}[${inv.index}]: ${summary}`);
    }
    for (const dup of [...(payload.duplicatesBefore || []), ...(payload.duplicatesAfter || [])]) {
      lines.push(`  [DUPLICATE] ${dup.side} ${formatKey(dup.key)} indices=[${dup.indices.join(',')}]`);
    }
    for (const u of payload.unmatchedBefore || []) {
      lines.push(`  [MISSING_IN_AFTER] ${formatKey(u.key)}`);
    }
    for (const u of payload.unmatchedAfter || []) {
      lines.push(`  [UNEXPECTED_IN_AFTER] ${formatKey(u.key)}`);
    }
    for (const r of payload.results) {
      lines.push(`  [${r.verdict.toUpperCase()}] ${formatKey(r.key)}`);
      for (const f of r.blockingFindings || []) {
        lines.push(`    - BLOCK ${formatFinding(f)}`);
      }
      for (const f of r.reviewFindings || []) {
        lines.push(`    - REVIEW ${formatFinding(f)}`);
      }
      if (r.verdict === 'pass' && r.evidence) {
        const v = r.evidence.vertices;
        const c = r.evidence.distinctColors;
        const vs = r.evidence.voxelSizeMeters;
        lines.push(
          `    - voxel=${vs.before}m->${vs.after}m (${vs.direction}) verts=${v.before}->${v.after} (${v.delta >= 0 ? '+' : ''}${v.deltaPct}%) colors=${c.before}->${c.after} (${c.delta >= 0 ? '+' : ''}${c.deltaPct}%)`
        );
      }
    }
    return lines.join('\n');
  }

  lines.push(`Error: ${payload.reason || 'unknown_error'}`);
  if (payload.file) lines.push(`  file: ${payload.file}`);
  if (payload.flag) lines.push(`  flag: ${payload.flag}`);
  if (payload.detail) lines.push(`  detail: ${payload.detail}`);
  return lines.join('\n');
}
