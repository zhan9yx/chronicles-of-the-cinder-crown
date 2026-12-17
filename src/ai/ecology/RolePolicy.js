/**
 * @file src/ai/ecology/RolePolicy.js
 * Pure-data compiler and deterministic resolver separating threat tier,
 * tactical role, and stackable command/strategy tags (Turn 21 WP-21A,
 * docs/TURN21_EVOLUTION_ACTIONS_AND_SUBCLASS_PLAN.md section 2).
 *
 * Exports (1):
 * - `createRolePolicy(config)` -> consumed by WP-21K (`VariantSpawner`),
 *   WP-21T (`FamilyCatalog` / expansion), WP-21AA (`WildernessStream`),
 *   WP-21V (`CampSimulation` / `CampDuties`), and WP-21R (`CombatChoices` /
 *   `MoveRepertoire`).
 *
 * Compiled policy surface:
 * - `version`: positive safe integer policy version (default `1`).
 * - `roles`: deeply frozen map of `roleId -> roleDef` (code-point key order).
 * - `tags`: deeply frozen map of `tagId -> tagDef` (code-point key order).
 * - `pools`: deeply frozen map of `speciesId -> poolDef` (code-point key order).
 * - `legacySpecialties`: deeply frozen map of `legacySpecialty -> roleId`.
 * - `resolve(request)`: returns deeply frozen `{ ok: true, roleId, tags, legacyRole }`
 *   or `{ ok: false, reason }`.
 * - `mapLegacySpecialty(specialty, source)`: resolves legacy specialty strictly
 *   when `source === 'legacy_specialty'`; never infers from `DPS`/`TANK`/etc.
 * - `legacyRoleFor(roleId)`: returns the declared legacy combat role or `null`.
 *
 * Guarantees:
 * - Zero imports, zero catalog coupling, zero mutable module state, zero clocks,
 *   zero `Math.random`, zero DOM/Three.js/fs/network access.
 * - Own enumerable data descriptors only; never invokes accessors; rejects
 *   dangerous keys, symbol keys, non-enumerable keys, non-plain objects,
 *   sparse arrays, arrays with extra keys, cycles, and unknown keys.
 * - Order-independent compilation and batch-independent deterministic sampling
 *   using isolated host `roll(key)` domain keys scoped by policy version,
 *   worldId, actorId, speciesId, axis, and tag name (never reusing `/tier` or
 *   `/morph` sequences).
 * - Non-executable roles/tags (`executable: false`) never enter draw, cannot be
 *   retained, and cannot serve as fallbacks.
 * - T0 defaults to `none` when neither a non-`none` role nor its pool entry
 *   declares an explicit `minTier`.
 */

const MIN_TIER = 0;
const MAX_TIER = 4;
const DEFAULT_POLICY_VERSION = 1;
const MAX_ID_LENGTH = 64;
const MAX_TOKEN_LENGTH = 128;
const MAX_ACTOR_ID_LENGTH = 256;
const MAX_ANY_OF_DEPTH = 2;
const MAX_ANY_OF_BRANCHES = 16;
const MAX_INT_VALUE = Number.MAX_SAFE_INTEGER;
const LEGACY_SPECIALTY_SOURCE = 'legacy_specialty';
const SELECTION_SOURCE = 'selection';
const LEGACY_ROLE_SOURCE = 'legacy_role';

const ID_RE = /^[a-z][a-z0-9_]*$/;
const TOKEN_RE = /^[a-zA-Z0-9][a-zA-Z0-9_.:-]*$/;
const CONTROL_CHAR_RE = /[\u0000-\u001f\u007f]/;

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const LEGACY_COMBAT_ROLES = new Set(['DPS', 'TANK', 'HEALER', 'CC', 'SUPPORT']);
const DEFAULT_LEGACY_SPECIALTIES = Object.freeze({
  archer: 'archer',
  heavy: 'tank',
  mage: 'mage',
  shaman: 'healer',
});

const SET_AXES = Object.freeze([
  ['parts', 'anyParts', 'forbidsParts'],
  ['weaponClasses', 'anyWeaponClasses', 'forbidsWeaponClasses'],
  ['equipment', 'anyEquipment', 'forbidsEquipment'],
  ['skills', 'anySkills', 'forbidsSkills'],
  ['actions', 'anyActions', 'forbidsActions'],
  ['traits', 'anyTraits', 'forbidsTraits'],
]);
const BOOL_AXES = Object.freeze(['groupPermit', 'canSignal', 'canParley']);

const CONFIG_KEYS = new Set(['version', 'roles', 'tags', 'pools', 'legacySpecialties']);
const ROLE_KEYS = new Set(['id', 'legacyRole', 'minTier', 'maxTier', 'requires', 'executable']);
const TAG_KEYS = new Set(['id', 'minTier', 'maxTier', 'requires', 'executable']);
const POOL_KEYS = new Set([
  'speciesId',
  'minTier',
  'maxTier',
  'allowedCapabilities',
  'entries',
  'tags',
  'fallback',
]);
const POOL_ENTRY_KEYS = new Set(['roleId', 'weight', 'minTier', 'maxTier', 'requires']);
const POOL_TAG_KEYS = new Set(['tagId', 'chance', 'minTier', 'maxTier', 'requires']);
const ALLOWED_CAP_KEYS = new Set([
  'parts',
  'weaponClasses',
  'equipment',
  'skills',
  'actions',
  'traits',
  'social',
  'maxInt',
  'groupPermit',
  'canSignal',
  'canParley',
]);
const RUNTIME_CAP_KEYS = new Set([
  'parts',
  'weaponClasses',
  'equipment',
  'skills',
  'actions',
  'traits',
  'social',
  'int',
  'groupPermit',
  'canSignal',
  'canParley',
]);
const BASE_REQ_KEYS = new Set([
  'parts',
  'anyParts',
  'forbidsParts',
  'weaponClasses',
  'anyWeaponClasses',
  'forbidsWeaponClasses',
  'equipment',
  'anyEquipment',
  'forbidsEquipment',
  'skills',
  'anySkills',
  'forbidsSkills',
  'actions',
  'anyActions',
  'forbidsActions',
  'traits',
  'anyTraits',
  'forbidsTraits',
  'social',
  'forbidsSocial',
  'minInt',
  'maxInt',
  'groupPermit',
  'canSignal',
  'canParley',
  'anyOf',
]);
const TAG_REQ_KEYS = new Set([
  ...BASE_REQ_KEYS,
  'roles',
  'forbidsRoles',
  'tags',
  'anyTags',
  'forbidsTags',
]);
const RESOLVE_KEYS = new Set([
  'speciesId',
  'tier',
  'actorId',
  'capabilities',
  'roll',
  'previous',
  'worldId',
  'excludeRoles',
]);
const PREVIOUS_KEYS = new Set(['source', 'roleId', 'tags', 'specialty', 'role']);

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const cleanZero = value => (value === 0 ? 0 : value);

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

function isValidId(value) {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= MAX_ID_LENGTH &&
    !DANGEROUS_KEYS.has(value) &&
    ID_RE.test(value)
  );
}

function isValidToken(value) {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= MAX_TOKEN_LENGTH &&
    !DANGEROUS_KEYS.has(value) &&
    TOKEN_RE.test(value)
  );
}

function isValidOpaqueId(value) {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= MAX_ACTOR_ID_LENGTH &&
    value.trim().length > 0 &&
    !CONTROL_CHAR_RE.test(value)
  );
}

function isValidTier(value) {
  return typeof value === 'number' && Number.isInteger(value) && value >= MIN_TIER && value <= MAX_TIER;
}

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const key of Object.keys(value)) {
      deepFreeze(value[key]);
    }
  }
  return value;
}

function joinPath(base, key) {
  return base ? `${base}.${key}` : key;
}

function indexPath(base, index) {
  return `${base}[${index}]`;
}

function createReporter() {
  const issues = [];
  return {
    issues,
    add(path, code, message) {
      issues.push({ path: path || '$', code, message });
    },
    throwIfAny() {
      if (issues.length === 0) return;
      issues.sort(
        (a, b) =>
          compareCodePoint(a.path, b.path) ||
          compareCodePoint(a.code, b.code) ||
          compareCodePoint(a.message, b.message)
      );
      const first = issues[0];
      const suffix = issues.length > 1 ? ` (${issues.length} errors total)` : '';
      const err = new TypeError(`RolePolicy: ${first.message} at ${first.path}${suffix}`);
      err.code = first.code;
      err.path = first.path;
      err.issues = Object.freeze(issues.map(item => Object.freeze({ ...item })));
      throw err;
    },
  };
}

function readPlainObject(value, path, allowedKeys, seen, report, { allowFunctions = false } = {}) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    report.add(path, 'invalid_object', 'expected a plain object');
    return null;
  }
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) {
    report.add(path, 'invalid_prototype', 'expected a plain object without custom prototype');
    return null;
  }
  if (seen.has(value)) {
    report.add(path, 'cyclic_reference', 'cyclic reference is not allowed');
    return null;
  }
  const keys = Reflect.ownKeys(value);
  const out = {};
  let ok = true;
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (typeof key !== 'string') {
      report.add(path, 'symbol_key', 'symbol keys are not allowed');
      ok = false;
      continue;
    }
    if (DANGEROUS_KEYS.has(key)) {
      report.add(joinPath(path, key), 'dangerous_key', `forbidden property name "${key}"`);
      ok = false;
      continue;
    }
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) {
      report.add(joinPath(path, key), 'invalid_descriptor', 'only own enumerable data properties are allowed');
      ok = false;
      continue;
    }
    if (allowedKeys && !allowedKeys.has(key)) {
      report.add(joinPath(path, key), 'unknown_key', `unknown property "${key}"`);
      ok = false;
      continue;
    }
    if (!allowFunctions && typeof desc.value === 'function') {
      report.add(joinPath(path, key), 'function_value', 'functions are not allowed in pure-data config');
      ok = false;
      continue;
    }
    out[key] = desc.value;
  }
  if (!ok) return null;
  return out;
}

