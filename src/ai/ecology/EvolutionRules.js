/**
 * @file src/ai/ecology/EvolutionRules.js
 * Pure, deterministic, read-only compiler and evaluator for permanent evolution DAGs
 * (docs/TURN21_EVOLUTION_ACTIONS_AND_SUBCLASS_PLAN.md section 3).
 *
 * Guarantees:
 * - Zero external imports, zero mutable module state, zero clocks.
 * - Pure-data compilation using own enumerable data descriptors only (never invokes getters).
 * - Rejects duplicate IDs, duplicate node identities, ambiguous wildcard/explicit forms,
 *   dangling edges, cycles, self-loops, unknown triggers or incomplete trigger semantics,
 *   unknown/invalid/unsatisfiable conditions, malformed or negative costs, naming-only
 *   target bypasses, and injected-catalog mismatches at compile time.
 * - Rejects functions/callbacks at compile time and runtime; never invokes callbacks and
 *   never deducts costs, consumes evidence, or mutates state.
 * - Bounded `when` predicates: non-empty `all`/`any` combinators plus string condition IDs,
 *   maximum AST depth 4 (leaf = 1), maximum total AST nodes 32 (including combinators).
 * - Missing or null values never match any condition (no implicit inference).
 * - Temporary form changes belong to StatusEffects / TemporaryForm, never this DAG.
 * - Runtime rejections in `evaluate()` return frozen `{ ok: false, reason, ... }` without throwing.
 * - Compiled rules and all `evaluate()` outputs are deeply frozen.
 *
 * Single budgeted named export: `compileEvolution` (Plan section 9.1; consumed by WP-21V/Z/AF).
 */

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const MAX_WHEN_DEPTH = 4;
const MAX_WHEN_NODES = 32;
const MAX_JSON_DEPTH = 32;
const MAX_DNF_STEPS = 8192;

const TOP_REQUIRED_KEYS = ['nodes', 'edges', 'conditions'];
const TOP_ALLOWED_KEYS = new Set([...TOP_REQUIRED_KEYS, 'triggers', 'catalog', 'version']);

const CATALOG_ALLOWED_KEYS = new Set(['species', 'families', 'looks', 'items', 'biomes']);
const LOOK_KEYS = ['familyId', 'rank', 'specialty', 'form', 'regional'];
const LOOK_KEY_SET = new Set(LOOK_KEYS);

const TRIGGER_KEYS = ['id', 'source', 'freshness', 'dedupe', 'consume'];
const TRIGGER_KEY_SET = new Set(TRIGGER_KEYS);

const NODE_REQUIRED_KEYS = ['id', 'speciesId'];
const NODE_ALLOWED_KEYS = new Set([...NODE_REQUIRED_KEYS, 'familyId', 'form', 'look', 'lookBiomeId', 'namingOnly']);

const CONDITION_SOURCES = new Set(['member', 'facts', 'day']);
const CONDITION_OPS = new Set([
  'eq', 'neq', 'gt', 'gte', 'lt', 'lte', 'in', 'notIn', 'includes', 'excludes', 'exists', 'evidenceGte',
]);
const CONDITION_REQUIRED_KEYS = ['id', 'source', 'op'];
const CONDITION_ALLOWED_KEYS = new Set([...CONDITION_REQUIRED_KEYS, 'path', 'value', 'reason']);

const EVIDENCE_SPEC_REQUIRED_KEYS = ['kind', 'min'];
const EVIDENCE_SPEC_ALLOWED_KEYS = new Set([...EVIDENCE_SPEC_REQUIRED_KEYS, 'maxAgeDays', 'dedupeBy', 'tag']);
const DEFAULT_EVIDENCE_DEDUPE_BY = Object.freeze(['dedupeKey', 'commandId', 'killId', 'sourceId']);

const EDGE_REQUIRED_KEYS = ['id', 'from', 'to', 'trigger', 'priority', 'when', 'cost'];
const EDGE_ALLOWED_KEYS = new Set([
  ...EDGE_REQUIRED_KEYS, 'targetLook', 'targetLookBiomeId', 'residency', 'targetTier',
]);

const COST_ALLOWED_KEYS = new Set(['items', 'evidence', 'namingPermit']);
const COST_ITEM_KEYS = ['itemId', 'count'];
const COST_ITEM_KEY_SET = new Set(COST_ITEM_KEYS);
const COST_EVIDENCE_KEYS = ['kind', 'count'];
const COST_EVIDENCE_KEY_SET = new Set(COST_EVIDENCE_KEYS);

const EVAL_REQUIRED_KEYS = ['member', 'facts', 'trigger', 'day'];
const EVAL_ALLOWED_KEYS = new Set(EVAL_REQUIRED_KEYS);

const DEFAULT_TRIGGERS = Object.freeze([
  Object.freeze({
    id: 'day_boundary',
    source: 'camp_day_boundary',
    freshness: 'current_day',
    dedupe: 'actor_day',
    consume: 'evidence_and_cost',
  }),
  Object.freeze({
    id: 'naming',
    source: 'trusted_parley_action',
    freshness: 'same_tick',
    dedupe: 'world_issuer_command',
    consume: 'permit_and_cost',
  }),
]);

const EMPTY_ARRAY = Object.freeze([]);
const EMPTY_STRING_SET = new Set();

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const isNonEmptyString = value => typeof value === 'string' && value.length > 0 && value.trim() === value;
const isSafeId = value => isNonEmptyString(value) && !DANGEROUS_KEYS.has(value);
const isNonNegativeSafeInt = value => Number.isSafeInteger(value) && value >= 0;
const isPositiveSafeInt = value => Number.isSafeInteger(value) && value >= 1;
const isFiniteNumber = value => typeof value === 'number' && Number.isFinite(value);
const normalizeZero = value => (value === 0 ? 0 : value);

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

const compareById = (a, b) => compareCodePoint(a.id, b.id);
const compareEdges = (a, b) => (b.priority - a.priority) || compareCodePoint(a.id, b.id);

function compileError(path, code, detail, ErrorCtor = TypeError) {
  const err = new ErrorCtor(`Evolution rules (${code}) at ${path}: ${detail}`);
  err.code = code;
  err.path = path;
  return err;
}

function rejectRuntime(reason, extra = null) {
  if (!extra) return Object.freeze({ ok: false, reason });
  return Object.freeze({ ok: false, reason, ...extra });
}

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

function readOwnData(obj, key) {
  if (obj === null || typeof obj !== 'object' || Array.isArray(obj)) {
    return { present: false, valid: false, value: undefined };
  }
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return { present: false, valid: true, value: undefined };
  if (!desc.enumerable || !hasOwn(desc, 'value')) {
    return { present: true, valid: false, value: undefined };
  }
  return { present: true, valid: true, value: desc.value };
}

function requireRecord(value, path, requiredKeys, allowedSet) {
  const rec = inspectRecord(value);
  if (!rec.ok) {
    throw compileError(rec.key ? `${path}.${rec.key}` : path, 'invalid_record', rec.detail);
  }
  for (let i = 0; i < requiredKeys.length; i += 1) {
    const key = requiredKeys[i];
    if (!hasOwn(value, key)) {
      throw compileError(`${path}.${key}`, 'missing_field', 'missing required field');
    }
  }
  for (let i = 0; i < rec.keys.length; i += 1) {
    const key = rec.keys[i];
    if (!allowedSet.has(key)) {
      throw compileError(`${path}.${key}`, 'unknown_field', 'unknown field');
    }
  }
  return rec.keys;
}

function lookKey(look) {
  return JSON.stringify([look.familyId, look.rank, look.specialty, look.form, look.regional]);
}

function parseLookTuple(raw, path) {
  requireRecord(raw, path, LOOK_KEYS, LOOK_KEY_SET);
  const { familyId, rank, specialty, form, regional } = raw;
  if (!isSafeId(familyId)) {
    throw compileError(`${path}.familyId`, 'invalid_look', 'must be a non-empty trimmed identifier');
  }
  if (!isSafeId(rank)) {
    throw compileError(`${path}.rank`, 'invalid_look', 'must be a non-empty trimmed identifier');
  }
  if (!isSafeId(form)) {
    throw compileError(`${path}.form`, 'invalid_look', 'must be a non-empty trimmed identifier');
  }
  if (specialty !== null && !isSafeId(specialty)) {
    throw compileError(`${path}.specialty`, 'invalid_look', 'must be null or a non-empty trimmed identifier');
  }
  if (regional !== null && !isSafeId(regional)) {
    throw compileError(`${path}.regional`, 'invalid_look', 'must be null or a non-empty trimmed identifier');
  }
  return Object.freeze({ familyId, rank, specialty, form, regional });
}

function parseStringSetField(raw, path, code) {
  if (!isPlainArray(raw)) {
    throw compileError(path, code, 'must be a plain array of strings');
  }
  const seen = new Set();
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (!isSafeId(item)) {
      throw compileError(`${path}[${i}]`, code, 'must be a non-empty trimmed identifier');
    }
    if (seen.has(item)) {
      throw compileError(`${path}[${i}]`, code, `duplicate entry "${item}"`, RangeError);
    }
    seen.add(item);
  }
  return seen;
}

