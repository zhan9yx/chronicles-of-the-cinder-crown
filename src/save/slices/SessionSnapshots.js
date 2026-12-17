import { CANONICAL_SAVE_SCHEMA_VERSION } from '../../contracts/validators.js';
import { signSavePayload, validateSaveSchemaVersion, verifySavePayloadIntegrity } from '../LegacySaveAdapter.js';
import { compileSlicePlan } from './SlicePlan.js';

const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const synchronous = fn => typeof fn === 'function' && fn.constructor === Function;
const CLEANUP_HOOKS = ['abort', 'cancel', 'dispose'];

// JSON.stringify would silently replace non-finite numbers, omit properties and
// run accessors. Copy data fields only, including repeated, non-cyclic subtrees.
function copyJson(value, ancestors = new Set()) {
  if (value === null || typeof value === 'boolean' || typeof value === 'string' ||
      Number.isFinite(value)) return value;
  const array = Array.isArray(value);
  if ((!array && (!record(value) || ![null, Object.prototype].includes(Object.getPrototypeOf(value)))) ||
      ancestors.has(value)) throw TypeError('INVALID_JSON');
  ancestors.add(value);
  const out = array ? [] : {};
  for (const key of Reflect.ownKeys(value)) {
    if (array && key === 'length') continue;
    const field = Object.getOwnPropertyDescriptor(value, key);
    if (typeof key !== 'string' || !field.enumerable || !Object.hasOwn(field, 'value') ||
        (array && key !== String(out.length))) throw TypeError('INVALID_JSON');
    const child = copyJson(field.value, ancestors);
    if (array) out.push(child);
    else Object.defineProperty(out, key, { value: child, enumerable: true, writable: true, configurable: true });
  }
  if (array && out.length !== value.length) throw TypeError('INVALID_JSON');
  ancestors.delete(value);
  return out;
}

function checkVersion(value, maxVersion) {
  if (!record(value)) return;
  const result = validateSaveSchemaVersion(value, { maxVersion });
  if (!result.ok) throw Error(result.code);
  return result.sourceVersion;
}

function snapshot(input) {
  if (!record(input)) throw TypeError('INVALID_SNAPSHOT');
  const data = copyJson(input);
  checkVersion(data, CANONICAL_SAVE_SCHEMA_VERSION);
  if (verifySavePayloadIntegrity(data).tamperDetected) throw Error('CHECKSUM_MISMATCH');
  return data;
}

function get(root, name) {
  let value = root;
  for (const part of name.split('.')) {
    if (!record(value)) throw TypeError('Invalid slice parent ' + name);
    if (!Object.hasOwn(value, part)) return undefined;
    value = value[part];
  }
  return value;
}

function put(root, name, value) {
  const path = name.split('.');
  const leaf = path.pop();
  for (const part of path) {
    if (!Object.hasOwn(root, part)) root[part] = {};
    root = root[part];
  }
  root[leaf] = value;
}

function remove(root, [part, ...rest]) {
  if (!Object.hasOwn(root, part)) return false;
  if (rest.length && !remove(root[part], rest)) return false;
  delete root[part];
  return Object.keys(root).length === 0;
}

function sameData(a, b) {
  if (a === b) return true;
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object' ||
      Array.isArray(a) !== Array.isArray(b)) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length &&
    keys.every(key => Object.hasOwn(b, key) && sameData(a[key], b[key]));
}

function resolve(root, def) {
  let found;
  for (const name of [def.key, ...def.aliases]) {
    const value = get(root, name);
    if (value === undefined) continue;
    checkVersion(value, def.version);
    if (found !== undefined && !sameData(found, value)) {
      throw Error('Conflicting slice ' + def.key);
    }
    found = value;
  }
  return found;
}

function readSlice(def, ctx, previous) {
  const live = def.read(ctx);
  if (live === undefined) return previous;
  const value = copyJson(live);
  const version = checkVersion(value, def.version);
  if (!record(previous) || !record(value) || !Object.keys(value).length) return value;
  if (version < checkVersion(previous, def.version)) throw Error('SLICE_DOWNGRADE');
  // Preserve unfamiliar fields, but replace owned collections as units. Merging
  // inside a roster, claim list or slot map could resurrect removed entries.
  return { ...previous, ...value };
}