function readArray(value, path, seen, report, { nonEmpty = false } = {}) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) {
    report.add(path, 'invalid_array', 'expected a plain array');
    return null;
  }
  if (seen.has(value)) {
    report.add(path, 'cyclic_reference', 'cyclic reference is not allowed');
    return null;
  }
  const keys = Reflect.ownKeys(value);
  if (keys.length !== value.length + 1) {
    report.add(path, 'invalid_array_shape', 'sparse arrays and extra array properties are not allowed');
    return null;
  }
  const out = new Array(value.length);
  for (let i = 0; i < value.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(value, i);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) {
      report.add(indexPath(path, i), 'invalid_descriptor', 'array elements must be enumerable data values');
      return null;
    }
    out[i] = desc.value;
  }
  if (nonEmpty && out.length === 0) {
    report.add(path, 'empty_set', 'array must not be empty');
    return null;
  }
  return out;
}

function readUniqueStringList(value, path, seen, report, { nonEmpty = false, validator = isValidToken, label = 'identifier' } = {}) {
  const items = readArray(value, path, seen, report, { nonEmpty });
  if (!items) return null;
  const dedup = new Set();
  const list = [];
  let ok = true;
  for (let i = 0; i < items.length; i += 1) {
    const item = items[i];
    const itemPath = indexPath(path, i);
    if (!validator(item)) {
      report.add(itemPath, 'invalid_identifier', `invalid ${label}`);
      ok = false;
      continue;
    }
    if (dedup.has(item)) {
      report.add(itemPath, 'duplicate_id', `duplicate ${label} "${item}"`);
      ok = false;
      continue;
    }
    dedup.add(item);
    list.push(item);
  }
  if (!ok) return null;
  list.sort(compareCodePoint);
  return list;
}

function readTierBounds(obj, path, report) {
  let minTier = null;
  let maxTier = null;
  let ok = true;
  if (obj.minTier !== undefined) {
    if (!isValidTier(obj.minTier)) {
      report.add(joinPath(path, 'minTier'), 'invalid_tier', 'minTier must be an integer between 0 and 4');
      ok = false;
    } else {
      minTier = obj.minTier;
    }
  }
  if (obj.maxTier !== undefined) {
    if (!isValidTier(obj.maxTier)) {
      report.add(joinPath(path, 'maxTier'), 'invalid_tier', 'maxTier must be an integer between 0 and 4');
      ok = false;
    } else {
      maxTier = obj.maxTier;
    }
  }
  if (ok && minTier !== null && maxTier !== null && minTier > maxTier) {
    report.add(path, 'contradictory_tier', `minTier (${minTier}) exceeds maxTier (${maxTier})`);
    ok = false;
  }
  return { ok, minTier, maxTier };
}

function emptyConstraint() {
  const all = {};
  const any = {};
  const forbids = {};
  for (const [axis] of SET_AXES) {
    all[axis] = new Set();
    any[axis] = [];
    forbids[axis] = new Set();
  }
  return {
    all,
    any,
    forbids,
    social: null,
    forbidsSocial: new Set(),
    roles: null,
    forbidsRoles: new Set(),
    tags: new Set(),
    anyTags: [],
    forbidsTags: new Set(),
    minInt: null,
    maxInt: null,
    bools: { groupPermit: null, canSignal: null, canParley: null },
    anyOf: [],
  };
}

function cloneConstraint(src) {
  const all = {};
  const any = {};
  const forbids = {};
  for (const [axis] of SET_AXES) {
    all[axis] = new Set(src.all[axis]);
    any[axis] = src.any[axis].map(clause => new Set(clause));
    forbids[axis] = new Set(src.forbids[axis]);
  }
  return {
    all,
    any,
    forbids,
    social: src.social ? new Set(src.social) : null,
    forbidsSocial: new Set(src.forbidsSocial),
    roles: src.roles ? new Set(src.roles) : null,
    forbidsRoles: new Set(src.forbidsRoles),
    tags: new Set(src.tags),
    anyTags: src.anyTags.map(clause => new Set(clause)),
    forbidsTags: new Set(src.forbidsTags),
    minInt: src.minInt,
    maxInt: src.maxInt,
    bools: { ...src.bools },
    anyOf: src.anyOf.map(group => group.map(cloneConstraint)),
  };
}

function intersectNullableSets(a, b) {
  if (a === null) return b === null ? null : new Set(b);
  if (b === null) return new Set(a);
  const out = new Set();
  for (const item of a) {
    if (b.has(item)) out.add(item);
  }
  return out;
}

function mergeConstraints(a, b) {
  const out = cloneConstraint(a);
  const conflicts = [];
  for (const [axis] of SET_AXES) {
    for (const item of b.all[axis]) out.all[axis].add(item);
    for (const clause of b.any[axis]) out.any[axis].push(new Set(clause));
    for (const item of b.forbids[axis]) out.forbids[axis].add(item);
  }
  out.social = intersectNullableSets(out.social, b.social);
  for (const item of b.forbidsSocial) out.forbidsSocial.add(item);
  out.roles = intersectNullableSets(out.roles, b.roles);
  for (const item of b.forbidsRoles) out.forbidsRoles.add(item);
  for (const item of b.tags) out.tags.add(item);
  for (const clause of b.anyTags) out.anyTags.push(new Set(clause));
  for (const item of b.forbidsTags) out.forbidsTags.add(item);

  if (b.minInt !== null) out.minInt = out.minInt === null ? b.minInt : Math.max(out.minInt, b.minInt);
  if (b.maxInt !== null) out.maxInt = out.maxInt === null ? b.maxInt : Math.min(out.maxInt, b.maxInt);

  for (const key of BOOL_AXES) {
    if (b.bools[key] !== null) {
      if (out.bools[key] !== null && out.bools[key] !== b.bools[key]) {
        conflicts.push(`conflicting ${key} requirement (${out.bools[key]} vs ${b.bools[key]})`);
      } else {
        out.bools[key] = b.bools[key];
      }
    }
  }
  for (const group of b.anyOf) {
    out.anyOf.push(group.map(cloneConstraint));
  }
  return { constraint: out, conflicts };
}

function parseRequires(raw, path, seen, report, { allowTagFields = false, depth = 0 } = {}) {
  if (raw === undefined) {
    return { constraint: emptyConstraint(), snapshot: null };
  }
  const allowedKeys = allowTagFields && depth === 0 ? TAG_REQ_KEYS : BASE_REQ_KEYS;
  const obj = readPlainObject(raw, path, allowedKeys, seen, report);
  if (!obj) return { constraint: emptyConstraint(), snapshot: null };

  seen.add(raw);
  const c = emptyConstraint();
  const snap = {};

  for (const [axis, anyKey, forbidKey] of SET_AXES) {
    if (obj[axis] !== undefined) {
      const list = readUniqueStringList(obj[axis], joinPath(path, axis), seen, report, {
        nonEmpty: true,
        label: axis,
      });
      if (list) {
        c.all[axis] = new Set(list);
        snap[axis] = list;
      }
    }
    if (obj[anyKey] !== undefined) {
      const list = readUniqueStringList(obj[anyKey], joinPath(path, anyKey), seen, report, {
        nonEmpty: true,
        label: anyKey,
      });
      if (list) {
        c.any[axis].push(new Set(list));
        snap[anyKey] = list;
      }
    }
    if (obj[forbidKey] !== undefined) {
      const list = readUniqueStringList(obj[forbidKey], joinPath(path, forbidKey), seen, report, {
        nonEmpty: true,
        label: forbidKey,
      });
      if (list) {
        c.forbids[axis] = new Set(list);
        snap[forbidKey] = list;
      }
    }
  }

  if (obj.social !== undefined) {
    const list = readUniqueStringList(obj.social, joinPath(path, 'social'), seen, report, {
      nonEmpty: true,
      label: 'social',
    });
    if (list) {
      c.social = new Set(list);
      snap.social = list;
    }
  }
  if (obj.forbidsSocial !== undefined) {
    const list = readUniqueStringList(obj.forbidsSocial, joinPath(path, 'forbidsSocial'), seen, report, {
      nonEmpty: true,
      label: 'social',
    });
    if (list) {
      c.forbidsSocial = new Set(list);
      snap.forbidsSocial = list;
    }
  }

  if (obj.minInt !== undefined) {
    if (typeof obj.minInt !== 'number' || !Number.isSafeInteger(obj.minInt) || obj.minInt < 0) {
      report.add(joinPath(path, 'minInt'), 'invalid_int', 'minInt must be a non-negative safe integer');
    } else {
      c.minInt = cleanZero(obj.minInt);
      snap.minInt = c.minInt;
    }
  }
  if (obj.maxInt !== undefined) {
    if (typeof obj.maxInt !== 'number' || !Number.isSafeInteger(obj.maxInt) || obj.maxInt < 0) {
      report.add(joinPath(path, 'maxInt'), 'invalid_int', 'maxInt must be a non-negative safe integer');
    } else {
      c.maxInt = cleanZero(obj.maxInt);
      snap.maxInt = c.maxInt;
    }
  }

  for (const key of BOOL_AXES) {
    if (obj[key] !== undefined) {
      if (typeof obj[key] !== 'boolean') {
        report.add(joinPath(path, key), 'invalid_boolean', `${key} must be a boolean`);
      } else {
        c.bools[key] = obj[key];
        snap[key] = obj[key];
      }
    }
  }

  if (allowTagFields && depth === 0) {
    if (obj.roles !== undefined) {
      const list = readUniqueStringList(obj.roles, joinPath(path, 'roles'), seen, report, {
        nonEmpty: true,
        validator: isValidId,
        label: 'roleId',
      });
      if (list) {
        c.roles = new Set(list);
        snap.roles = list;
      }
    }
    if (obj.forbidsRoles !== undefined) {
      const list = readUniqueStringList(obj.forbidsRoles, joinPath(path, 'forbidsRoles'), seen, report, {
        nonEmpty: true,
        validator: isValidId,
        label: 'roleId',
      });
      if (list) {
        c.forbidsRoles = new Set(list);
        snap.forbidsRoles = list;
      }
    }
    if (obj.tags !== undefined) {
      const list = readUniqueStringList(obj.tags, joinPath(path, 'tags'), seen, report, {
        nonEmpty: true,
        validator: isValidId,
        label: 'tagId',
      });
      if (list) {
        c.tags = new Set(list);
        snap.tags = list;
      }
    }
    if (obj.anyTags !== undefined) {
      const list = readUniqueStringList(obj.anyTags, joinPath(path, 'anyTags'), seen, report, {
        nonEmpty: true,
        validator: isValidId,
        label: 'tagId',
      });
      if (list) {
        c.anyTags.push(new Set(list));
        snap.anyTags = list;
      }
    }
    if (obj.forbidsTags !== undefined) {
      const list = readUniqueStringList(obj.forbidsTags, joinPath(path, 'forbidsTags'), seen, report, {
        nonEmpty: true,
        validator: isValidId,
        label: 'tagId',
      });
      if (list) {
        c.forbidsTags = new Set(list);
        snap.forbidsTags = list;
      }
    }
  }

  if (obj.anyOf !== undefined) {
    const anyOfPath = joinPath(path, 'anyOf');
    if (depth >= MAX_ANY_OF_DEPTH) {
      report.add(anyOfPath, 'max_depth_exceeded', `anyOf nesting exceeds maximum depth ${MAX_ANY_OF_DEPTH}`);
    } else {
      const branches = readArray(obj.anyOf, anyOfPath, seen, report, { nonEmpty: true });
      if (branches) {
        if (branches.length > MAX_ANY_OF_BRANCHES) {
          report.add(anyOfPath, 'max_branches_exceeded', `anyOf exceeds maximum ${MAX_ANY_OF_BRANCHES} branches`);
        } else {
          const parsedBranches = [];
          const snapBranches = [];
          for (let i = 0; i < branches.length; i += 1) {
            const branch = parseRequires(branches[i], indexPath(anyOfPath, i), seen, report, {
              allowTagFields: false,
              depth: depth + 1,
            });
            parsedBranches.push(branch.constraint);
            snapBranches.push(branch.snapshot ?? {});
          }
          c.anyOf.push(parsedBranches);
          snap.anyOf = snapBranches;
        }
      }
    }
  }

  seen.delete(raw);
  const sortedSnap = Object.keys(snap).length === 0 ? null : sortObjectKeys(snap);
  return { constraint: c, snapshot: sortedSnap };
}