function parseCatalogMap(raw, path, extractEntry) {
  const map = new Map();
  if (isPlainArray(raw)) {
    for (let i = 0; i < raw.length; i += 1) {
      const id = raw[i];
      if (!isSafeId(id)) {
        throw compileError(`${path}[${i}]`, 'invalid_catalog', 'must be a non-empty trimmed identifier');
      }
      if (map.has(id)) {
        throw compileError(`${path}[${i}]`, 'invalid_catalog', `duplicate catalog id "${id}"`, RangeError);
      }
      map.set(id, null);
    }
    return map;
  }
  const rec = inspectRecord(raw);
  if (!rec.ok) {
    throw compileError(rec.key ? `${path}.${rec.key}` : path, 'invalid_catalog', rec.detail);
  }
  for (let i = 0; i < rec.keys.length; i += 1) {
    const id = rec.keys[i];
    if (!isSafeId(id)) {
      throw compileError(`${path}.${id}`, 'invalid_catalog', 'must be a non-empty trimmed identifier');
    }
    const val = raw[id];
    if (val === true) {
      map.set(id, null);
      continue;
    }
    const entryRec = inspectRecord(val);
    if (!entryRec.ok) {
      throw compileError(
        entryRec.key ? `${path}.${id}.${entryRec.key}` : `${path}.${id}`,
        'invalid_catalog',
        'catalog entry must be true or a plain object',
      );
    }
    map.set(id, extractEntry ? extractEntry(val, `${path}.${id}`) : null);
  }
  return map;
}

function readOptionalIdArray(obj, field, path) {
  const prop = readOwnData(obj, field);
  if (!prop.valid) throw compileError(`${path}.${field}`, 'invalid_catalog', 'invalid property descriptor');
  if (!prop.present || prop.value === undefined) return null;
  if (!isPlainArray(prop.value)) {
    throw compileError(`${path}.${field}`, 'invalid_catalog', 'must be a plain array of identifiers');
  }
  const out = [];
  for (let i = 0; i < prop.value.length; i += 1) {
    if (!isSafeId(prop.value[i])) {
      throw compileError(`${path}.${field}[${i}]`, 'invalid_catalog', 'must be a non-empty trimmed identifier');
    }
    out.push(prop.value[i]);
  }
  return Object.freeze(out);
}

function extractSpeciesMeta(entry, path) {
  const biomes = readOptionalIdArray(entry, 'biomes', path);
  const famProp = readOwnData(entry, 'family');
  if (!famProp.valid) throw compileError(`${path}.family`, 'invalid_catalog', 'invalid property descriptor');
  let familyId = null;
  let forms = null;
  let ranks = null;
  if (famProp.present && famProp.value !== undefined) {
    const famRec = inspectRecord(famProp.value);
    if (!famRec.ok) {
      throw compileError(`${path}.family`, 'invalid_catalog', famRec.detail);
    }
    const idProp = readOwnData(famProp.value, 'id');
    if (!idProp.valid || (idProp.present && !isSafeId(idProp.value))) {
      throw compileError(`${path}.family.id`, 'invalid_catalog', 'must be a non-empty trimmed identifier');
    }
    familyId = idProp.present ? idProp.value : null;
    forms = readOptionalIdArray(famProp.value, 'forms', `${path}.family`);
    ranks = readOptionalIdArray(famProp.value, 'ranks', `${path}.family`);
  }
  return Object.freeze({
    biomes: biomes ? new Set(biomes) : null,
    familyId,
    forms: forms ? new Set(forms) : null,
    ranks,
  });
}

function extractFamilyMeta(entry, path) {
  const speciesProp = readOwnData(entry, 'species');
  const speciesIdProp = readOwnData(entry, 'speciesId');
  if (!speciesProp.valid || !speciesIdProp.valid) {
    throw compileError(path, 'invalid_catalog', 'invalid species property descriptor');
  }
  let speciesId = null;
  if (speciesProp.present && speciesProp.value !== undefined) {
    if (!isSafeId(speciesProp.value)) {
      throw compileError(`${path}.species`, 'invalid_catalog', 'must be a non-empty trimmed identifier');
    }
    speciesId = speciesProp.value;
  } else if (speciesIdProp.present && speciesIdProp.value !== undefined) {
    if (!isSafeId(speciesIdProp.value)) {
      throw compileError(`${path}.speciesId`, 'invalid_catalog', 'must be a non-empty trimmed identifier');
    }
    speciesId = speciesIdProp.value;
  }
  let forms = readOptionalIdArray(entry, 'forms', path);
  const famProp = readOwnData(entry, 'family');
  if (!famProp.valid) throw compileError(`${path}.family`, 'invalid_catalog', 'invalid property descriptor');
  if (famProp.present && famProp.value !== undefined) {
    const famRec = inspectRecord(famProp.value);
    if (!famRec.ok) throw compileError(`${path}.family`, 'invalid_catalog', famRec.detail);
    if (!forms) forms = readOptionalIdArray(famProp.value, 'forms', `${path}.family`);
  }
  return Object.freeze({
    speciesId,
    forms: forms ? new Set(forms) : null,
  });
}

function compileCatalog(raw) {
  requireRecord(raw, 'catalog', [], CATALOG_ALLOWED_KEYS);
  const species = hasOwn(raw, 'species') ? parseCatalogMap(raw.species, 'catalog.species', extractSpeciesMeta) : null;
  const families = hasOwn(raw, 'families') ? parseCatalogMap(raw.families, 'catalog.families', extractFamilyMeta) : null;
  const items = hasOwn(raw, 'items') ? parseCatalogMap(raw.items, 'catalog.items', null) : null;
  const biomes = hasOwn(raw, 'biomes') ? parseCatalogMap(raw.biomes, 'catalog.biomes', null) : null;
  let looks = null;
  if (hasOwn(raw, 'looks')) {
    if (!isPlainArray(raw.looks)) {
      throw compileError('catalog.looks', 'invalid_catalog', 'must be a plain array of look tuples');
    }
    const keys = new Set();
    const list = [];
    for (let i = 0; i < raw.looks.length; i += 1) {
      const tuple = parseLookTuple(raw.looks[i], `catalog.looks[${i}]`);
      const k = lookKey(tuple);
      if (!keys.has(k)) {
        keys.add(k);
        list.push(tuple);
      }
    }
    looks = Object.freeze({ keys, list: Object.freeze(list) });
  }
  return Object.freeze({ species, families, looks, items, biomes });
}

function compileTriggers(raw) {
  const source = raw === undefined ? DEFAULT_TRIGGERS : raw;
  if (!isPlainArray(source)) {
    throw compileError('triggers', 'invalid_triggers', 'must be a plain array');
  }
  const map = new Map();
  for (let i = 0; i < source.length; i += 1) {
    const path = `triggers[${i}]`;
    const entry = source[i];
    requireRecord(entry, path, TRIGGER_KEYS, TRIGGER_KEY_SET);
    const { id, source: src, freshness, dedupe, consume } = entry;
    if (!isSafeId(id)) {
      throw compileError(`${path}.id`, 'invalid_trigger', 'must be a non-empty trimmed identifier');
    }
    for (const [field, val] of [['source', src], ['freshness', freshness], ['dedupe', dedupe], ['consume', consume]]) {
      if (!isNonEmptyString(val)) {
        throw compileError(`${path}.${field}`, 'invalid_trigger', 'must be a non-empty trimmed string');
      }
    }
    if (map.has(id)) {
      throw compileError(`${path}.id`, 'duplicate_trigger', `duplicate trigger "${id}"`, RangeError);
    }
    map.set(id, Object.freeze({ id, source: src, freshness, dedupe, consume }));
  }
  return map;
}