// Keep the envelope and its version with its original writer. Only unclaimed
// extension data crosses formats. LegacySaveAdapter copies tier0Services over
// the entire extension of the same name, so unknown services must travel too.
function projectRemainder(base, plan) {
  const version = base.schemaVersion ?? base.version;
  const fromLegacy = version !== undefined && Number(version) !== CANONICAL_SAVE_SCHEMA_VERSION;
  const other = version === undefined ? structuredClone(base) : {};
  if (version !== undefined && record(base.extensions)) other.extensions = structuredClone(base.extensions);
  const canonical = fromLegacy ? other : base;
  const legacy = fromLegacy ? base : other;
  if (plan.some(def => def.key.startsWith('extensions.tier0Services.'))) {
    if (record(legacy.extensions?.tier0Services)) {
      legacy.tier0Services = { ...legacy.extensions.tier0Services, ...legacy.tier0Services };
      delete legacy.extensions.tier0Services;
    }
    if (record(legacy.tier0Services)) {
      canonical.extensions ??= {};
      canonical.extensions.tier0Services = structuredClone(legacy.tier0Services);
    }
  }
  return { canonical, legacy };
}

function checkResult(result) {
  if (typeof result?.then === 'function') throw Error('ASYNC_SLICE');
  if (result === false || result?.ok === false || result?.readOnlyProtected === true) {
    throw Error(result?.code || result?.reason || 'SLICE_REJECTED');
  }
}

function discard(steps, failures = []) {
  for (let index = steps.length - 1; index >= 0; index -= 1) {
    const step = steps[index];
    try {
      const hook = CLEANUP_HOOKS.find(name => step[name] !== undefined);
      if (hook) checkResult(step[hook]());
    } catch (failure) {
      failures.push(failure?.message || String(failure));
    }
  }
  return failures;
}

function commit(steps) {
  const started = [];
  try {
    for (const step of steps) {
      started.push(step);
      checkResult(step.apply());
    }
  } catch (error) {
    const failures = [];
    for (const step of started.reverse()) {
      try {
        checkResult(step.rollback());
      } catch (failure) {
        failures.push(failure?.message || String(failure));
      }
    }
    discard(steps.slice(started.length), failures);
    if (failures.length) throw Error('ROLLBACK_FAILED ' + [error?.message ?? error, ...failures].join(', '));
    throw error;
  }
  return { ok: true };
}

/**
 * Shared by buildCanonicalSaveEnvelope and _captureSavePayload. Each read(ctx)
 * supplies both writers. Undefined retains the prior slice, null clears it.
 * Pass the prior projection explicitly. No save data survives a session switch.
 * prepare(value, ctx) must stage a reversible change without touching live state.
 * Provide an optional synchronous abort, cancel, or dispose hook to release staged
 * state if restore fails before apply() starts; rollback() runs only after apply().
 */
export class SessionSnapshots {
  #plan;
  #migrate;
  #busy = false;

  constructor({ plan, migrate }) {
    this.#plan = compileSlicePlan(plan);
    if (!synchronous(migrate)) throw TypeError('Expected a synchronous save migrator');
    this.#migrate = migrate;
  }

  #run(operation) {
    if (this.#busy) return { ok: false, reason: 'SNAPSHOT_BUSY' };
    this.#busy = true;
    try {
      return operation();
    } catch (error) {
      return { ok: false, reason: error?.message || String(error) };
    } finally {
      this.#busy = false;
    }
  }

  capture(ctx, previous) {
    return this.#run(() => {
      const base = snapshot(previous ?? {});
      const prior = this.#plan.map(def => resolve(base, def));
      for (const { key, aliases } of this.#plan) {
        for (const name of [key, ...aliases]) remove(base, name.split('.'));
      }
      const { canonical, legacy } = projectRemainder(base, this.#plan);
      for (const [index, def] of this.#plan.entries()) {
        const value = readSlice(def, ctx, prior[index]);
        if (value === undefined) continue;
        put(canonical, def.key, value);
        put(legacy, def.aliases[0] ?? def.key, structuredClone(value));
      }
      const finish = data => data.checksum || data.crc32Signature ? signSavePayload(data) : data;
      return { canonical: finish(canonical), legacy: finish(legacy) };
    });
  }

  restore(raw, ctx) {
    return this.#run(() => {
      const source = snapshot(raw);
      const result = this.#migrate(source);
      checkResult(result);
      if (result?.ok !== true) throw Error('INVALID_MIGRATION');
      const envelope = snapshot(result.envelope);
      const steps = [];
      try {
        for (const def of this.#plan) {
          const value = resolve(envelope, def);
          if (value === undefined) continue;
          const step = def.prepare(value, ctx);
          checkResult(step);
          if (!synchronous(step?.apply) || !synchronous(step?.rollback) ||
              CLEANUP_HOOKS.some(name => step[name] !== undefined && !synchronous(step[name]))) {
            throw Error('Invalid transaction ' + def.key);
          }
          steps.push(step);
        }
      } catch (error) {
        const failures = discard(steps);
        if (failures.length) {
          throw Error('PREPARE_CLEANUP_FAILED ' + [error?.message || String(error), ...failures].join(', '));
        }
        throw error;
      }
      return commit(steps);
    });
  }
}