function sortObjectKeys(obj) {
  const out = {};
  for (const key of Object.keys(obj).sort(compareCodePoint)) {
    out[key] = obj[key];
  }
  return out;
}

function parseAllowedCapabilities(raw, path, seen, report) {
  const obj = readPlainObject(raw, path, ALLOWED_CAP_KEYS, seen, report);
  if (!obj) return null;
  seen.add(raw);
  const sets = {};
  const snap = {};
  for (const [axis] of SET_AXES) {
    if (obj[axis] !== undefined) {
      const list = readUniqueStringList(obj[axis], joinPath(path, axis), seen, report, {
        nonEmpty: false,
        label: axis,
      });
      if (list) {
        sets[axis] = new Set(list);
        snap[axis] = list;
      } else {
        sets[axis] = new Set();
      }
    } else {
      sets[axis] = new Set();
      snap[axis] = [];
    }
  }
  let social = new Set();
  if (obj.social !== undefined) {
    const list = readUniqueStringList(obj.social, joinPath(path, 'social'), seen, report, {
      nonEmpty: false,
      label: 'social',
    });
    if (list) {
      social = new Set(list);
      snap.social = list;
    }
  } else {
    snap.social = [];
  }
  let maxInt = null;
  if (obj.maxInt !== undefined) {
    if (typeof obj.maxInt !== 'number' || !Number.isSafeInteger(obj.maxInt) || obj.maxInt < 0) {
      report.add(joinPath(path, 'maxInt'), 'invalid_int', 'maxInt must be a non-negative safe integer');
    } else {
      maxInt = cleanZero(obj.maxInt);
      snap.maxInt = maxInt;
    }
  } else {
    snap.maxInt = null;
  }
  const bools = {};
  for (const key of BOOL_AXES) {
    if (obj[key] !== undefined) {
      if (typeof obj[key] !== 'boolean') {
        report.add(joinPath(path, key), 'invalid_boolean', `${key} must be a boolean`);
        bools[key] = false;
      } else {
        bools[key] = obj[key];
      }
    } else {
      bools[key] = false;
    }
    snap[key] = bools[key];
  }
  seen.delete(raw);
  return { sets, social, maxInt, bools, snapshot: sortObjectKeys(snap) };
}

function findFlatContradictions(c, { allowedCaps = null, extraConflicts = [] } = {}) {
  const reasons = [...extraConflicts];
  if (c.minInt !== null && c.maxInt !== null && c.minInt > c.maxInt) {
    reasons.push(`minInt (${c.minInt}) exceeds maxInt (${c.maxInt})`);
  }
  for (const [axis, anyKey, forbidKey] of SET_AXES) {
    for (const item of c.all[axis]) {
      if (c.forbids[axis].has(item)) {
        reasons.push(`${axis} requires and ${forbidKey} forbids "${item}"`);
      }
      if (allowedCaps && !allowedCaps.sets[axis].has(item)) {
        reasons.push(`${axis} "${item}" is not in pool allowedCapabilities`);
      }
    }
    for (const clause of c.any[axis]) {
      let hasCandidate = false;
      let hasAllowed = false;
      for (const item of clause) {
        if (!c.forbids[axis].has(item)) {
          hasCandidate = true;
          if (!allowedCaps || allowedCaps.sets[axis].has(item)) {
            hasAllowed = true;
            break;
          }
        }
      }
      if (!hasCandidate) {
        reasons.push(`every candidate in ${anyKey} is excluded by ${forbidKey}`);
      } else if (allowedCaps && !hasAllowed) {
        reasons.push(`no candidate in ${anyKey} is allowed by pool allowedCapabilities`);
      }
    }
  }
  if (c.social !== null) {
    if (c.social.size === 0) {
      reasons.push('social requirement intersection is empty');
    } else {
      let hasCandidate = false;
      let hasAllowed = false;
      for (const item of c.social) {
        if (!c.forbidsSocial.has(item)) {
          hasCandidate = true;
          if (!allowedCaps || allowedCaps.social.has(item)) {
            hasAllowed = true;
            break;
          }
        }
      }
      if (!hasCandidate) {
        reasons.push('every allowed social value is excluded by forbidsSocial');
      } else if (allowedCaps && !hasAllowed) {
        reasons.push('no required social value is in pool allowedCapabilities');
      }
    }
  }
  if (c.roles !== null) {
    if (c.roles.size === 0) {
      reasons.push('roles requirement intersection is empty');
    } else {
      let hasCandidate = false;
      for (const item of c.roles) {
        if (!c.forbidsRoles.has(item)) {
          hasCandidate = true;
          break;
        }
      }
      if (!hasCandidate) {
        reasons.push('every allowed role is excluded by forbidsRoles');
      }
    }
  }
  for (const item of c.tags) {
    if (c.forbidsTags.has(item)) {
      reasons.push(`tags requires and forbidsTags forbids "${item}"`);
    }
  }
  for (const clause of c.anyTags) {
    let hasCandidate = false;
    for (const item of clause) {
      if (!c.forbidsTags.has(item)) {
        hasCandidate = true;
        break;
      }
    }
    if (!hasCandidate) {
      reasons.push('every candidate in anyTags is excluded by forbidsTags');
    }
  }
  if (allowedCaps) {
    if (c.minInt !== null && (allowedCaps.maxInt === null || c.minInt > allowedCaps.maxInt)) {
      reasons.push(`minInt (${c.minInt}) exceeds pool allowedCapabilities.maxInt (${allowedCaps.maxInt})`);
    }
    for (const key of BOOL_AXES) {
      if (c.bools[key] === true && allowedCaps.bools[key] !== true) {
        reasons.push(`${key} is required but not enabled in pool allowedCapabilities`);
      }
    }
  }
  return reasons;
}

function isSatisfiableWithAnyOf(c, options = {}) {
  const flat = findFlatContradictions(c, options);
  if (flat.length > 0) return { ok: false, reason: flat[0] };
  if (c.anyOf.length === 0) return { ok: true };

  const [firstGroup, ...restGroups] = c.anyOf;
  const base = cloneConstraint(c);
  base.anyOf = restGroups.map(group => group.map(cloneConstraint));
  let lastReason = 'no anyOf branch is satisfiable';
  for (let i = 0; i < firstGroup.length; i += 1) {
    const merged = mergeConstraints(base, firstGroup[i]);
    if (merged.conflicts.length > 0) {
      lastReason = merged.conflicts[0];
      continue;
    }
    const check = isSatisfiableWithAnyOf(merged.constraint, { allowedCaps: options.allowedCaps });
    if (check.ok) return { ok: true };
    lastReason = check.reason;
  }
  return { ok: false, reason: `no anyOf branch is satisfiable (${lastReason})` };
}

function validateIndividualAnyOfBranches(c, path, report) {
  for (let g = 0; g < c.anyOf.length; g += 1) {
    const group = c.anyOf[g];
    for (let i = 0; i < group.length; i += 1) {
      const branchPath = indexPath(joinPath(path, 'anyOf'), i);
      const check = isSatisfiableWithAnyOf(group[i]);
      if (!check.ok) {
        report.add(branchPath, 'contradictory_requirement', check.reason);
      } else {
        validateIndividualAnyOfBranches(group[i], branchPath, report);
      }
    }
  }
}