function compileNodes(raw, catalog) {
  if (!isPlainArray(raw)) {
    throw compileError('nodes', 'invalid_nodes', 'must be a plain array');
  }
  const byId = new Map();
  const identityKeys = new Set();
  const wildcardSpecies = new Map();
  const explicitSpecies = new Map();

  for (let i = 0; i < raw.length; i += 1) {
    const path = `nodes[${i}]`;
    const entry = raw[i];
    requireRecord(entry, path, NODE_REQUIRED_KEYS, NODE_ALLOWED_KEYS);
    const { id, speciesId } = entry;
    if (!isSafeId(id)) {
      throw compileError(`${path}.id`, 'invalid_node', 'must be a non-empty trimmed identifier');
    }
    if (byId.has(id)) {
      throw compileError(`${path}.id`, 'duplicate_node', `duplicate node "${id}"`, RangeError);
    }
    if (!isSafeId(speciesId)) {
      throw compileError(`${path}.speciesId`, 'invalid_node', 'must be a non-empty trimmed identifier');
    }

    let familyId = null;
    if (hasOwn(entry, 'familyId')) {
      if (!isSafeId(entry.familyId)) {
        throw compileError(`${path}.familyId`, 'invalid_node', 'must be a non-empty trimmed identifier');
      }
      familyId = entry.familyId;
    }

    let form = null;
    if (hasOwn(entry, 'form')) {
      if (entry.form !== null && !isSafeId(entry.form)) {
        throw compileError(`${path}.form`, 'invalid_node', 'must be null or a non-empty trimmed identifier');
      }
      form = entry.form;
    }

    let look = null;
    if (hasOwn(entry, 'look')) {
      look = parseLookTuple(entry.look, `${path}.look`);
      if (familyId !== null && look.familyId !== familyId) {
        throw compileError(`${path}.look.familyId`, 'invalid_look', `must match node familyId "${familyId}"`);
      }
      if (form !== null && look.form !== form) {
        throw compileError(`${path}.look.form`, 'invalid_look', `must match node form "${form}"`);
      }
    }

    let lookBiomeId = null;
    if (hasOwn(entry, 'lookBiomeId')) {
      if (!isSafeId(entry.lookBiomeId)) {
        throw compileError(`${path}.lookBiomeId`, 'invalid_node', 'must be a non-empty trimmed identifier');
      }
      lookBiomeId = entry.lookBiomeId;
    }

    let namingOnly = false;
    if (hasOwn(entry, 'namingOnly')) {
      if (typeof entry.namingOnly !== 'boolean') {
        throw compileError(`${path}.namingOnly`, 'invalid_node', 'must be a boolean');
      }
      namingOnly = entry.namingOnly;
    }

    const identityKey = JSON.stringify([speciesId, form]);
    if (identityKeys.has(identityKey)) {
      throw compileError(
        path,
        'duplicate_node_identity',
        `duplicate node identity for species "${speciesId}" and form ${JSON.stringify(form)}`,
        RangeError,
      );
    }
    if (form === null && explicitSpecies.has(speciesId)) {
      throw compileError(
        `${path}.form`,
        'ambiguous_node_form',
        `cannot mix unspecified form with explicit form for species "${speciesId}" (conflicts with "${explicitSpecies.get(speciesId)}")`,
        RangeError,
      );
    }
    if (form !== null && wildcardSpecies.has(speciesId)) {
      throw compileError(
        `${path}.form`,
        'ambiguous_node_form',
        `cannot mix explicit form "${form}" with unspecified form for species "${speciesId}" (conflicts with "${wildcardSpecies.get(speciesId)}")`,
        RangeError,
      );
    }

    if (catalog) {
      if (catalog.species) {
        if (!catalog.species.has(speciesId)) {
          throw compileError(`${path}.speciesId`, 'unknown_species', `unknown species "${speciesId}"`);
        }
        const meta = catalog.species.get(speciesId);
        if (meta) {
          if (familyId !== null && meta.familyId !== null && meta.familyId !== familyId) {
            throw compileError(
              `${path}.familyId`,
              'family_species_mismatch',
              `species "${speciesId}" belongs to family "${meta.familyId}", not "${familyId}"`,
            );
          }
          if (form !== null && meta.forms !== null && !meta.forms.has(form)) {
            throw compileError(`${path}.form`, 'unknown_form', `unknown form "${form}" for species "${speciesId}"`);
          }
          if (lookBiomeId !== null && meta.biomes !== null && !meta.biomes.has(lookBiomeId)) {
            throw compileError(
              `${path}.lookBiomeId`,
              'unreachable_look_biome',
              `biome "${lookBiomeId}" is not in species "${speciesId}" biomes`,
            );
          }
        }
      }
      if (catalog.families && familyId !== null) {
        if (!catalog.families.has(familyId)) {
          throw compileError(`${path}.familyId`, 'unknown_family', `unknown family "${familyId}"`);
        }
        const fMeta = catalog.families.get(familyId);
        if (fMeta) {
          if (fMeta.speciesId !== null && fMeta.speciesId !== speciesId) {
            throw compileError(
              `${path}.speciesId`,
              'family_species_mismatch',
              `family "${familyId}" is bound to species "${fMeta.speciesId}", not "${speciesId}"`,
            );
          }
          if (form !== null && fMeta.forms !== null && !fMeta.forms.has(form)) {
            throw compileError(`${path}.form`, 'unknown_form', `unknown form "${form}" for family "${familyId}"`);
          }
        }
      }
      if (catalog.looks && look !== null && !catalog.looks.keys.has(lookKey(look))) {
        throw compileError(`${path}.look`, 'unknown_look', `look tuple ${lookKey(look)} is not in catalog.looks`);
      }
      if (catalog.biomes && lookBiomeId !== null && !catalog.biomes.has(lookBiomeId)) {
        throw compileError(`${path}.lookBiomeId`, 'unknown_biome', `unknown biome "${lookBiomeId}"`);
      }
    }

    identityKeys.add(identityKey);
    if (form === null) wildcardSpecies.set(speciesId, id);
    else if (!explicitSpecies.has(speciesId)) explicitSpecies.set(speciesId, id);

    byId.set(id, Object.freeze({ id, speciesId, familyId, form, look, lookBiomeId, namingOnly }));
  }

  return byId;
}

function parsePathSegments(raw, path) {
  if (!isNonEmptyString(raw)) {
    throw compileError(path, 'invalid_path', 'must be a non-empty trimmed dot-separated string');
  }
  const parts = raw.split('.');
  for (let i = 0; i < parts.length; i += 1) {
    if (!isSafeId(parts[i])) {
      throw compileError(path, 'invalid_path', `invalid or forbidden path segment "${parts[i]}"`);
    }
  }
  return Object.freeze(parts);
}

function parsePrimitive(value, path, code) {
  const type = typeof value;
  if (type === 'string' || type === 'boolean') return { value, valueType: type };
  if (type === 'number' && Number.isFinite(value)) return { value: normalizeZero(value), valueType: 'number' };
  throw compileError(path, code, 'must be a string, boolean, or finite number');
}

function parsePrimitiveList(raw, path, code) {
  if (!isPlainArray(raw) || raw.length === 0) {
    throw compileError(path, code, 'must be a non-empty plain array', RangeError);
  }
  const first = parsePrimitive(raw[0], `${path}[0]`, code);
  if (first.valueType === 'boolean') {
    throw compileError(`${path}[0]`, code, 'use eq or neq for boolean comparisons');
  }
  const seen = new Set();
  const out = [];
  for (let i = 0; i < raw.length; i += 1) {
    const parsed = parsePrimitive(raw[i], `${path}[${i}]`, code);
    if (parsed.valueType !== first.valueType) {
      throw compileError(`${path}[${i}]`, code, `all entries must be of type "${first.valueType}"`);
    }
    if (seen.has(parsed.value)) {
      throw compileError(`${path}[${i}]`, code, `duplicate value ${JSON.stringify(parsed.value)}`, RangeError);
    }
    seen.add(parsed.value);
    out.push(parsed.value);
  }
  return { value: Object.freeze(out), valueType: first.valueType };
}

function parseEvidenceSpec(raw, path) {
  requireRecord(raw, path, EVIDENCE_SPEC_REQUIRED_KEYS, EVIDENCE_SPEC_ALLOWED_KEYS);
  if (!isNonEmptyString(raw.kind)) {
    throw compileError(`${path}.kind`, 'invalid_condition', 'must be a non-empty trimmed string');
  }
  if (!isPositiveSafeInt(raw.min)) {
    throw compileError(`${path}.min`, 'invalid_condition', 'must be a positive safe integer', RangeError);
  }
  let maxAgeDays = null;
  if (hasOwn(raw, 'maxAgeDays')) {
    if (!isNonNegativeSafeInt(raw.maxAgeDays)) {
      throw compileError(`${path}.maxAgeDays`, 'invalid_condition', 'must be a non-negative safe integer', RangeError);
    }
    maxAgeDays = raw.maxAgeDays;
  }
  let dedupeBy = DEFAULT_EVIDENCE_DEDUPE_BY;
  if (hasOwn(raw, 'dedupeBy')) {
    const fields = parseStringSetField(raw.dedupeBy, `${path}.dedupeBy`, 'invalid_condition');
    if (fields.size === 0) {
      throw compileError(`${path}.dedupeBy`, 'invalid_condition', 'must contain at least one field', RangeError);
    }
    dedupeBy = Object.freeze([...fields].sort(compareCodePoint));
  }
  let tag = null;
  if (hasOwn(raw, 'tag')) {
    if (!isNonEmptyString(raw.tag)) {
      throw compileError(`${path}.tag`, 'invalid_condition', 'must be a non-empty trimmed string');
    }
    tag = raw.tag;
  }
  return Object.freeze({ kind: raw.kind, min: raw.min, maxAgeDays, dedupeBy, tag });
}

function compileConditions(raw) {
  if (!isPlainArray(raw)) {
    throw compileError('conditions', 'invalid_conditions', 'must be a plain array');
  }
  const byId = new Map();
  for (let i = 0; i < raw.length; i += 1) {
    const cPath = `conditions[${i}]`;
    const entry = raw[i];
    requireRecord(entry, cPath, CONDITION_REQUIRED_KEYS, CONDITION_ALLOWED_KEYS);
    const { id, source, op } = entry;
    if (!isSafeId(id)) {
      throw compileError(`${cPath}.id`, 'invalid_condition', 'must be a non-empty trimmed identifier');
    }
    if (byId.has(id)) {
      throw compileError(`${cPath}.id`, 'duplicate_condition', `duplicate condition "${id}"`, RangeError);
    }
    if (!CONDITION_SOURCES.has(source)) {
      throw compileError(`${cPath}.source`, 'invalid_condition', 'must be "member", "facts", or "day"');
    }
    if (!CONDITION_OPS.has(op)) {
      throw compileError(`${cPath}.op`, 'invalid_condition', `unsupported operator "${String(op)}"`);
    }

    let pathStr = null;
    let segments = EMPTY_ARRAY;
    if (source === 'day') {
      if (hasOwn(entry, 'path')) {
        throw compileError(`${cPath}.path`, 'invalid_condition', 'path is not allowed when source is "day"');
      }
      if (op === 'includes' || op === 'excludes' || op === 'evidenceGte' || op === 'exists') {
        throw compileError(`${cPath}.op`, 'invalid_condition', `operator "${op}" is not valid for source "day"`);
      }
    } else {
      if (!hasOwn(entry, 'path')) {
        throw compileError(`${cPath}.path`, 'missing_field', 'path is required when source is "member" or "facts"');
      }
      segments = parsePathSegments(entry.path, `${cPath}.path`);
      pathStr = segments.join('.');
    }

    const hasVal = hasOwn(entry, 'value');
    let value = null;
    let valueType = null;
    if (op === 'exists') {
      if (hasVal) {
        throw compileError(`${cPath}.value`, 'invalid_condition', 'value is not allowed for operator "exists"');
      }
    } else {
      if (!hasVal) {
        throw compileError(`${cPath}.value`, 'missing_field', `value is required for operator "${op}"`);
      }
      if (op === 'eq' || op === 'neq' || op === 'includes' || op === 'excludes') {
        const parsed = parsePrimitive(entry.value, `${cPath}.value`, 'invalid_condition');
        value = parsed.value;
        valueType = parsed.valueType;
      } else if (op === 'gt' || op === 'gte' || op === 'lt' || op === 'lte') {
        if (!isFiniteNumber(entry.value)) {
          throw compileError(`${cPath}.value`, 'invalid_condition', 'must be a finite number');
        }
        value = normalizeZero(entry.value);
        valueType = 'number';
      } else if (op === 'in' || op === 'notIn') {
        const parsed = parsePrimitiveList(entry.value, `${cPath}.value`, 'invalid_condition');
        value = parsed.value;
        valueType = parsed.valueType;
      } else if (op === 'evidenceGte') {
        value = parseEvidenceSpec(entry.value, `${cPath}.value`);
        valueType = 'evidence';
      }
      if (source === 'day' && valueType !== 'number') {
        throw compileError(`${cPath}.value`, 'invalid_condition', 'source "day" requires numeric value(s)');
      }
    }

    let reason = id;
    if (hasOwn(entry, 'reason')) {
      if (!isNonEmptyString(entry.reason)) {
        throw compileError(`${cPath}.reason`, 'invalid_condition', 'must be a non-empty trimmed string');
      }
      reason = entry.reason;
    }

    const fieldKey = source === 'day' ? 'day' : `${source}:${pathStr}`;
    byId.set(id, Object.freeze({ id, source, path: pathStr, segments, fieldKey, op, value, valueType, reason }));
  }
  return byId;
}

function compileCost(raw, path, catalog) {
  requireRecord(raw, path, [], COST_ALLOWED_KEYS);
  const items = [];
  if (hasOwn(raw, 'items')) {
    if (!isPlainArray(raw.items)) {
      throw compileError(`${path}.items`, 'invalid_cost', 'must be a plain array');
    }
    const seen = new Set();
    for (let i = 0; i < raw.items.length; i += 1) {
      const iPath = `${path}.items[${i}]`;
      const row = raw.items[i];
      requireRecord(row, iPath, COST_ITEM_KEYS, COST_ITEM_KEY_SET);
      if (!isSafeId(row.itemId)) {
        throw compileError(`${iPath}.itemId`, 'invalid_cost', 'must be a non-empty trimmed identifier');
      }
      if (!isPositiveSafeInt(row.count)) {
        throw compileError(`${iPath}.count`, 'invalid_cost', 'must be a positive safe integer', RangeError);
      }
      if (seen.has(row.itemId)) {
        throw compileError(`${iPath}.itemId`, 'invalid_cost', `duplicate cost item "${row.itemId}"`, RangeError);
      }
      if (catalog && catalog.items && !catalog.items.has(row.itemId)) {
        throw compileError(`${iPath}.itemId`, 'unknown_item', `unknown item "${row.itemId}"`);
      }
      seen.add(row.itemId);
      items.push(Object.freeze({ itemId: row.itemId, count: row.count }));
    }
    items.sort((a, b) => compareCodePoint(a.itemId, b.itemId));
  }

  const evidence = [];
  if (hasOwn(raw, 'evidence')) {
    if (!isPlainArray(raw.evidence)) {
      throw compileError(`${path}.evidence`, 'invalid_cost', 'must be a plain array');
    }
    const seen = new Set();
    for (let i = 0; i < raw.evidence.length; i += 1) {
      const ePath = `${path}.evidence[${i}]`;
      const row = raw.evidence[i];
      requireRecord(row, ePath, COST_EVIDENCE_KEYS, COST_EVIDENCE_KEY_SET);
      if (!isNonEmptyString(row.kind)) {
        throw compileError(`${ePath}.kind`, 'invalid_cost', 'must be a non-empty trimmed string');
      }
      if (!isPositiveSafeInt(row.count)) {
        throw compileError(`${ePath}.count`, 'invalid_cost', 'must be a positive safe integer', RangeError);
      }
      if (seen.has(row.kind)) {
        throw compileError(`${ePath}.kind`, 'invalid_cost', `duplicate evidence kind "${row.kind}"`, RangeError);
      }
      seen.add(row.kind);
      evidence.push(Object.freeze({ kind: row.kind, count: row.count }));
    }
    evidence.sort((a, b) => compareCodePoint(a.kind, b.kind));
  }

  let namingPermit = false;
  if (hasOwn(raw, 'namingPermit')) {
    if (typeof raw.namingPermit !== 'boolean') {
      throw compileError(`${path}.namingPermit`, 'invalid_cost', 'must be a boolean');
    }
    namingPermit = raw.namingPermit;
  }

  return Object.freeze({
    items: Object.freeze(items),
    evidence: Object.freeze(evidence),
    namingPermit,
  });
}

function parseWhen(raw, path, depth, state, conditionMap) {
  state.count += 1;
  if (state.count > MAX_WHEN_NODES) {
    throw compileError(path, 'max_nodes_exceeded', `condition tree exceeds maximum of ${MAX_WHEN_NODES} nodes`, RangeError);
  }
  if (depth > MAX_WHEN_DEPTH) {
    throw compileError(path, 'max_depth_exceeded', `condition tree exceeds maximum depth of ${MAX_WHEN_DEPTH}`, RangeError);
  }
  if (typeof raw === 'string') {
    if (!isSafeId(raw)) {
      throw compileError(path, 'invalid_condition', 'condition reference must be a non-empty trimmed identifier');
    }
    if (!conditionMap.has(raw)) {
      throw compileError(path, 'unknown_condition', `unknown condition "${raw}"`);
    }
    return Object.freeze({ kind: 'ref', id: raw, path });
  }
  const rec = inspectRecord(raw);
  if (!rec.ok) {
    throw compileError(
      rec.key ? `${path}.${rec.key}` : path,
      'invalid_condition',
      'condition must be a condition ID string or an { all } / { any } object',
    );
  }
  if (rec.keys.length !== 1 || (rec.keys[0] !== 'all' && rec.keys[0] !== 'any')) {
    throw compileError(path, 'invalid_condition', 'combinator must contain exactly one key: "all" or "any"');
  }
  const op = rec.keys[0];
  const list = raw[op];
  if (!isPlainArray(list) || list.length === 0) {
    throw compileError(`${path}.${op}`, 'empty_combinator', `"${op}" must be a non-empty plain array`, RangeError);
  }
  const children = new Array(list.length);
  for (let i = 0; i < list.length; i += 1) {
    children[i] = parseWhen(list[i], `${path}.${op}[${i}]`, depth + 1, state, conditionMap);
  }
  return Object.freeze({ kind: op, children: Object.freeze(children), path });
}

function cloneDomain(domain) {
  const next = new Map();
  for (const [k, d] of domain.entries()) {
    next.set(k, {
      kind: d.kind,
      isInteger: d.isInteger,
      lo: d.lo,
      loClosed: d.loClosed,
      hi: d.hi,
      hiClosed: d.hiClosed,
      eq: d.eq,
      hasEq: d.hasEq,
      allowed: d.allowed ? new Set(d.allowed) : null,
      excluded: new Set(d.excluded),
      included: new Set(d.included),
      excludedItems: new Set(d.excludedItems),
    });
  }
  return next;
}

function makeFieldDomain(isInteger) {
  return {
    kind: null,
    isInteger,
    lo: -Infinity,
    loClosed: false,
    hi: Infinity,
    hiClosed: false,
    eq: undefined,
    hasEq: false,
    allowed: null,
    excluded: new Set(),
    included: new Set(),
    excludedItems: new Set(),
  };
}

function tightenNumericBounds(d) {
  if (d.isInteger) {
    if (Number.isFinite(d.lo)) {
      d.lo = d.loClosed ? Math.ceil(d.lo) : Math.floor(d.lo) + 1;
      d.loClosed = true;
    }
    if (Number.isFinite(d.hi)) {
      d.hi = d.hiClosed ? Math.floor(d.hi) : Math.ceil(d.hi) - 1;
      d.hiClosed = true;
    }
  }
  if (d.lo > d.hi) return false;
  if (d.lo === d.hi && (!d.loClosed || !d.hiClosed)) return false;
  if (d.lo === d.hi && d.excluded.has(d.lo)) return false;
  if (d.allowed) {
    for (const v of [...d.allowed]) {
      if (d.isInteger && !Number.isInteger(v)) { d.allowed.delete(v); continue; }
      if (v < d.lo || (v === d.lo && !d.loClosed)) { d.allowed.delete(v); continue; }
      if (v > d.hi || (v === d.hi && !d.hiClosed)) { d.allowed.delete(v); continue; }
      if (d.excluded.has(v)) d.allowed.delete(v);
    }
    if (d.allowed.size === 0) return false;
  }
  return true;
}