function validateTagReferences(c, selfId, path, roleMap, tagMap, report) {
  let ok = true;
  if (c.roles) {
    for (const roleId of [...c.roles].sort(compareCodePoint)) {
      if (!roleMap.has(roleId)) {
        report.add(joinPath(path, 'roles'), 'unknown_role', `unknown roleId "${roleId}"`);
        ok = false;
      }
    }
  }
  for (const roleId of [...c.forbidsRoles].sort(compareCodePoint)) {
    if (!roleMap.has(roleId)) {
      report.add(joinPath(path, 'forbidsRoles'), 'unknown_role', `unknown roleId "${roleId}"`);
      ok = false;
    }
  }
  for (const tagId of [...c.tags].sort(compareCodePoint)) {
    if (tagId === selfId) {
      report.add(joinPath(path, 'tags'), 'self_dependency', `tag "${selfId}" cannot require itself`);
      ok = false;
    } else if (!tagMap.has(tagId)) {
      report.add(joinPath(path, 'tags'), 'unknown_tag', `unknown tagId "${tagId}"`);
      ok = false;
    }
  }
  for (const clause of c.anyTags) {
    for (const tagId of [...clause].sort(compareCodePoint)) {
      if (tagId === selfId) {
        report.add(joinPath(path, 'anyTags'), 'self_dependency', `tag "${selfId}" cannot require itself`);
        ok = false;
      } else if (!tagMap.has(tagId)) {
        report.add(joinPath(path, 'anyTags'), 'unknown_tag', `unknown tagId "${tagId}"`);
        ok = false;
      }
    }
  }
  for (const tagId of [...c.forbidsTags].sort(compareCodePoint)) {
    if (tagId === selfId) {
      report.add(joinPath(path, 'forbidsTags'), 'self_dependency', `tag "${selfId}" cannot forbid itself`);
      ok = false;
    } else if (!tagMap.has(tagId)) {
      report.add(joinPath(path, 'forbidsTags'), 'unknown_tag', `unknown tagId "${tagId}"`);
      ok = false;
    }
  }
  return ok;
}

function validateAndOrderTags(entriesById, getConstraint, getPath, report, { allowedTagIds = null } = {}) {
  const ids = [...entriesById.keys()].sort(compareCodePoint);
  const inDegree = new Map();
  const dependents = new Map();
  for (const id of ids) {
    inDegree.set(id, 0);
    dependents.set(id, []);
  }
  for (const id of ids) {
    const c = getConstraint(entriesById.get(id));
    const deps = new Set(c.tags);
    for (const clause of c.anyTags) {
      for (const dep of clause) deps.add(dep);
    }
    for (const dep of [...deps].sort(compareCodePoint)) {
      if (allowedTagIds && !allowedTagIds.has(dep)) continue;
      if (!entriesById.has(dep)) continue;
      inDegree.set(id, inDegree.get(id) + 1);
      dependents.get(dep).push(id);
    }
  }
  const ready = ids.filter(id => inDegree.get(id) === 0).sort(compareCodePoint);
  const order = [];
  while (ready.length > 0) {
    const current = ready.shift();
    order.push(current);
    for (const next of dependents.get(current)) {
      const deg = inDegree.get(next) - 1;
      inDegree.set(next, deg);
      if (deg === 0) {
        ready.push(next);
        ready.sort(compareCodePoint);
      }
    }
  }
  if (order.length !== ids.length) {
    const cyclic = ids.filter(id => !order.includes(id));
    for (const id of cyclic) {
      report.add(
        getPath(entriesById.get(id)),
        'tag_dependency_cycle',
        `tag "${id}" participates in a dependency cycle`
      );
    }
    return null;
  }

  const ancestors = new Map();
  for (const id of order) {
    const set = new Set([id]);
    const c = getConstraint(entriesById.get(id));
    for (const dep of c.tags) {
      if (!entriesById.has(dep)) continue;
      for (const anc of ancestors.get(dep)) set.add(anc);
    }
    ancestors.set(id, set);
  }
  return { order, ancestors };
}

function checkTransitiveTagConsistency(id, ancestors, entriesById, getNode, getPath, report, options = {}) {
  const group = [...ancestors.get(id)].sort(compareCodePoint);
  let merged = emptyConstraint();
  let minTier = MIN_TIER;
  let maxTier = MAX_TIER;
  const conflicts = [];

  for (const memberId of group) {
    const node = getNode(entriesById.get(memberId));
    minTier = Math.max(minTier, node.minTier);
    maxTier = Math.min(maxTier, node.maxTier);
    const res = mergeConstraints(merged, node.constraint);
    merged = res.constraint;
    conflicts.push(...res.conflicts);
  }
  for (const memberId of group) {
    if (merged.forbidsTags.has(memberId)) {
      conflicts.push(`tag "${id}" transitively requires and forbids "${memberId}"`);
    }
  }
  if (minTier > maxTier) {
    conflicts.push(`tag "${id}" has no overlapping tier range with its required tags (${minTier}..${maxTier})`);
  }
  const sat = isSatisfiableWithAnyOf(merged, {
    allowedCaps: options.allowedCaps ?? null,
    extraConflicts: conflicts,
  });
  if (!sat.ok) {
    report.add(getPath(entriesById.get(id)), 'contradictory_requirement', sat.reason);
    return null;
  }
  return { constraint: merged, minTier, maxTier };
}

function matchesConstraint(c, rawCaps, effectiveCaps, { roleId = null, selectedTags = null } = {}) {
  if (c.minInt !== null && (effectiveCaps.int === null || effectiveCaps.int < c.minInt)) return false;
  if (c.maxInt !== null && (rawCaps.int === null || rawCaps.int > c.maxInt)) return false;

  for (const [axis] of SET_AXES) {
    for (const item of c.all[axis]) {
      if (!effectiveCaps.sets[axis].has(item)) return false;
    }
    for (const clause of c.any[axis]) {
      let matched = false;
      for (const item of clause) {
        if (effectiveCaps.sets[axis].has(item)) {
          matched = true;
          break;
        }
      }
      if (!matched) return false;
    }
    for (const item of c.forbids[axis]) {
      if (rawCaps.sets[axis].has(item)) return false;
    }
  }

  if (c.social !== null) {
    if (effectiveCaps.social === null || !c.social.has(effectiveCaps.social)) return false;
  }
  if (rawCaps.social !== null && c.forbidsSocial.has(rawCaps.social)) return false;

  for (const key of BOOL_AXES) {
    if (c.bools[key] !== null) {
      const value = c.bools[key] === true ? effectiveCaps.bools[key] : rawCaps.bools[key];
      if (value !== c.bools[key]) return false;
    }
  }

  if (c.roles !== null && (roleId === null || !c.roles.has(roleId))) return false;
  if (roleId !== null && c.forbidsRoles.has(roleId)) return false;

  if (selectedTags !== null) {
    for (const tagId of c.tags) {
      if (!selectedTags.has(tagId)) return false;
    }
    for (const clause of c.anyTags) {
      let matched = false;
      for (const tagId of clause) {
        if (selectedTags.has(tagId)) {
          matched = true;
          break;
        }
      }
      if (!matched) return false;
    }
    for (const tagId of c.forbidsTags) {
      if (selectedTags.has(tagId)) return false;
    }
  }

  for (let g = 0; g < c.anyOf.length; g += 1) {
    const group = c.anyOf[g];
    let branchMatched = false;
    for (let i = 0; i < group.length; i += 1) {
      if (matchesConstraint(group[i], rawCaps, effectiveCaps)) {
        branchMatched = true;
        break;
      }
    }
    if (!branchMatched) return false;
  }
  return true;
}

function readRuntimeCapabilities(raw, allowedCaps) {
  const rawSets = {};
  const effSets = {};
  for (const [axis] of SET_AXES) {
    rawSets[axis] = new Set();
    effSets[axis] = new Set();
  }
  const empty = {
    raw: { sets: rawSets, social: null, int: null, bools: { groupPermit: false, canSignal: false, canParley: false } },
    effective: {
      sets: effSets,
      social: null,
      int: null,
      bools: { groupPermit: false, canSignal: false, canParley: false },
    },
  };
  if (raw === undefined || raw === null) return { ok: true, value: empty };

  const report = createReporter();
  const seen = new Set();
  const obj = readPlainObject(raw, 'capabilities', RUNTIME_CAP_KEYS, seen, report);
  if (!obj) return { ok: false };
  seen.add(raw);

  for (const [axis] of SET_AXES) {
    if (obj[axis] === undefined) continue;
    const arr = readArray(obj[axis], joinPath('capabilities', axis), seen, report);
    if (!arr) return { ok: false };
    for (let i = 0; i < arr.length; i += 1) {
      const item = arr[i];
      if (!isValidToken(item)) return { ok: false };
      rawSets[axis].add(item);
      if (allowedCaps.sets[axis].has(item)) effSets[axis].add(item);
    }
  }

  let rawSocial = null;
  let effSocial = null;
  if (obj.social !== undefined) {
    if (!isValidToken(obj.social)) return { ok: false };
    rawSocial = obj.social;
    effSocial = allowedCaps.social.has(obj.social) ? obj.social : null;
  }

  let rawInt = null;
  let effInt = null;
  if (obj.int !== undefined) {
    if (typeof obj.int !== 'number' || !Number.isSafeInteger(obj.int) || obj.int < 0 || obj.int > MAX_INT_VALUE) {
      return { ok: false };
    }
    rawInt = cleanZero(obj.int);
    effInt = allowedCaps.maxInt === null ? rawInt : Math.min(rawInt, allowedCaps.maxInt);
  }

  const rawBools = { groupPermit: false, canSignal: false, canParley: false };
  const effBools = { groupPermit: false, canSignal: false, canParley: false };
  for (const key of BOOL_AXES) {
    if (obj[key] === undefined) continue;
    if (typeof obj[key] !== 'boolean') return { ok: false };
    rawBools[key] = obj[key];
    effBools[key] = obj[key] && allowedCaps.bools[key] === true;
  }

  return {
    ok: true,
    value: {
      raw: { sets: rawSets, social: rawSocial, int: rawInt, bools: rawBools },
      effective: { sets: effSets, social: effSocial, int: effInt, bools: effBools },
    },
  };
}