function applyConstraint(domain, cond) {
  if (cond.op === 'exists') return domain;
  const next = cloneDomain(domain);
  const key = cond.fieldKey;
  const d = next.get(key) ?? makeFieldDomain(cond.source === 'day');
  next.set(key, d);

  if (cond.op === 'includes' || cond.op === 'excludes' || cond.op === 'evidenceGte') {
    if (d.kind !== null && d.kind !== 'array') return null;
    d.kind = 'array';
    if (cond.op === 'includes') {
      const token = JSON.stringify(cond.value);
      if (d.excludedItems.has(token)) return null;
      d.included.add(token);
    } else if (cond.op === 'excludes') {
      const token = JSON.stringify(cond.value);
      if (d.included.has(token)) return null;
      d.excludedItems.add(token);
    }
    return next;
  }

  const targetKind = cond.valueType;
  if (d.kind !== null && d.kind !== targetKind) return null;
  d.kind = targetKind;

  if (targetKind === 'boolean') {
    if (cond.op === 'eq') {
      if (d.excluded.has(cond.value)) return null;
      if (d.hasEq && d.eq !== cond.value) return null;
      d.hasEq = true;
      d.eq = cond.value;
    } else if (cond.op === 'neq') {
      if (d.hasEq && d.eq === cond.value) return null;
      d.excluded.add(cond.value);
      if (d.excluded.has(true) && d.excluded.has(false)) return null;
    }
    return next;
  }

  if (targetKind === 'string') {
    if (cond.op === 'eq') {
      if (d.excluded.has(cond.value)) return null;
      if (d.hasEq && d.eq !== cond.value) return null;
      if (d.allowed && !d.allowed.has(cond.value)) return null;
      d.hasEq = true;
      d.eq = cond.value;
    } else if (cond.op === 'neq') {
      if (d.hasEq && d.eq === cond.value) return null;
      d.excluded.add(cond.value);
    } else if (cond.op === 'in') {
      const incoming = new Set(cond.value);
      d.allowed = d.allowed ? new Set([...d.allowed].filter(v => incoming.has(v))) : incoming;
      if (d.hasEq && !d.allowed.has(d.eq)) return null;
    } else if (cond.op === 'notIn') {
      for (let i = 0; i < cond.value.length; i += 1) {
        const v = cond.value[i];
        if (d.hasEq && d.eq === v) return null;
        d.excluded.add(v);
      }
    }
    if (d.allowed) {
      for (const v of [...d.allowed]) {
        if (d.excluded.has(v)) d.allowed.delete(v);
      }
      if (d.allowed.size === 0) return null;
    }
    return next;
  }

  if (targetKind === 'number') {
    if (cond.op === 'eq') {
      const v = cond.value;
      if (d.isInteger && !Number.isInteger(v)) return null;
      if (v > d.lo) { d.lo = v; d.loClosed = true; }
      if (v < d.hi) { d.hi = v; d.hiClosed = true; }
    } else if (cond.op === 'neq') {
      d.excluded.add(cond.value);
    } else if (cond.op === 'gt') {
      if (cond.value >= d.lo) { d.lo = cond.value; d.loClosed = false; }
    } else if (cond.op === 'gte') {
      if (cond.value > d.lo) { d.lo = cond.value; d.loClosed = true; }
    } else if (cond.op === 'lt') {
      if (cond.value <= d.hi) { d.hi = cond.value; d.hiClosed = false; }
    } else if (cond.op === 'lte') {
      if (cond.value < d.hi) { d.hi = cond.value; d.hiClosed = true; }
    } else if (cond.op === 'in') {
      const incoming = new Set(cond.value);
      d.allowed = d.allowed ? new Set([...d.allowed].filter(v => incoming.has(v))) : incoming;
    } else if (cond.op === 'notIn') {
      for (let i = 0; i < cond.value.length; i += 1) d.excluded.add(cond.value[i]);
    }
    return tightenNumericBounds(d) ? next : null;
  }

  return next;
}

function makeBaseDomain(fromNode) {
  let domain = new Map();
  domain = applyConstraint(domain, { fieldKey: 'day', source: 'day', op: 'gte', value: 0, valueType: 'number' });
  domain = applyConstraint(domain, {
    fieldKey: 'member:speciesId', source: 'member', op: 'eq', value: fromNode.speciesId, valueType: 'string',
  });
  if (fromNode.familyId !== null) {
    domain = applyConstraint(domain, {
      fieldKey: 'member:familyId', source: 'member', op: 'eq', value: fromNode.familyId, valueType: 'string',
    });
  }
  if (fromNode.form !== null) {
    domain = applyConstraint(domain, {
      fieldKey: 'member:form', source: 'member', op: 'eq', value: fromNode.form, valueType: 'string',
    });
  }
  return domain;
}

function isConjunctionSat(conjuncts, index, domain, conditionMap, budget) {
  budget.steps += 1;
  if (budget.steps > MAX_DNF_STEPS) return true;
  if (index >= conjuncts.length) return true;
  const node = conjuncts[index];
  if (node.kind === 'ref') {
    const next = applyConstraint(domain, conditionMap.get(node.id));
    if (!next) return false;
    return isConjunctionSat(conjuncts, index + 1, next, conditionMap, budget);
  }
  if (node.kind === 'all') {
    const expanded = [...node.children, ...conjuncts.slice(index + 1)];
    return isConjunctionSat(expanded, 0, domain, conditionMap, budget);
  }
  const tail = conjuncts.slice(index + 1);
  for (let i = 0; i < node.children.length; i += 1) {
    if (isConjunctionSat([node.children[i], ...tail], 0, domain, conditionMap, budget)) {
      return true;
    }
  }
  return false;
}

function checkSubtreesReachable(node, baseDomain, conditionMap) {
  if (node.kind === 'ref') {
    const cond = conditionMap.get(node.id);
    if (!applyConstraint(baseDomain, cond)) {
      throw compileError(
        node.path,
        'unreachable_condition',
        `condition "${cond.id}" cannot be satisfied from source node or day domain`,
        RangeError,
      );
    }
    return;
  }
  for (let i = 0; i < node.children.length; i += 1) {
    checkSubtreesReachable(node.children[i], baseDomain, conditionMap);
  }
  if (node.kind === 'all') {
    if (!isConjunctionSat([node], 0, baseDomain, conditionMap, { steps: 0 })) {
      throw compileError(node.path, 'unreachable_condition', 'conjunction contains contradictory conditions', RangeError);
    }
  }
}

function verifyEdgeReachability(whenAst, fromNode, conditionMap) {
  const baseDomain = makeBaseDomain(fromNode);
  checkSubtreesReachable(whenAst, baseDomain, conditionMap);
  if (!isConjunctionSat([whenAst], 0, baseDomain, conditionMap, { steps: 0 })) {
    throw compileError(whenAst.path, 'unreachable_condition', 'edge condition is never satisfiable', RangeError);
  }
}

function compileEdges(raw, nodeMap, triggerMap, conditionMap, catalog) {
  if (!isPlainArray(raw)) {
    throw compileError('edges', 'invalid_edges', 'must be a plain array');
  }
  const byId = new Map();
  for (let i = 0; i < raw.length; i += 1) {
    const path = `edges[${i}]`;
    const entry = raw[i];
    requireRecord(entry, path, EDGE_REQUIRED_KEYS, EDGE_ALLOWED_KEYS);
    const { id, from, to, trigger, priority, when, cost } = entry;
    if (!isSafeId(id)) {
      throw compileError(`${path}.id`, 'invalid_edge', 'must be a non-empty trimmed identifier');
    }
    if (byId.has(id)) {
      throw compileError(`${path}.id`, 'duplicate_edge', `duplicate edge "${id}"`, RangeError);
    }
    if (!isSafeId(from) || !nodeMap.has(from)) {
      throw compileError(`${path}.from`, 'dangling_edge_from', `unknown source node "${String(from)}"`);
    }
    if (!isSafeId(to) || !nodeMap.has(to)) {
      throw compileError(`${path}.to`, 'dangling_edge_to', `unknown target node "${String(to)}"`);
    }
    if (from === to) {
      throw compileError(path, 'cycle', `self-loop edge "${id}" on node "${from}"`, RangeError);
    }
    if (!isSafeId(trigger) || !triggerMap.has(trigger)) {
      throw compileError(`${path}.trigger`, 'unknown_trigger', `unknown trigger "${String(trigger)}"`);
    }
    if (!isFiniteNumber(priority)) {
      throw compileError(`${path}.priority`, 'invalid_priority', 'must be a finite number');
    }

    const fromNode = nodeMap.get(from);
    const toNode = nodeMap.get(to);
    const compiledCost = compileCost(cost, `${path}.cost`, catalog);

    if (toNode.namingOnly && !compiledCost.namingPermit) {
      throw compileError(
        `${path}.cost.namingPermit`,
        'naming_only_target',
        `target node "${to}" requires cost.namingPermit to be true`,
        RangeError,
      );
    }

    let targetLook = null;
    if (hasOwn(entry, 'targetLook')) {
      targetLook = parseLookTuple(entry.targetLook, `${path}.targetLook`);
      if (toNode.familyId !== null && targetLook.familyId !== toNode.familyId) {
        throw compileError(
          `${path}.targetLook.familyId`,
          'invalid_look',
          `must match target node familyId "${toNode.familyId}"`,
        );
      }
      if (toNode.form !== null && targetLook.form !== toNode.form) {
        throw compileError(
          `${path}.targetLook.form`,
          'invalid_look',
          `must match target node form "${toNode.form}"`,
        );
      }
    }

    let targetLookBiomeId = null;
    if (hasOwn(entry, 'targetLookBiomeId')) {
      if (!isSafeId(entry.targetLookBiomeId)) {
        throw compileError(`${path}.targetLookBiomeId`, 'invalid_edge', 'must be a non-empty trimmed identifier');
      }
      targetLookBiomeId = entry.targetLookBiomeId;
    }

    let residency = false;
    if (hasOwn(entry, 'residency')) {
      if (typeof entry.residency !== 'boolean') {
        throw compileError(`${path}.residency`, 'invalid_edge', 'must be a boolean');
      }
      residency = entry.residency;
    }

    let targetTier = null;
    if (hasOwn(entry, 'targetTier')) {
      if (!Number.isInteger(entry.targetTier) || entry.targetTier < 0 || entry.targetTier > 4) {
        throw compileError(`${path}.targetTier`, 'invalid_target_tier', 'must be an integer from 0 to 4', RangeError);
      }
      targetTier = entry.targetTier;
    }

    if (catalog) {
      const targetSpeciesMeta = catalog.species ? catalog.species.get(toNode.speciesId) : null;
      if (targetTier !== null && targetSpeciesMeta && targetSpeciesMeta.ranks) {
        if (targetTier >= targetSpeciesMeta.ranks.length) {
          throw compileError(
            `${path}.targetTier`,
            'invalid_target_tier',
            `tier ${targetTier} exceeds rank ladder length ${targetSpeciesMeta.ranks.length} for species "${toNode.speciesId}"`,
            RangeError,
          );
        }
      }
      const effectiveLookBiome = targetLookBiomeId ?? toNode.lookBiomeId;
      if (effectiveLookBiome !== null) {
        if (catalog.biomes && !catalog.biomes.has(effectiveLookBiome)) {
          throw compileError(`${path}.targetLookBiomeId`, 'unknown_biome', `unknown biome "${effectiveLookBiome}"`);
        }
        if (targetSpeciesMeta && targetSpeciesMeta.biomes && !targetSpeciesMeta.biomes.has(effectiveLookBiome)) {
          throw compileError(
            `${path}.targetLookBiomeId`,
            'unreachable_look_biome',
            `biome "${effectiveLookBiome}" is not in target species "${toNode.speciesId}" biomes`,
          );
        }
      }
      if (catalog.looks) {
        const explicitLook = targetLook ?? toNode.look;
        if (explicitLook !== null) {
          if (!catalog.looks.keys.has(lookKey(explicitLook))) {
            throw compileError(
              targetLook ? `${path}.targetLook` : `${path}.to`,
              'unknown_look',
              `target look tuple ${lookKey(explicitLook)} is not in catalog.looks`,
            );
          }
        } else if (toNode.familyId !== null) {
          const requiredRank = (targetTier !== null && targetSpeciesMeta && targetSpeciesMeta.ranks)
            ? targetSpeciesMeta.ranks[targetTier]
            : null;
          const exists = catalog.looks.list.some(row =>
            row.familyId === toNode.familyId &&
            (toNode.form === null || row.form === toNode.form) &&
            (requiredRank === null || row.rank === requiredRank),
          );
          if (!exists) {
            throw compileError(
              `${path}.to`,
              'unknown_target_look',
              `no look tuple in catalog.looks matches target node "${to}"`,
            );
          }
        } else {
          throw compileError(
            `${path}.to`,
            'missing_target_look',
            `target node "${to}" must specify look, targetLook, or familyId when catalog.looks is provided`,
          );
        }
      }
    }

    const whenAst = parseWhen(when, `${path}.when`, 1, { count: 0 }, conditionMap);
    verifyEdgeReachability(whenAst, fromNode, conditionMap);

    byId.set(id, Object.freeze({
      id,
      from,
      to,
      trigger,
      priority: normalizeZero(priority),
      when: whenAst,
      cost: compiledCost,
      targetLook,
      targetLookBiomeId,
      residency,
      targetTier,
    }));
  }
  return byId;
}

function insertSorted(queue, value) {
  let lo = 0;
  let hi = queue.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (compareCodePoint(queue[mid], value) < 0) lo = mid + 1;
    else hi = mid;
  }
  queue.splice(lo, 0, value);
}

function computeTopologicalOrder(sortedNodes, outgoingByNode) {
  const inDegree = new Map();
  for (let i = 0; i < sortedNodes.length; i += 1) {
    inDegree.set(sortedNodes[i].id, 0);
  }
  for (const edges of outgoingByNode.values()) {
    for (let i = 0; i < edges.length; i += 1) {
      const to = edges[i].to;
      inDegree.set(to, inDegree.get(to) + 1);
    }
  }
  const queue = [];
  for (let i = 0; i < sortedNodes.length; i += 1) {
    const id = sortedNodes[i].id;
    if (inDegree.get(id) === 0) queue.push(id);
  }
  const order = [];
  while (queue.length > 0) {
    const id = queue.shift();
    order.push(id);
    const out = outgoingByNode.get(id) ?? EMPTY_ARRAY;
    for (let i = 0; i < out.length; i += 1) {
      const nextId = out[i].to;
      const deg = inDegree.get(nextId) - 1;
      inDegree.set(nextId, deg);
      if (deg === 0) insertSorted(queue, nextId);
    }
  }
  if (order.length === sortedNodes.length) {
    return Object.freeze(order);
  }

  const state = new Map();
  const stackNodes = [];
  const stackEdges = [];
  let cycleTrace = null;
  function dfs(u) {
    state.set(u, 1);
    stackNodes.push(u);
    const out = outgoingByNode.get(u) ?? EMPTY_ARRAY;
    for (let i = 0; i < out.length; i += 1) {
      const edge = out[i];
      const v = edge.to;
      const st = state.get(v) ?? 0;
      if (st === 1) {
        const startIdx = stackNodes.indexOf(v);
        const nodesPart = [...stackNodes.slice(startIdx), v];
        const edgesPart = [...stackEdges.slice(startIdx), edge.id];
        const parts = [];
        for (let k = 0; k < edgesPart.length; k += 1) {
          parts.push(`${nodesPart[k]} -[${edgesPart[k]}]->`);
        }
        parts.push(v);
        cycleTrace = parts.join(' ');
        return true;
      }
      if (st === 0) {
        stackEdges.push(edge.id);
        if (dfs(v)) return true;
        stackEdges.pop();
      }
    }
    stackNodes.pop();
    state.set(u, 2);
    return false;
  }
  for (let i = 0; i < sortedNodes.length; i += 1) {
    const id = sortedNodes[i].id;
    if ((state.get(id) ?? 0) === 0 && dfs(id)) break;
  }
  throw compileError('edges', 'cycle', `evolution graph contains a cycle: ${cycleTrace}`, RangeError);
}

function resolvePath(root, segments) {
  let cursor = root;
  for (let i = 0; i < segments.length; i += 1) {
    if (cursor === null || typeof cursor !== 'object' || Array.isArray(cursor)) {
      return { present: false, value: undefined };
    }
    const seg = segments[i];
    if (!hasOwn(cursor, seg)) return { present: false, value: undefined };
    cursor = cursor[seg];
  }
  if (cursor === undefined || cursor === null) return { present: false, value: undefined };
  return { present: true, value: cursor };
}

function summarizeActual(value) {
  const type = typeof value;
  if (type === 'string' || type === 'boolean') return value;
  if (type === 'number') return normalizeZero(value);
  if (Array.isArray(value)) {
    const out = new Array(value.length);
    for (let i = 0; i < value.length; i += 1) {
      const item = value[i];
      const itemType = typeof item;
      if (itemType === 'string' || itemType === 'boolean') out[i] = item;
      else if (itemType === 'number') out[i] = normalizeZero(item);
      else return '[array]';
    }
    return Object.freeze(out);
  }
  return '[object]';
}

function dedupeToken(value) {
  if (typeof value === 'string' && value.length > 0 && value.trim() === value) return `s:${value}`;
  if (typeof value === 'number' && Number.isFinite(value)) return `n:${normalizeZero(value)}`;
  return null;
}