function readPrevious(raw, roleMap, tagMap, legacySpecialties) {
  if (raw === undefined || raw === null) {
    return { ok: true, roleId: null, tags: new Set() };
  }
  const report = createReporter();
  const seen = new Set();
  const obj = readPlainObject(raw, 'previous', PREVIOUS_KEYS, seen, report);
  if (!obj) return { ok: false, reason: 'invalid_previous' };
  seen.add(raw);

  let source = obj.source;
  if (source !== undefined && typeof source !== 'string') {
    return { ok: false, reason: 'invalid_previous_source' };
  }

  let roleId = null;
  if (obj.role !== undefined || source === LEGACY_ROLE_SOURCE) {
    return { ok: false, reason: 'cannot_infer_role_from_legacy_role' };
  }

  if (obj.specialty !== undefined || source === LEGACY_SPECIALTY_SOURCE) {
    if (source !== LEGACY_SPECIALTY_SOURCE) {
      return { ok: false, reason: 'missing_legacy_source' };
    }
    if (obj.roleId !== undefined) {
      return { ok: false, reason: 'ambiguous_previous_selection' };
    }
    if (obj.specialty !== null && obj.specialty !== undefined) {
      if (typeof obj.specialty !== 'string') {
        return { ok: false, reason: 'invalid_legacy_specialty' };
      }
      if (LEGACY_COMBAT_ROLES.has(obj.specialty)) {
        return { ok: false, reason: 'cannot_infer_role_from_legacy_role' };
      }
      if (!hasOwn(legacySpecialties, obj.specialty)) {
        return { ok: false, reason: 'unmapped_legacy_specialty' };
      }
      roleId = legacySpecialties[obj.specialty];
    }
  } else {
    if (source === undefined) source = SELECTION_SOURCE;
    if (source !== SELECTION_SOURCE) {
      return { ok: false, reason: 'invalid_previous_source' };
    }
    if (obj.roleId !== undefined && obj.roleId !== null) {
      if (typeof obj.roleId === 'string' && LEGACY_COMBAT_ROLES.has(obj.roleId)) {
        return { ok: false, reason: 'cannot_infer_role_from_legacy_role' };
      }
      if (!isValidId(obj.roleId) || !roleMap.has(obj.roleId)) {
        return { ok: false, reason: 'unknown_previous_role' };
      }
      roleId = obj.roleId;
    }
  }

  const tags = new Set();
  if (obj.tags !== undefined) {
    const tagReport = createReporter();
    const list = readUniqueStringList(obj.tags, 'previous.tags', seen, tagReport, {
      nonEmpty: false,
      validator: isValidId,
      label: 'tagId',
    });
    if (!list) return { ok: false, reason: 'invalid_previous_tags' };
    for (const tagId of list) {
      if (!tagMap.has(tagId)) return { ok: false, reason: 'unknown_previous_tag' };
      tags.add(tagId);
    }
  }

  return { ok: true, roleId, tags };
}

function sampleRoll(roll, keyTuple) {
  let value;
  try {
    value = roll(JSON.stringify(keyTuple));
  } catch {
    return { ok: false, reason: 'roll_failed' };
  }
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return { ok: false, reason: 'invalid_roll_value' };
  }
  const normalized = cleanZero(value);
  if (normalized < 0 || normalized >= 1) {
    return { ok: false, reason: 'invalid_roll_value' };
  }
  return { ok: true, value: normalized };
}

function weightedPick(eligible, u) {
  let total = 0;
  for (let i = 0; i < eligible.length; i += 1) {
    total += eligible[i].weight;
  }
  const target = u * total;
  let acc = 0;
  for (let i = 0; i < eligible.length; i += 1) {
    acc += eligible[i].weight;
    if (target < acc) return eligible[i];
  }
  return eligible[eligible.length - 1];
}

function conflictsWithSelected(tagNode, selectedTags, poolTagMap) {
  for (const chosen of selectedTags) {
    if (tagNode.constraint.forbidsTags.has(chosen)) return true;
    const chosenNode = poolTagMap.get(chosen);
    if (chosenNode && chosenNode.constraint.forbidsTags.has(tagNode.tagId)) return true;
  }
  return false;
}

/**
 * Compiles a pure-data role policy configuration into an immutable resolver.
 * Throws a `TypeError` with `.path`, `.code`, and `.issues` on any schema,
 * reference, weight, capability, cycle, or contradiction error.
 */