function evaluateEvidence(rows, spec, context) {
  const scoped = [];
  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i];
    if (row === null || typeof row !== 'object' || Array.isArray(row)) continue;
    if (!hasOwn(row, 'id') || !isNonEmptyString(row.id)) continue;
    if (!hasOwn(row, 'kind') || row.kind !== spec.kind) continue;
    if (hasOwn(row, 'actorId') && row.actorId !== null) {
      if (context.actorId === null || row.actorId !== context.actorId) continue;
    }
    if (hasOwn(row, 'worldId') && row.worldId !== null) {
      if (context.worldId === null || row.worldId !== context.worldId) continue;
    }
    if (spec.tag !== null) {
      const hasTags = hasOwn(row, 'tags') && Array.isArray(row.tags) && row.tags.includes(spec.tag);
      const hasTag = hasOwn(row, 'tag') && row.tag === spec.tag;
      if (!hasTags && !hasTag) continue;
    }
    scoped.push(row);
  }
  scoped.sort(compareById);

  const seenIds = new Set(context.usedEvidenceIds);
  const seenByField = new Map();
  for (let f = 0; f < spec.dedupeBy.length; f += 1) {
    seenByField.set(spec.dedupeBy[f], new Set());
  }

  // Seed deduplication sets from already-consumed verified rows so derived copies
  // sharing a commandId or killId cannot be re-counted after consumption.
  for (let i = 0; i < scoped.length; i += 1) {
    const row = scoped[i];
    const isConsumed = (hasOwn(row, 'consumed') && row.consumed === true) || context.usedEvidenceIds.has(row.id);
    if (!isConsumed || !hasOwn(row, 'verified') || row.verified !== true) continue;
    seenIds.add(row.id);
    for (let f = 0; f < spec.dedupeBy.length; f += 1) {
      const field = spec.dedupeBy[f];
      if (!hasOwn(row, field)) continue;
      const tok = dedupeToken(row[field]);
      if (tok !== null) seenByField.get(field).add(tok);
    }
  }

  const matchedIds = [];
  for (let i = 0; i < scoped.length; i += 1) {
    const row = scoped[i];
    if (!hasOwn(row, 'verified') || row.verified !== true) continue;
    if ((hasOwn(row, 'consumed') && row.consumed === true) || seenIds.has(row.id)) continue;

    if (spec.maxAgeDays !== null) {
      if (!hasOwn(row, 'day') || !isNonNegativeSafeInt(row.day)) continue;
      if (row.day > context.day || context.day - row.day > spec.maxAgeDays) continue;
    } else if (hasOwn(row, 'day') && row.day !== null) {
      if (!isNonNegativeSafeInt(row.day) || row.day > context.day) continue;
    }

    let duplicate = false;
    const tokens = [];
    for (let f = 0; f < spec.dedupeBy.length; f += 1) {
      const field = spec.dedupeBy[f];
      if (!hasOwn(row, field)) continue;
      const tok = dedupeToken(row[field]);
      if (tok === null) continue;
      if (seenByField.get(field).has(tok)) {
        duplicate = true;
        break;
      }
      tokens.push([field, tok]);
    }
    if (duplicate) continue;

    seenIds.add(row.id);
    for (let t = 0; t < tokens.length; t += 1) {
      seenByField.get(tokens[t][0]).add(tokens[t][1]);
    }
    matchedIds.push(row.id);
  }

  return {
    matched: matchedIds.length >= spec.min,
    actualCount: matchedIds.length,
    evidenceIds: Object.freeze(matchedIds),
  };
}

function evaluateCondition(cond, context) {
  let present;
  let actual;
  if (cond.source === 'day') {
    present = true;
    actual = context.day;
  } else {
    const root = cond.source === 'member' ? context.member : context.facts;
    const resolved = resolvePath(root, cond.segments);
    present = resolved.present;
    actual = resolved.value;
  }

  if (cond.op === 'evidenceGte') {
    if (!present || !Array.isArray(actual)) {
      return {
        matched: false,
        gap: Object.freeze({
          conditionId: cond.id,
          reason: cond.reason,
          source: cond.source,
          path: cond.path,
          op: cond.op,
          missing: !present,
          expected: cond.value.min,
          actual: present ? summarizeActual(actual) : null,
          kind: cond.value.kind,
          evidenceIds: EMPTY_ARRAY,
        }),
        evidence: null,
      };
    }
    const ev = evaluateEvidence(actual, cond.value, context);
    if (ev.matched) {
      return {
        matched: true,
        gap: null,
        evidence: Object.freeze({
          conditionId: cond.id,
          kind: cond.value.kind,
          required: cond.value.min,
          count: ev.actualCount,
          evidenceIds: ev.evidenceIds,
        }),
      };
    }
    return {
      matched: false,
      gap: Object.freeze({
        conditionId: cond.id,
        reason: cond.reason,
        source: cond.source,
        path: cond.path,
        op: cond.op,
        missing: false,
        expected: cond.value.min,
        actual: ev.actualCount,
        kind: cond.value.kind,
        evidenceIds: ev.evidenceIds,
      }),
      evidence: null,
    };
  }

  if (!present) {
    return {
      matched: false,
      gap: Object.freeze({
        conditionId: cond.id,
        reason: cond.reason,
        source: cond.source,
        path: cond.path,
        op: cond.op,
        missing: true,
        expected: cond.op === 'exists' ? true : cond.value,
        actual: null,
      }),
      evidence: null,
    };
  }

  let matched = false;
  if (cond.op === 'exists') {
    matched = true;
  } else if (cond.op === 'eq') {
    matched = typeof actual === cond.valueType &&
      (cond.valueType === 'number' ? normalizeZero(actual) === cond.value : actual === cond.value);
  } else if (cond.op === 'neq') {
    matched = typeof actual === cond.valueType &&
      (cond.valueType === 'number' ? normalizeZero(actual) !== cond.value : actual !== cond.value);
  } else if (cond.op === 'gt') {
    matched = typeof actual === 'number' && actual > cond.value;
  } else if (cond.op === 'gte') {
    matched = typeof actual === 'number' && actual >= cond.value;
  } else if (cond.op === 'lt') {
    matched = typeof actual === 'number' && actual < cond.value;
  } else if (cond.op === 'lte') {
    matched = typeof actual === 'number' && actual <= cond.value;
  } else if (cond.op === 'in') {
    matched = typeof actual === cond.valueType &&
      cond.value.includes(cond.valueType === 'number' ? normalizeZero(actual) : actual);
  } else if (cond.op === 'notIn') {
    matched = typeof actual === cond.valueType &&
      !cond.value.includes(cond.valueType === 'number' ? normalizeZero(actual) : actual);
  } else if (cond.op === 'includes') {
    matched = Array.isArray(actual) && actual.some(item =>
      typeof item === cond.valueType &&
      (cond.valueType === 'number' ? normalizeZero(item) === cond.value : item === cond.value),
    );
  } else if (cond.op === 'excludes') {
    matched = Array.isArray(actual) && !actual.some(item =>
      typeof item === cond.valueType &&
      (cond.valueType === 'number' ? normalizeZero(item) === cond.value : item === cond.value),
    );
  }

  if (matched) return { matched: true, gap: null, evidence: null };
  return {
    matched: false,
    gap: Object.freeze({
      conditionId: cond.id,
      reason: cond.reason,
      source: cond.source,
      path: cond.path,
      op: cond.op,
      missing: false,
      expected: cond.value,
      actual: summarizeActual(actual),
    }),
    evidence: null,
  };
}

function appendUniqueGaps(target, seen, items) {
  for (let i = 0; i < items.length; i += 1) {
    const gap = items[i];
    if (!seen.has(gap.conditionId)) {
      seen.add(gap.conditionId);
      target.push(gap);
    }
  }
}

function appendUniqueEvidence(target, seen, items) {
  for (let i = 0; i < items.length; i += 1) {
    const ev = items[i];
    if (!seen.has(ev.conditionId)) {
      seen.add(ev.conditionId);
      target.push(ev);
    }
  }
}

function evaluateWhen(ast, conditionMap, context) {
  if (ast.kind === 'ref') {
    const res = evaluateCondition(conditionMap.get(ast.id), context);
    return {
      matched: res.matched,
      gaps: res.gap ? [res.gap] : [],
      evidence: res.evidence ? [res.evidence] : [],
    };
  }
  if (ast.kind === 'all') {
    let allMatched = true;
    const gaps = [];
    const seenGaps = new Set();
    const evidence = [];
    const seenEv = new Set();
    for (let i = 0; i < ast.children.length; i += 1) {
      const sub = evaluateWhen(ast.children[i], conditionMap, context);
      if (!sub.matched) {
        allMatched = false;
        appendUniqueGaps(gaps, seenGaps, sub.gaps);
      } else {
        appendUniqueEvidence(evidence, seenEv, sub.evidence);
      }
    }
    return { matched: allMatched, gaps: allMatched ? [] : gaps, evidence };
  }
  let anyMatched = false;
  let chosenEvidence = [];
  const gaps = [];
  const seenGaps = new Set();
  for (let i = 0; i < ast.children.length; i += 1) {
    const sub = evaluateWhen(ast.children[i], conditionMap, context);
    if (sub.matched) {
      if (!anyMatched) {
        anyMatched = true;
        chosenEvidence = sub.evidence;
      }
    } else {
      appendUniqueGaps(gaps, seenGaps, sub.gaps);
    }
  }
  return { matched: anyMatched, gaps: anyMatched ? [] : gaps, evidence: chosenEvidence };
}

/**
 * Compile a pure-data permanent evolution DAG definition into a frozen read-only evaluator.
 *
 * @param {object} definition
 * @param {Array<object>} definition.nodes Permanent nodes `{ id, speciesId, familyId?, form?, look?, lookBiomeId?, namingOnly? }`.
 * @param {Array<object>} definition.edges Directed transitions `{ id, from, to, trigger, priority, when, cost, targetLook?, targetLookBiomeId?, residency?, targetTier? }`.
 * @param {Array<object>} definition.conditions Declarative predicates `{ id, source, op, path?, value?, reason? }` (no callbacks).
 * @param {Array<object>} [definition.triggers] Optional trigger table `{ id, source, freshness, dedupe, consume }`; defaults to `day_boundary` and `naming`.
 * @param {object} [definition.catalog] Optional injected catalogs `{ species?, families?, looks?, items?, biomes? }`.
 * @param {number} [definition.version=1] Positive safe integer rules version.
 */