export function createRolePolicy(config) {
  const report = createReporter();
  const seen = new Set();

  const root = readPlainObject(config, '', CONFIG_KEYS, seen, report);
  report.throwIfAny();
  seen.add(config);

  let version = DEFAULT_POLICY_VERSION;
  if (root.version !== undefined) {
    if (typeof root.version !== 'number' || !Number.isSafeInteger(root.version) || root.version < 1) {
      report.add('version', 'invalid_version', 'version must be a positive safe integer');
    } else {
      version = root.version;
    }
  }

  const rawRoles = root.roles === undefined
    ? (report.add('roles', 'missing_field', 'roles is required'), null)
    : readArray(root.roles, 'roles', seen, report, { nonEmpty: true });
  const rawTags = root.tags === undefined
    ? (report.add('tags', 'missing_field', 'tags is required'), null)
    : readArray(root.tags, 'tags', seen, report, { nonEmpty: false });
  const rawPools = root.pools === undefined
    ? (report.add('pools', 'missing_field', 'pools is required'), null)
    : readArray(root.pools, 'pools', seen, report, { nonEmpty: true });
  report.throwIfAny();

  // 1. Parse and validate roles.
  seen.add(root.roles);
  const roleMap = new Map();
  for (let i = 0; i < rawRoles.length; i += 1) {
    const path = indexPath('roles', i);
    const obj = readPlainObject(rawRoles[i], path, ROLE_KEYS, seen, report);
    if (!obj) continue;
    seen.add(rawRoles[i]);

    const id = obj.id;
    let ok = true;
    if (!isValidId(id)) {
      report.add(joinPath(path, 'id'), 'invalid_id', 'role id must be a valid snake_case identifier');
      ok = false;
    } else if (roleMap.has(id)) {
      report.add(joinPath(path, 'id'), 'duplicate_id', `duplicate role id "${id}"`);
      ok = false;
    }

    if (typeof obj.legacyRole !== 'string' || !LEGACY_COMBAT_ROLES.has(obj.legacyRole)) {
      report.add(
        joinPath(path, 'legacyRole'),
        'invalid_legacy_role',
        'legacyRole must be one of DPS, TANK, HEALER, CC, SUPPORT'
      );
      ok = false;
    } else if (id === 'none' && obj.legacyRole !== 'DPS') {
      report.add(joinPath(path, 'legacyRole'), 'invalid_none_legacy_role', 'role "none" must project to DPS');
      ok = false;
    }

    let executable = true;
    if (obj.executable !== undefined) {
      if (typeof obj.executable !== 'boolean') {
        report.add(joinPath(path, 'executable'), 'invalid_boolean', 'executable must be a boolean');
        ok = false;
      } else {
        executable = obj.executable;
      }
    }

    const bounds = readTierBounds(obj, path, report);
    const req = parseRequires(obj.requires, joinPath(path, 'requires'), seen, report, { allowTagFields: false });
    validateIndividualAnyOfBranches(req.constraint, joinPath(path, 'requires'), report);
    const sat = isSatisfiableWithAnyOf(req.constraint);
    if (!sat.ok) {
      report.add(joinPath(path, 'requires'), 'contradictory_requirement', sat.reason);
      ok = false;
    }

    seen.delete(rawRoles[i]);
    if (!ok || !bounds.ok) continue;

    roleMap.set(id, {
      id,
      path,
      legacyRole: obj.legacyRole,
      explicitMinTier: bounds.minTier,
      explicitMaxTier: bounds.maxTier,
      minTier: bounds.minTier ?? MIN_TIER,
      maxTier: bounds.maxTier ?? MAX_TIER,
      executable,
      constraint: req.constraint,
      requiresSnapshot: req.snapshot,
    });
  }
  seen.delete(root.roles);

  // 2. Parse legacy specialty mapping.
  const legacySpecialties = {};
  if (root.legacySpecialties === undefined) {
    for (const key of Object.keys(DEFAULT_LEGACY_SPECIALTIES).sort(compareCodePoint)) {
      const target = DEFAULT_LEGACY_SPECIALTIES[key];
      if (roleMap.has(target) && roleMap.get(target).executable) {
        legacySpecialties[key] = target;
      }
    }
  } else {
    const rawLegacy = readPlainObject(root.legacySpecialties, 'legacySpecialties', null, seen, report);
    if (rawLegacy) {
      for (const key of Object.keys(rawLegacy).sort(compareCodePoint)) {
        const entryPath = joinPath('legacySpecialties', key);
        if (!isValidId(key) || LEGACY_COMBAT_ROLES.has(key)) {
          report.add(entryPath, 'invalid_legacy_specialty', `invalid legacy specialty key "${key}"`);
          continue;
        }
        const target = rawLegacy[key];
        if (!isValidId(target) || !roleMap.has(target)) {
          report.add(entryPath, 'unknown_role', `legacy specialty "${key}" targets unknown role "${String(target)}"`);
          continue;
        }
        if (!roleMap.get(target).executable) {
          report.add(
            entryPath,
            'non_executable_legacy_target',
            `legacy specialty "${key}" targets non-executable role "${target}"`
          );
          continue;
        }
        legacySpecialties[key] = target;
      }
    }
  }

  // 3. Parse and validate tags.
  seen.add(root.tags);
  const tagMap = new Map();
  for (let i = 0; i < rawTags.length; i += 1) {
    const path = indexPath('tags', i);
    const obj = readPlainObject(rawTags[i], path, TAG_KEYS, seen, report);
    if (!obj) continue;
    seen.add(rawTags[i]);

    const id = obj.id;
    let ok = true;
    if (!isValidId(id)) {
      report.add(joinPath(path, 'id'), 'invalid_id', 'tag id must be a valid snake_case identifier');
      ok = false;
    } else if (tagMap.has(id)) {
      report.add(joinPath(path, 'id'), 'duplicate_id', `duplicate tag id "${id}"`);
      ok = false;
    }

    let executable = true;
    if (obj.executable !== undefined) {
      if (typeof obj.executable !== 'boolean') {
        report.add(joinPath(path, 'executable'), 'invalid_boolean', 'executable must be a boolean');
        ok = false;
      } else {
        executable = obj.executable;
      }
    }

    const bounds = readTierBounds(obj, path, report);
    const req = parseRequires(obj.requires, joinPath(path, 'requires'), seen, report, { allowTagFields: true });
    validateIndividualAnyOfBranches(req.constraint, joinPath(path, 'requires'), report);
    const sat = isSatisfiableWithAnyOf(req.constraint);
    if (!sat.ok) {
      report.add(joinPath(path, 'requires'), 'contradictory_requirement', sat.reason);
      ok = false;
    }

    seen.delete(rawTags[i]);
    if (!ok || !bounds.ok) continue;

    tagMap.set(id, {
      id,
      path,
      explicitMinTier: bounds.minTier,
      explicitMaxTier: bounds.maxTier,
      minTier: bounds.minTier ?? MIN_TIER,
      maxTier: bounds.maxTier ?? MAX_TIER,
      executable,
      constraint: req.constraint,
      requiresSnapshot: req.snapshot,
    });
  }
  seen.delete(root.tags);

  report.throwIfAny();

  // Validate global tag references, cycles, and transitive consistency.
  for (const tagId of [...tagMap.keys()].sort(compareCodePoint)) {
    const tag = tagMap.get(tagId);
    validateTagReferences(tag.constraint, tagId, joinPath(tag.path, 'requires'), roleMap, tagMap, report);
    if (tag.constraint.roles) {
      let hasMatchingRoleTier = false;
      for (const roleId of tag.constraint.roles) {
        const role = roleMap.get(roleId);
        if (!role || tag.constraint.forbidsRoles.has(roleId)) continue;
        if (Math.max(role.minTier, tag.minTier) <= Math.min(role.maxTier, tag.maxTier)) {
          hasMatchingRoleTier = true;
          break;
        }
      }
      if (!hasMatchingRoleTier && [...tag.constraint.roles].every(id => roleMap.has(id))) {
        report.add(
          tag.path,
          'contradictory_tier',
          `tag "${tagId}" tier range does not overlap any of its allowed roles`
        );
      }
    }
  }
  report.throwIfAny();

  const globalTagOrder = validateAndOrderTags(
    tagMap,
    node => node.constraint,
    node => node.path,
    report
  );
  report.throwIfAny();

  for (const tagId of globalTagOrder.order) {
    checkTransitiveTagConsistency(
      tagId,
      globalTagOrder.ancestors,
      tagMap,
      node => node,
      node => node.path,
      report
    );
  }
  report.throwIfAny();

  // 4. Parse and validate species pools.
  seen.add(root.pools);
  const poolMap = new Map();
  for (let i = 0; i < rawPools.length; i += 1) {
    const beforePoolIssues = report.issues.length;
    const path = indexPath('pools', i);
    const obj = readPlainObject(rawPools[i], path, POOL_KEYS, seen, report);
    if (!obj) continue;
    seen.add(rawPools[i]);

    const speciesId = obj.speciesId;
    if (!isValidId(speciesId)) {
      report.add(joinPath(path, 'speciesId'), 'invalid_id', 'speciesId must be a valid snake_case identifier');
    } else if (poolMap.has(speciesId)) {
      report.add(joinPath(path, 'speciesId'), 'duplicate_id', `duplicate pool for species "${speciesId}"`);
    }

    const bounds = readTierBounds(obj, path, report);
    const poolMinTier = bounds.minTier ?? MIN_TIER;
    const poolMaxTier = bounds.maxTier ?? MAX_TIER;

    const allowedCaps = obj.allowedCapabilities === undefined
      ? (report.add(joinPath(path, 'allowedCapabilities'), 'missing_field', 'allowedCapabilities is required'), null)
      : parseAllowedCapabilities(obj.allowedCapabilities, joinPath(path, 'allowedCapabilities'), seen, report);

    const rawEntries = obj.entries === undefined
      ? (report.add(joinPath(path, 'entries'), 'missing_field', 'entries is required'), null)
      : readArray(obj.entries, joinPath(path, 'entries'), seen, report, { nonEmpty: true });

    let fallback = null;
    if (obj.fallback === undefined) {
      report.add(joinPath(path, 'fallback'), 'missing_fallback', 'fallback must be declared explicitly (roleId or null)');
    } else if (obj.fallback !== null) {
      if (!isValidId(obj.fallback) || !roleMap.has(obj.fallback)) {
        report.add(joinPath(path, 'fallback'), 'unknown_role', `unknown fallback role "${String(obj.fallback)}"`);
      } else {
        const fbRole = roleMap.get(obj.fallback);
        if (!fbRole.executable) {
          report.add(joinPath(path, 'fallback'), 'non_executable_fallback', `fallback role "${fbRole.id}" is not executable`);
        } else if (Math.max(fbRole.minTier, poolMinTier) > Math.min(fbRole.maxTier, poolMaxTier)) {
          report.add(
            joinPath(path, 'fallback'),
            'fallback_tier_unreachable',
            `fallback role "${fbRole.id}" tier range does not overlap pool range`
          );
        } else if (allowedCaps) {
          const fbSat = isSatisfiableWithAnyOf(fbRole.constraint, { allowedCaps });
          if (!fbSat.ok) {
            report.add(joinPath(path, 'fallback'), 'fallback_capability_not_allowed', fbSat.reason);
          } else {
            fallback = fbRole.id;
          }
        }
      }
    }

    const entryMap = new Map();
    if (rawEntries && allowedCaps) {
      seen.add(obj.entries);
      for (let j = 0; j < rawEntries.length; j += 1) {
        const entryPath = indexPath(joinPath(path, 'entries'), j);
        const eObj = readPlainObject(rawEntries[j], entryPath, POOL_ENTRY_KEYS, seen, report);
        if (!eObj) continue;
        seen.add(rawEntries[j]);

        const roleId = eObj.roleId;
        let ok = true;
        if (!isValidId(roleId) || !roleMap.has(roleId)) {
          report.add(joinPath(entryPath, 'roleId'), 'unknown_role', `unknown roleId "${String(roleId)}"`);
          ok = false;
        } else if (entryMap.has(roleId)) {
          report.add(joinPath(entryPath, 'roleId'), 'duplicate_id', `duplicate roleId "${roleId}" in pool entries`);
          ok = false;
        }

        let weight = 0;
        if (typeof eObj.weight !== 'number' || !Number.isFinite(eObj.weight)) {
          report.add(joinPath(entryPath, 'weight'), 'invalid_weight', 'weight must be a finite non-negative number');
          ok = false;
        } else {
          weight = cleanZero(eObj.weight);
          if (weight < 0) {
            report.add(joinPath(entryPath, 'weight'), 'invalid_weight', 'weight must not be negative');
            ok = false;
          }
        }

        const eBounds = readTierBounds(eObj, entryPath, report);
        const eReq = parseRequires(eObj.requires, joinPath(entryPath, 'requires'), seen, report, {
          allowTagFields: false,
        });
        validateIndividualAnyOfBranches(eReq.constraint, joinPath(entryPath, 'requires'), report);
        const localSat = isSatisfiableWithAnyOf(eReq.constraint);
        if (!localSat.ok) {
          report.add(joinPath(entryPath, 'requires'), 'contradictory_requirement', localSat.reason);
          ok = false;
        }

        seen.delete(rawEntries[j]);
        if (!ok || !eBounds.ok) continue;

        const role = roleMap.get(roleId);
        const defaultEntryMin = roleId === 'none' || role.maxTier === 0
          ? MIN_TIER
          : (role.explicitMinTier !== null ? role.explicitMinTier : 1);
        const entryMin = eBounds.minTier ?? defaultEntryMin;
        const entryMax = eBounds.maxTier ?? role.maxTier;

        if (role.explicitMinTier !== null && eBounds.minTier !== null && eBounds.minTier < role.explicitMinTier) {
          report.add(
            joinPath(entryPath, 'minTier'),
            'tier_below_role_floor',
            `minTier (${eBounds.minTier}) is below role "${roleId}" minTier (${role.explicitMinTier})`
          );
          continue;
        }
        if (role.explicitMaxTier !== null && eBounds.maxTier !== null && eBounds.maxTier > role.explicitMaxTier) {
          report.add(
            joinPath(entryPath, 'maxTier'),
            'tier_above_role_ceiling',
            `maxTier (${eBounds.maxTier}) exceeds role "${roleId}" maxTier (${role.explicitMaxTier})`
          );
          continue;
        }
        if (entryMin > entryMax) {
          report.add(entryPath, 'contradictory_tier', `effective minTier (${entryMin}) exceeds maxTier (${entryMax})`);
          continue;
        }
        if (Math.max(entryMin, poolMinTier) > Math.min(entryMax, poolMaxTier)) {
          report.add(entryPath, 'entry_tier_unreachable', `role "${roleId}" tier range does not overlap pool range`);
          continue;
        }

        const merged = mergeConstraints(role.constraint, eReq.constraint);
        const sat = isSatisfiableWithAnyOf(merged.constraint, {
          allowedCaps,
          extraConflicts: merged.conflicts,
        });
        if (!sat.ok) {
          report.add(
            entryPath,
            sat.reason.includes('allowedCapabilities') ? 'capability_not_allowed' : 'contradictory_requirement',
            sat.reason
          );
          continue;
        }

        entryMap.set(roleId, {
          roleId,
          path: entryPath,
          weight,
          minTier: Math.max(entryMin, poolMinTier),
          maxTier: Math.min(entryMax, poolMaxTier),
          executable: role.executable,
          legacyRole: role.legacyRole,
          constraint: merged.constraint,
          requiresSnapshot: eReq.snapshot,
        });
      }
      seen.delete(obj.entries);

      if (entryMap.size > 0) {
        const sortedEntries = [...entryMap.values()].sort((a, b) => compareCodePoint(a.roleId, b.roleId));
        let totalExecutableWeight = 0;
        for (const entry of sortedEntries) {
          if (entry.executable) totalExecutableWeight += entry.weight;
        }
        if (!Number.isFinite(totalExecutableWeight)) {
          report.add(joinPath(path, 'entries'), 'weight_overflow', 'sum of executable entry weights overflows');
        } else if (totalExecutableWeight <= 0) {
          report.add(
            joinPath(path, 'entries'),
            'zero_total_weight',
            'sum of executable entry weights must be greater than zero'
          );
        }
      }
    }

    const poolTagMap = new Map();
    if (obj.tags !== undefined && allowedCaps) {
      const rawPoolTags = readArray(obj.tags, joinPath(path, 'tags'), seen, report, { nonEmpty: false });
      if (rawPoolTags) {
        seen.add(obj.tags);
        for (let j = 0; j < rawPoolTags.length; j += 1) {
          const tagPath = indexPath(joinPath(path, 'tags'), j);
          const tObj = readPlainObject(rawPoolTags[j], tagPath, POOL_TAG_KEYS, seen, report);
          if (!tObj) continue;
          seen.add(rawPoolTags[j]);

          const tagId = tObj.tagId;
          let ok = true;
          if (!isValidId(tagId) || !tagMap.has(tagId)) {
            report.add(joinPath(tagPath, 'tagId'), 'unknown_tag', `unknown tagId "${String(tagId)}"`);
            ok = false;
          } else if (poolTagMap.has(tagId)) {
            report.add(joinPath(tagPath, 'tagId'), 'duplicate_id', `duplicate tagId "${tagId}" in pool tags`);
            ok = false;
          }

          let chance = 0;
          if (typeof tObj.chance !== 'number' || !Number.isFinite(tObj.chance)) {
            report.add(joinPath(tagPath, 'chance'), 'invalid_chance', 'chance must be a finite number in [0, 1]');
            ok = false;
          } else {
            chance = cleanZero(tObj.chance);
            if (chance < 0 || chance > 1) {
              report.add(joinPath(tagPath, 'chance'), 'invalid_chance', 'chance must be between 0 and 1 inclusive');
              ok = false;
            }
          }

          const tBounds = readTierBounds(tObj, tagPath, report);
          const tReq = parseRequires(tObj.requires, joinPath(tagPath, 'requires'), seen, report, {
            allowTagFields: true,
          });
          validateIndividualAnyOfBranches(tReq.constraint, joinPath(tagPath, 'requires'), report);
          const localSat = isSatisfiableWithAnyOf(tReq.constraint);
          if (!localSat.ok) {
            report.add(joinPath(tagPath, 'requires'), 'contradictory_requirement', localSat.reason);
            ok = false;
          }
          if (ok && !validateTagReferences(tReq.constraint, tagId, joinPath(tagPath, 'requires'), roleMap, tagMap, report)) {
            ok = false;
          }

          seen.delete(rawPoolTags[j]);
          if (!ok || !tBounds.ok) continue;

          const tag = tagMap.get(tagId);
          if (tag.explicitMinTier !== null && tBounds.minTier !== null && tBounds.minTier < tag.explicitMinTier) {
            report.add(
              joinPath(tagPath, 'minTier'),
              'tier_below_tag_floor',
              `minTier (${tBounds.minTier}) is below tag "${tagId}" minTier (${tag.explicitMinTier})`
            );
            continue;
          }
          if (tag.explicitMaxTier !== null && tBounds.maxTier !== null && tBounds.maxTier > tag.explicitMaxTier) {
            report.add(
              joinPath(tagPath, 'maxTier'),
              'tier_above_tag_ceiling',
              `maxTier (${tBounds.maxTier}) exceeds tag "${tagId}" maxTier (${tag.explicitMaxTier})`
            );
            continue;
          }
          const tMin = tBounds.minTier ?? tag.minTier;
          const tMax = tBounds.maxTier ?? tag.maxTier;
          if (tMin > tMax) {
            report.add(tagPath, 'contradictory_tier', `effective minTier (${tMin}) exceeds maxTier (${tMax})`);
            continue;
          }
          if (Math.max(tMin, poolMinTier) > Math.min(tMax, poolMaxTier)) {
            report.add(tagPath, 'tag_tier_unreachable', `tag "${tagId}" tier range does not overlap pool range`);
            continue;
          }

          const merged = mergeConstraints(tag.constraint, tReq.constraint);
          const sat = isSatisfiableWithAnyOf(merged.constraint, {
            allowedCaps,
            extraConflicts: merged.conflicts,
          });
          if (!sat.ok) {
            report.add(
              tagPath,
              sat.reason.includes('allowedCapabilities') ? 'capability_not_allowed' : 'contradictory_requirement',
              sat.reason
            );
            continue;
          }

          poolTagMap.set(tagId, {
            tagId,
            path: tagPath,
            chance,
            minTier: Math.max(tMin, poolMinTier),
            maxTier: Math.min(tMax, poolMaxTier),
            executable: tag.executable,
            constraint: merged.constraint,
            requiresSnapshot: tReq.snapshot,
          });
        }
        seen.delete(obj.tags);
      }
    }

    // Validate pool-local tag reachability, cycles, and compatibility with pool roles.
    let poolTagOrder = [];
    if (allowedCaps && poolTagMap.size > 0 && report.issues.length === beforePoolIssues) {
      const selectableRoles = [];
      for (const entry of [...entryMap.values()].sort((a, b) => compareCodePoint(a.roleId, b.roleId))) {
        if (entry.executable) selectableRoles.push(entry);
      }
      if (fallback !== null && (!entryMap.has(fallback) || !entryMap.get(fallback).executable)) {
        const fbRole = roleMap.get(fallback);
        selectableRoles.push({
          roleId: fbRole.id,
          minTier: Math.max(fbRole.minTier, poolMinTier),
          maxTier: Math.min(fbRole.maxTier, poolMaxTier),
          constraint: fbRole.constraint,
        });
      }

      const executablePoolTagIds = new Set(
        [...poolTagMap.values()].filter(node => node.executable).map(node => node.tagId)
      );

      const beforeTagDeps = report.issues.length;
      for (const tagId of [...poolTagMap.keys()].sort(compareCodePoint)) {
        const node = poolTagMap.get(tagId);
        if (!node.executable) continue;
        for (const dep of [...node.constraint.tags].sort(compareCodePoint)) {
          if (!executablePoolTagIds.has(dep)) {
            report.add(
              node.path,
              'missing_required_tag_in_pool',
              `tag "${tagId}" requires tag "${dep}" which is not executable in pool "${speciesId}"`
            );
          }
        }
        for (const clause of node.constraint.anyTags) {
          if (![...clause].some(dep => executablePoolTagIds.has(dep))) {
            report.add(
              node.path,
              'missing_required_tag_in_pool',
              `tag "${tagId}" requires one of [${[...clause].sort(compareCodePoint).join(', ')}] in pool "${speciesId}"`
            );
          }
        }
      }

      const executablePoolTagMap = new Map(
        [...poolTagMap.entries()].filter(([, node]) => node.executable)
      );
      if (report.issues.length === beforeTagDeps && executablePoolTagMap.size > 0) {
        const ordered = validateAndOrderTags(
          executablePoolTagMap,
          node => node.constraint,
          node => node.path,
          report,
          { allowedTagIds: executablePoolTagIds }
        );
        if (ordered) {
          poolTagOrder = ordered.order;
          for (const tagId of ordered.order) {
            const checked = checkTransitiveTagConsistency(
              tagId,
              ordered.ancestors,
              executablePoolTagMap,
              node => node,
              node => node.path,
              report,
              { allowedCaps }
            );
            if (!checked) continue;
            const compatibleRole = selectableRoles.some(roleNode => {
              if (checked.constraint.roles && !checked.constraint.roles.has(roleNode.roleId)) return false;
              if (checked.constraint.forbidsRoles.has(roleNode.roleId)) return false;
              if (Math.max(roleNode.minTier, checked.minTier) > Math.min(roleNode.maxTier, checked.maxTier)) {
                return false;
              }
              const joined = mergeConstraints(roleNode.constraint, checked.constraint);
              return isSatisfiableWithAnyOf(joined.constraint, {
                allowedCaps,
                extraConflicts: joined.conflicts,
              }).ok;
            });
            if (!compatibleRole) {
              report.add(
                executablePoolTagMap.get(tagId).path,
                'tag_role_unreachable_in_pool',
                `tag "${tagId}" cannot co-occur with any selectable role in pool "${speciesId}"`
              );
            }
          }
        }
      }
    }

    seen.delete(rawPools[i]);
    if (isValidId(speciesId) && !poolMap.has(speciesId) && allowedCaps) {
      const sortedEntries = [...entryMap.values()].sort((a, b) => compareCodePoint(a.roleId, b.roleId));
      poolMap.set(speciesId, {
        speciesId,
        minTier: poolMinTier,
        maxTier: poolMaxTier,
        allowedCaps,
        entries: sortedEntries,
        entryMap,
        fallback,
        tagMap: poolTagMap,
        tagOrder: poolTagOrder,
      });
    }
  }
  seen.delete(root.pools);
  seen.delete(config);

  report.throwIfAny();

  // 5. Build deeply frozen public snapshots in canonical code-point order.
  const frozenRoles = {};
  for (const id of [...roleMap.keys()].sort(compareCodePoint)) {
    const role = roleMap.get(id);
    frozenRoles[id] = {
      id: role.id,
      legacyRole: role.legacyRole,
      minTier: role.minTier,
      maxTier: role.maxTier,
      executable: role.executable,
      ...(role.requiresSnapshot ? { requires: role.requiresSnapshot } : {}),
    };
  }

  const frozenTags = {};
  for (const id of [...tagMap.keys()].sort(compareCodePoint)) {
    const tag = tagMap.get(id);
    frozenTags[id] = {
      id: tag.id,
      minTier: tag.minTier,
      maxTier: tag.maxTier,
      executable: tag.executable,
      ...(tag.requiresSnapshot ? { requires: tag.requiresSnapshot } : {}),
    };
  }

  const frozenPools = {};
  for (const speciesId of [...poolMap.keys()].sort(compareCodePoint)) {
    const pool = poolMap.get(speciesId);
    frozenPools[speciesId] = {
      speciesId: pool.speciesId,
      minTier: pool.minTier,
      maxTier: pool.maxTier,
      allowedCapabilities: pool.allowedCaps.snapshot,
      entries: pool.entries.map(entry => ({
        roleId: entry.roleId,
        weight: entry.weight,
        minTier: entry.minTier,
        maxTier: entry.maxTier,
        executable: entry.executable,
        ...(entry.requiresSnapshot ? { requires: entry.requiresSnapshot } : {}),
      })),
      tags: [...pool.tagMap.keys()].sort(compareCodePoint).map(tagId => {
        const t = pool.tagMap.get(tagId);
        return {
          tagId: t.tagId,
          chance: t.chance,
          minTier: t.minTier,
          maxTier: t.maxTier,
          executable: t.executable,
          ...(t.requiresSnapshot ? { requires: t.requiresSnapshot } : {}),
        };
      }),
      fallback: pool.fallback,
    };
  }

  const frozenLegacySpecialties = deepFreeze(sortObjectKeys(legacySpecialties));
  deepFreeze(frozenRoles);
  deepFreeze(frozenTags);
  deepFreeze(frozenPools);

  function mapLegacySpecialty(specialty, source) {
    if (source !== LEGACY_SPECIALTY_SOURCE) return null;
    if (typeof specialty !== 'string' || !hasOwn(frozenLegacySpecialties, specialty)) return null;
    return frozenLegacySpecialties[specialty];
  }

  function legacyRoleFor(roleId) {
    if (typeof roleId !== 'string' || !roleMap.has(roleId)) return null;
    return roleMap.get(roleId).legacyRole;
  }

  function resolve(request) {
    const reqReport = createReporter();
    const reqSeen = new Set();
    const req = readPlainObject(request, 'request', RESOLVE_KEYS, reqSeen, reqReport, { allowFunctions: true });
    if (!req) return Object.freeze({ ok: false, reason: 'invalid_request' });
    reqSeen.add(request);

    if (!isValidId(req.speciesId)) return Object.freeze({ ok: false, reason: 'invalid_species_id' });
    const pool = poolMap.get(req.speciesId);
    if (!pool) return Object.freeze({ ok: false, reason: 'unknown_species' });

    if (!isValidTier(req.tier)) return Object.freeze({ ok: false, reason: 'invalid_tier' });
    if (req.tier < pool.minTier || req.tier > pool.maxTier) {
      return Object.freeze({ ok: false, reason: 'tier_out_of_pool_range' });
    }

    if (!isValidOpaqueId(req.actorId)) return Object.freeze({ ok: false, reason: 'invalid_actor_id' });

    let worldId = null;
    if (req.worldId !== undefined && req.worldId !== null) {
      if (!isValidOpaqueId(req.worldId)) return Object.freeze({ ok: false, reason: 'invalid_world_id' });
      worldId = req.worldId;
    }

    if (typeof req.roll !== 'function') return Object.freeze({ ok: false, reason: 'invalid_roll' });

    let excludeSet = null;
    let sortedExcludes = null;
    if (req.excludeRoles !== undefined) {
      const exReport = createReporter();
      const list = readUniqueStringList(req.excludeRoles, 'excludeRoles', reqSeen, exReport, {
        nonEmpty: false,
        validator: isValidId,
        label: 'roleId',
      });
      if (!list) return Object.freeze({ ok: false, reason: 'invalid_exclude_roles' });
      for (const roleId of list) {
        if (!roleMap.has(roleId)) return Object.freeze({ ok: false, reason: 'unknown_excluded_role' });
      }
      if (list.length > 0) {
        sortedExcludes = list;
        excludeSet = new Set(list);
      }
    }

    const capsRes = readRuntimeCapabilities(req.capabilities, pool.allowedCaps);
    if (!capsRes.ok) return Object.freeze({ ok: false, reason: 'invalid_capabilities' });
    const { raw: rawCaps, effective: effectiveCaps } = capsRes.value;

    const prevRes = readPrevious(req.previous, roleMap, tagMap, frozenLegacySpecialties);
    if (!prevRes.ok) return Object.freeze({ ok: false, reason: prevRes.reason });

    // Validate previously held tags do not directly contradict each other.
    const prevTagList = [...prevRes.tags].sort(compareCodePoint);
    for (let i = 0; i < prevTagList.length; i += 1) {
      const a = tagMap.get(prevTagList[i]);
      for (let j = i + 1; j < prevTagList.length; j += 1) {
        const b = tagMap.get(prevTagList[j]);
        if (a.constraint.forbidsTags.has(b.id) || b.constraint.forbidsTags.has(a.id)) {
          return Object.freeze({ ok: false, reason: 'conflicting_previous_tags' });
        }
      }
    }

    const isExcluded = roleId => excludeSet !== null && excludeSet.has(roleId);

    // 1. Resolve roleId: retain eligible previous role in pool entries first, else draw, else fallback.
    let roleId = null;
    if (prevRes.roleId !== null && !isExcluded(prevRes.roleId)) {
      const prevEntry = pool.entryMap.get(prevRes.roleId);
      if (
        prevEntry &&
        prevEntry.executable &&
        req.tier >= prevEntry.minTier &&
        req.tier <= prevEntry.maxTier &&
        matchesConstraint(prevEntry.constraint, rawCaps, effectiveCaps)
      ) {
        roleId = prevEntry.roleId;
      }
    }

    if (roleId === null) {
      const eligible = [];
      for (let i = 0; i < pool.entries.length; i += 1) {
        const entry = pool.entries[i];
        if (!entry.executable || entry.weight <= 0 || isExcluded(entry.roleId)) continue;
        if (req.tier < entry.minTier || req.tier > entry.maxTier) continue;
        if (!matchesConstraint(entry.constraint, rawCaps, effectiveCaps)) continue;
        eligible.push(entry);
      }
      if (eligible.length > 0) {
        const keyTuple = sortedExcludes
          ? ['role_policy', version, worldId, req.actorId, pool.speciesId, 'role', sortedExcludes]
          : ['role_policy', version, worldId, req.actorId, pool.speciesId, 'role'];
        const sampled = sampleRoll(req.roll, keyTuple);
        if (!sampled.ok) return Object.freeze({ ok: false, reason: sampled.reason });
        roleId = weightedPick(eligible, sampled.value).roleId;
      } else if (pool.fallback !== null && !isExcluded(pool.fallback)) {
        const fbRole = roleMap.get(pool.fallback);
        if (
          fbRole.executable &&
          req.tier >= fbRole.minTier &&
          req.tier <= fbRole.maxTier &&
          matchesConstraint(fbRole.constraint, rawCaps, effectiveCaps)
        ) {
          roleId = fbRole.id;
        } else {
          return Object.freeze({ ok: false, reason: 'fallback_ineligible' });
        }
      } else {
        return Object.freeze({ ok: false, reason: 'no_eligible_role' });
      }
    }

    // 2. Resolve tags: retain eligible previous tags before rolling newly unlocked tags.
    const selectedTags = new Set();
    const canSelectTag = tagNode =>
      req.tier >= tagNode.minTier &&
      req.tier <= tagNode.maxTier &&
      !conflictsWithSelected(tagNode, selectedTags, pool.tagMap) &&
      matchesConstraint(tagNode.constraint, rawCaps, effectiveCaps, { roleId, selectedTags });

    for (let i = 0; i < pool.tagOrder.length; i += 1) {
      const tagId = pool.tagOrder[i];
      if (!prevRes.tags.has(tagId)) continue;
      const tagNode = pool.tagMap.get(tagId);
      if (canSelectTag(tagNode)) selectedTags.add(tagId);
    }

    for (let i = 0; i < pool.tagOrder.length; i += 1) {
      const tagId = pool.tagOrder[i];
      if (selectedTags.has(tagId)) continue;
      const tagNode = pool.tagMap.get(tagId);
      if (!canSelectTag(tagNode)) continue;
      if (prevRes.tags.has(tagId)) {
        selectedTags.add(tagId);
        continue;
      }
      if (tagNode.chance <= 0) continue;
      if (tagNode.chance >= 1) {
        selectedTags.add(tagId);
        continue;
      }
      const keyTuple = ['role_policy', version, worldId, req.actorId, pool.speciesId, 'tag', tagId];
      const sampled = sampleRoll(req.roll, keyTuple);
      if (!sampled.ok) return Object.freeze({ ok: false, reason: sampled.reason });
      if (sampled.value < tagNode.chance) {
        selectedTags.add(tagId);
      }
    }

    const sortedTags = Object.freeze([...selectedTags].sort(compareCodePoint));
    const legacyRole = roleMap.get(roleId).legacyRole;
    return Object.freeze({ ok: true, roleId, tags: sortedTags, legacyRole });
  }

  return Object.freeze({
    version,
    roles: frozenRoles,
    tags: frozenTags,
    pools: frozenPools,
    legacySpecialties: frozenLegacySpecialties,
    resolve,
    mapLegacySpecialty,
    legacyRoleFor,
  });
}