export function compileEvolution(definition) {
  requireRecord(definition, 'definition', TOP_REQUIRED_KEYS, TOP_ALLOWED_KEYS);
  let version = 1;
  if (hasOwn(definition, 'version')) {
    if (!isPositiveSafeInt(definition.version)) {
      throw compileError('definition.version', 'invalid_version', 'must be a positive safe integer', RangeError);
    }
    version = definition.version;
  }

  const catalog = hasOwn(definition, 'catalog') ? compileCatalog(definition.catalog) : null;
  const triggerMap = compileTriggers(hasOwn(definition, 'triggers') ? definition.triggers : undefined);
  const nodeMap = compileNodes(definition.nodes, catalog);
  const conditionMap = compileConditions(definition.conditions);
  const edgeMap = compileEdges(definition.edges, nodeMap, triggerMap, conditionMap, catalog);

  const sortedNodes = [...nodeMap.values()].sort(compareById);
  const sortedEdges = [...edgeMap.values()].sort(compareEdges);
  const sortedConditions = [...conditionMap.values()].sort(compareById);
  const sortedTriggers = [...triggerMap.values()].sort(compareById);

  const outgoingByNode = new Map();
  for (let i = 0; i < sortedNodes.length; i += 1) {
    outgoingByNode.set(sortedNodes[i].id, []);
  }
  for (let i = 0; i < sortedEdges.length; i += 1) {
    outgoingByNode.get(sortedEdges[i].from).push(sortedEdges[i]);
  }
  for (const [id, list] of outgoingByNode.entries()) {
    list.sort(compareEdges);
    outgoingByNode.set(id, Object.freeze(list));
  }

  const topologicalOrder = computeTopologicalOrder(sortedNodes, outgoingByNode);

  const wildcardBySpecies = new Map();
  const explicitBySpeciesForm = new Map();
  for (let i = 0; i < sortedNodes.length; i += 1) {
    const node = sortedNodes[i];
    if (node.form === null) wildcardBySpecies.set(node.speciesId, node);
    else explicitBySpeciesForm.set(JSON.stringify([node.speciesId, node.form]), node);
  }

  function matchNodeInternal(member) {
    const speciesId = member.speciesId;
    const familyId = hasOwn(member, 'familyId') ? member.familyId : undefined;
    const form = hasOwn(member, 'form') ? member.form : undefined;
    let node = null;
    if (wildcardBySpecies.has(speciesId)) {
      node = wildcardBySpecies.get(speciesId);
    } else if (typeof form === 'string' && form.length > 0) {
      node = explicitBySpeciesForm.get(JSON.stringify([speciesId, form])) ?? null;
    }
    if (!node) return null;
    if (node.familyId !== null && familyId !== undefined && familyId !== null && familyId !== node.familyId) {
      return null;
    }
    return node;
  }

  function matchNode(member) {
    const rec = inspectRecord(member);
    if (!rec.ok) return null;
    if (!hasOwn(member, 'speciesId') || !isSafeId(member.speciesId)) return null;
    if (hasOwn(member, 'form') && member.form !== null && !isSafeId(member.form)) return null;
    if (hasOwn(member, 'familyId') && member.familyId !== null && !isSafeId(member.familyId)) return null;
    return matchNodeInternal(member);
  }

  function evaluate(query) {
    const qRec = inspectRecord(query);
    if (!qRec.ok) return rejectRuntime('invalid_query');
    for (let i = 0; i < EVAL_REQUIRED_KEYS.length; i += 1) {
      if (!hasOwn(query, EVAL_REQUIRED_KEYS[i])) return rejectRuntime('invalid_query');
    }
    for (let i = 0; i < qRec.keys.length; i += 1) {
      if (!EVAL_ALLOWED_KEYS.has(qRec.keys[i])) return rejectRuntime('invalid_query');
    }

    const { member, facts, trigger, day } = query;
    const mRec = inspectRecord(member);
    if (!mRec.ok || !isPureJsonValue(member, new Set(), 0)) return rejectRuntime('invalid_member');
    if (!hasOwn(member, 'speciesId') || !isSafeId(member.speciesId)) return rejectRuntime('invalid_member');
    if (hasOwn(member, 'form') && member.form !== null && !isSafeId(member.form)) return rejectRuntime('invalid_member');
    if (hasOwn(member, 'familyId') && member.familyId !== null && !isSafeId(member.familyId)) {
      return rejectRuntime('invalid_member');
    }
    if (hasOwn(member, 'actorId') && member.actorId !== null && !isNonEmptyString(member.actorId)) {
      return rejectRuntime('invalid_member');
    }
    let usedEvidenceIds = EMPTY_STRING_SET;
    if (hasOwn(member, 'usedEvidenceIds')) {
      if (!Array.isArray(member.usedEvidenceIds)) return rejectRuntime('invalid_member');
      const set = new Set();
      for (let i = 0; i < member.usedEvidenceIds.length; i += 1) {
        const eid = member.usedEvidenceIds[i];
        if (!isNonEmptyString(eid)) return rejectRuntime('invalid_member');
        set.add(eid);
      }
      usedEvidenceIds = set;
    }

    const fRec = inspectRecord(facts);
    if (!fRec.ok || !isPureJsonValue(facts, new Set(), 0)) return rejectRuntime('invalid_facts');
    if (hasOwn(facts, 'worldId') && facts.worldId !== null && !isNonEmptyString(facts.worldId)) {
      return rejectRuntime('invalid_facts');
    }

    if (!isSafeId(trigger) || !triggerMap.has(trigger)) {
      return rejectRuntime('unknown_trigger', { trigger: typeof trigger === 'string' ? trigger : null });
    }
    if (!isNonNegativeSafeInt(day)) {
      return rejectRuntime('invalid_day');
    }

    const node = matchNodeInternal(member);
    if (!node) {
      return Object.freeze({
        ok: true,
        nodeId: null,
        trigger,
        day,
        hasOutgoingEdges: false,
        canEvolve: false,
        candidates: EMPTY_ARRAY,
        evaluations: EMPTY_ARRAY,
        reason: 'no_matching_node',
      });
    }

    const outgoing = outgoingByNode.get(node.id) ?? EMPTY_ARRAY;
    if (outgoing.length === 0) {
      return Object.freeze({
        ok: true,
        nodeId: node.id,
        trigger,
        day,
        hasOutgoingEdges: false,
        canEvolve: false,
        candidates: EMPTY_ARRAY,
        evaluations: EMPTY_ARRAY,
        reason: 'no_outgoing_edges',
      });
    }

    const matching = [];
    for (let i = 0; i < outgoing.length; i += 1) {
      if (outgoing[i].trigger === trigger) matching.push(outgoing[i]);
    }
    if (matching.length === 0) {
      return Object.freeze({
        ok: true,
        nodeId: node.id,
        trigger,
        day,
        hasOutgoingEdges: true,
        canEvolve: false,
        candidates: EMPTY_ARRAY,
        evaluations: EMPTY_ARRAY,
        reason: 'no_edges_for_trigger',
      });
    }

    const context = {
      member,
      facts,
      day,
      actorId: hasOwn(member, 'actorId') && member.actorId !== null ? member.actorId : null,
      worldId: hasOwn(facts, 'worldId') && facts.worldId !== null ? facts.worldId : null,
      usedEvidenceIds,
    };

    const evaluations = new Array(matching.length);
    const candidates = [];
    for (let i = 0; i < matching.length; i += 1) {
      const edge = matching[i];
      const toNode = nodeMap.get(edge.to);
      const res = evaluateWhen(edge.when, conditionMap, context);
      const record = Object.freeze({
        edgeId: edge.id,
        from: edge.from,
        to: edge.to,
        trigger: edge.trigger,
        priority: edge.priority,
        eligible: res.matched,
        gaps: Object.freeze(res.gaps),
        cost: edge.cost,
        target: Object.freeze({
          nodeId: toNode.id,
          speciesId: toNode.speciesId,
          familyId: toNode.familyId,
          form: toNode.form,
          look: edge.targetLook ?? toNode.look,
          lookBiomeId: edge.targetLookBiomeId ?? toNode.lookBiomeId,
          tier: edge.targetTier,
          residency: edge.residency,
          namingOnly: toNode.namingOnly,
        }),
        matchedEvidence: Object.freeze(res.evidence),
      });
      evaluations[i] = record;
      if (record.eligible) candidates.push(record);
    }

    return Object.freeze({
      ok: true,
      nodeId: node.id,
      trigger,
      day,
      hasOutgoingEdges: true,
      canEvolve: candidates.length > 0,
      candidates: Object.freeze(candidates),
      evaluations: Object.freeze(evaluations),
      reason: candidates.length > 0 ? null : 'conditions_not_met',
    });
  }

  return Object.freeze({
    version,
    nodes: Object.freeze(sortedNodes),
    edges: Object.freeze(sortedEdges),
    conditions: Object.freeze(sortedConditions),
    triggers: Object.freeze(sortedTriggers),
    topologicalOrder,
    getNode: id => (typeof id === 'string' ? (nodeMap.get(id) ?? null) : null),
    getEdge: id => (typeof id === 'string' ? (edgeMap.get(id) ?? null) : null),
    getCondition: id => (typeof id === 'string' ? (conditionMap.get(id) ?? null) : null),
    getTrigger: id => (typeof id === 'string' ? (triggerMap.get(id) ?? null) : null),
    edgesFrom: id => (typeof id === 'string' ? (outgoingByNode.get(id) ?? EMPTY_ARRAY) : EMPTY_ARRAY),
    matchNode,
    evaluate,
  });
}
